"""
extract_vocab.py — Trích xuất từ vựng B1+ (bao gồm thuật ngữ chuyên ngành AI/ML
và toàn bộ từ vựng B1–C2 xuất hiện nguyên văn) + dịch nghĩa VI/ZH/ES + quiz_*
qua Supabase Edge Function gemini-proxy (gemini-3.5-flash-lite).

Tự lưu tiến độ từng bài vào data/elements_ai/vocab/<part>_<sec>.json.
Nếu gặp lỗi 429 / hết quota Gemini -> lưu ngay và dừng kèm thông báo rõ ràng.

Cách dùng:
  py tools/elements_ai/extract_vocab.py --only 1.1
  py tools/elements_ai/extract_vocab.py --all
"""

import argparse
import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = Path(__file__).resolve().parents[2]
CONFIG_JS = ROOT / "js" / "config.js"
RAW_FILE = ROOT / "data" / "elements_ai" / "raw_sections.json"
VOCAB_DIR = ROOT / "data" / "elements_ai" / "vocab"

GEMINI_MODEL = "gemini-3.5-flash-lite"
CHUNK_MAX_CHARS = 2800
ENRICH_BATCH = 25


class QuotaExhaustedError(RuntimeError):
    pass


def read_config():
    text = CONFIG_JS.read_text(encoding="utf-8")
    url_m = re.search(r'SUPABASE_URL:\s*"([^"]+)"', text)
    key_m = re.search(r'SUPABASE_ANON_KEY:\s*"([^"]+)"', text)
    if not url_m or not key_m:
        sys.exit("Cannot read SUPABASE_URL/SUPABASE_ANON_KEY from js/config.js")
    return url_m.group(1).rstrip("/"), key_m.group(1)


SUPABASE_URL, SUPABASE_ANON_KEY = read_config()
PROXY_URL = f"{SUPABASE_URL}/functions/v1/gemini-proxy"


def strip_json_fence(s: str) -> str:
    s = s.strip()
    if s.startswith("```"):
        s = re.sub(r"^```[a-zA-Z]*\s*", "", s)
        s = re.sub(r"\s*```$", "", s)
    return s.strip()


def call_gemini_json(sys_prompt: str, user_prompt: str, max_retries: int = 3) -> dict:
    payload = json.dumps(
        {"model": GEMINI_MODEL, "sys": sys_prompt, "user": user_prompt}
    ).encode("utf-8")
    headers = {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {SUPABASE_ANON_KEY}",
        "Content-Type": "application/json",
    }
    last_err = None
    for attempt in range(max_retries):
        if attempt > 0:
            wait_s = 2.0 * (2 ** (attempt - 1))
            time.sleep(wait_s)
        req = urllib.request.Request(PROXY_URL, data=payload, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=75) as r:
                data = json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="replace")
            if e.code == 429 or "RESOURCE_EXHAUSTED" in err_body or "quota" in err_body.lower():
                # Retry once briefly in case it's RPM burst; if persists, raise QuotaExhaustedError
                if attempt < 1:
                    print(f"  [429] Rate limit hit, waiting 12s to check RPM vs daily quota...")
                    time.sleep(12)
                    last_err = QuotaExhaustedError(f"HTTP {e.code}: {err_body[:300]}")
                    continue
                raise QuotaExhaustedError(f"Gemini quota exhausted (HTTP {e.code}): {err_body[:300]}")
            last_err = RuntimeError(f"HTTP {e.code}: {err_body[:300]}")
            if e.code not in (500, 502, 503, 504):
                break
            continue
        except Exception as e:
            last_err = e
            continue

        cand = (data.get("candidates") or [{}])[0]
        parts = (cand.get("content") or {}).get("parts") or [{}]
        raw_text = parts[0].get("text") or ""
        if not raw_text:
            last_err = RuntimeError(f"Empty Gemini response: {str(data)[:200]}")
            continue
        try:
            return json.loads(strip_json_fence(raw_text))
        except json.JSONDecodeError as e:
            # Try to salvage outermost {...} or [...]
            cleaned = strip_json_fence(raw_text)
            m = re.search(r"(\{.*\}|\[.*\])", cleaned, flags=re.S)
            if m:
                try:
                    return json.loads(m.group(0))
                except Exception:
                    pass
            last_err = RuntimeError(f"Invalid JSON from Gemini: {e} | sample={raw_text[:200]}")
    raise last_err


def split_chunks(text: str, max_chars: int = CHUNK_MAX_CHARS) -> list[str]:
    paras = [p.strip() for p in text.split("\n\n") if p.strip()]
    chunks = []
    cur = []
    cur_len = 0
    for p in paras:
        add_len = len(p) + (2 if cur else 0)
        if cur and cur_len + add_len > max_chars:
            chunks.append("\n\n".join(cur))
            cur = [p]
            cur_len = len(p)
        else:
            cur.append(p)
            cur_len += add_len
    if cur:
        chunks.append("\n\n".join(cur))
    return chunks


def find_term_matches(text: str, term: str) -> list[tuple[int, int, str]]:
    pattern = re.compile(r"(?<!\w)" + re.escape(term) + r"(?!\w)", re.I)
    return [(m.start(), m.end(), m.group(0)) for m in pattern.finditer(text)]


def simple_lemma_key(term: str) -> str:
    """Chuẩn hoá nhẹ số nhiều / chia ngôi 3 (-s/-es/-ies) để tránh học 2 lần cùng 1 từ (vd algorithm & algorithms)."""
    t = term.lower().strip()
    if len(t) > 4 and t.endswith("ies"):
        return t[:-3] + "y"
    if len(t) > 4 and t.endswith(("ches", "shes", "xes", "zes", "ses")):
        return t[:-2]
    if len(t) > 3 and t.endswith("s") and not t.endswith(("ss", "us", "is", "cs")):
        return t[:-1]
    return t


def resolve_non_overlapping_words(text: str, words: list[dict]) -> list[dict]:
    """
    Đảm bảo MỌI từ trong danh sách đều khớp NGUYÊN VĂN trong bài đọc và
    có ít nhất 1 vị trí không chồng lấn khi gắn ngoặc [term] (duyệt từ dài xuống ngắn).
    Loại trùng số ít/số nhiều (vd algorithm vs algorithms).
    Sau đó sắp xếp lại theo thứ tự xuất hiện đầu tiên trong bài đọc.
    """
    valid = []
    seen = set()
    seen_lemma = {}
    for w in words:
        term = (w.get("term") or "").strip()
        if not term:
            continue
        lvl = (w.get("level") or "").strip().upper()
        if lvl not in ("B1", "B2", "C1", "C2"):
            continue
        key = term.lower()
        if key in seen:
            continue
        matches = find_term_matches(text, term)
        if not matches:
            continue
        lkey = simple_lemma_key(term)
        if lkey in seen_lemma:
            # Nếu đã có bản số nhiều mà bản mới là dạng gốc (ngắn hơn), thay bằng dạng gốc
            prev_idx = seen_lemma[lkey]
            if len(term) < len(valid[prev_idx]["term"]):
                w2 = dict(w)
                w2["term"] = matches[0][2]
                w2["level"] = lvl
                valid[prev_idx] = w2
                seen.add(key)
            continue
        seen.add(key)
        w2 = dict(w)
        w2["term"] = matches[0][2]  # chuẩn hoá đúng chữ hoa/thường xuất hiện trong bài
        w2["level"] = lvl
        seen_lemma[lkey] = len(valid)
        valid.append(w2)

    # Check non-overlapping claim (longest first, pick first free occurrence)
    by_len_desc = sorted(valid, key=lambda x: len(x["term"]), reverse=True)
    claimed = []
    kept = []
    for w in by_len_desc:
        matches = find_term_matches(text, w["term"])
        chosen = None
        for s, e, matched in matches:
            if not any(s < ce and e > cs for cs, ce in claimed):
                chosen = (s, e, matched)
                break
        if chosen is None:
            continue
        claimed.append((chosen[0], chosen[1]))
        w["term"] = chosen[2]
        w["_first_pos"] = chosen[0]
        kept.append(w)

    kept.sort(key=lambda x: x["_first_pos"])
    for w in kept:
        w.pop("_first_pos", None)
    return kept


def extract_chunk_vocab(chunk: str, section_title: str) -> list[dict]:
    wc = len(chunk.split())
    sys_p = (
        "Bạn là chuyên gia ngôn ngữ Anh và giảng viên AI/Machine Learning giúp người Việt học từ vựng. "
        "Luôn trả lời DUY NHẤT một object JSON hợp lệ đúng schema, không thêm bất kỳ chữ nào khác, "
        "không dùng markdown code fence."
    )
    user_p = f"""Đoạn văn dưới đây trích từ bài "{section_title}" của khóa học Elements of AI (~{wc} từ).

Hãy liệt kê ĐẦY ĐỦ tất cả các TỪ và CỤM TỪ có cấp độ CEFR TỪ B1 TRỞ LÊN (B1, B2, C1, C2 — bỏ qua từ A1/A2 quá cơ bản) THỰC SỰ XUẤT HIỆN NGUYÊN VĂN trong đoạn văn:
1. ƯU TIÊN ĐẦY ĐỦ mọi thuật ngữ & cụm thuật ngữ chuyên ngành AI / Machine Learning / Khoa học máy tính / Toán – Xác suất – Thống kê / Triết học & Xã hội AI (vd: artificial intelligence, machine learning, autonomy, adaptivity, narrow AI, supervised learning, recommendation system, suitcase word, self-driving cars...).
2. NGOÀI thuật ngữ chuyên ngành, LIỆT KÊ ĐẦY ĐỦ tất cả từ vựng học thuật, động từ, tính từ, danh từ, trạng từ, cụm động từ (phrasal verb), cụm cố định (collocation) đạt mức B1 trở lên trong đoạn văn — đọc lần lượt từng câu, không bỏ sót từ B1 quan trọng, không tự giới hạn số lượng.
3. Mỗi từ/cụm chỉ liệt kê 1 lần; KHÔNG bịa từ không xuất hiện nguyên văn; cụm nhiều từ PHẢI đứng liền nhau đúng thứ tự nguyên văn trong đoạn.
4. KHÔNG lấy tên riêng thuần túy của người/địa danh (như John, Helsinki) trừ khi là thuật ngữ khoa học (vd Turing test, Bayes rule).

ĐOẠN VĂN:
\"\"\"
{chunk}
\"\"\"

Với mỗi mục, điền ĐẦY ĐỦ không bỏ trống trường nào:
- term: đúng NGUYÊN VĂN dạng xuất hiện trong đoạn (giữ nguyên chia động từ/số nhiều/cụm liền nhau)
- level: "B1" | "B2" | "C1" | "C2"
- pos: loại từ ("Noun", "Verb", "Adjective", "Adverb", "Phrasal Verb", "Collocation", "Term", "Idiom")
- ipa: phiên âm IPA dạng từ điển có dấu /.../ (vd "/ɔːˈtɒn.ə.mi/")
- def_en: định nghĩa tiếng Anh ngắn gọn, rõ ràng theo đúng ngữ cảnh bài AI/ML
- meaning_vi: nghĩa tiếng Việt chính xác theo ngữ cảnh bài (ngắn gọn, tự nhiên, kiểu từ điển)
- sentence_vi: bản dịch tiếng Việt tự nhiên của ĐÚNG câu chứa từ này trong đoạn văn
- freq: "common" (thông dụng ngoài đời/công việc) hoặc "uncommon" (chuyên ngành hẹp/ít gặp hơn)

Trả về đúng JSON schema:
{{"words":[{{"term":"...","level":"B1","pos":"Noun","ipa":"/.../","def_en":"...","meaning_vi":"...","sentence_vi":"...","freq":"common"}}]}}"""

    parsed = call_gemini_json(sys_p, user_p)
    if isinstance(parsed, list):
        return parsed
    return parsed.get("words") or []


def enrich_multilingual_batch(words: list[dict]) -> list[dict]:
    listing = "\n".join(
        f'{i+1}. "{w["term"]}" | pos={w.get("pos","")} | vi={w.get("meaning_vi","")} | en={w.get("def_en","")}'
        for i, w in enumerate(words)
    )
    sys_p = (
        "Bạn là từ điển đa ngôn ngữ (Việt - Trung Giản Thể - Tây Ban Nha) cho app học từ vựng tiếng Anh chuyên ngành AI/ML. "
        "Trả lời DUY NHẤT 1 object JSON hợp lệ đúng schema, không thêm chữ nào khác, không dùng markdown code fence."
    )
    user_p = f"""Cho ĐÚNG {len(words)} từ/cụm tiếng Anh sau (kèm nghĩa Việt và định nghĩa Anh theo đúng ngữ cảnh):

{listing}

Với MỖI mục theo ĐÚNG THỨ TỰ 1..{len(words)}, trả về:
- meaning_zh: nghĩa tiếng Trung GIẢN THỂ (ngắn gọn kiểu từ điển, khớp đúng nghĩa ngữ cảnh)
- meaning_es: nghĩa tiếng Tây Ban Nha (ngắn gọn kiểu từ điển, khớp đúng nghĩa ngữ cảnh)
- quiz_vi: 1 cách nói tiếng Việt GỌN NHẤT cho ô đáp án trắc nghiệm (KHÔNG có dấu ngoặc đơn, KHÔNG liệt kê nhiều nghĩa, KHÔNG giải thích dài)
- quiz_zh: 1 cách nói tiếng Trung giản thể GỌN NHẤT cho ô đáp án trắc nghiệm (không ngoặc đơn)
- quiz_es: 1 cách nói tiếng Tây Ban Nha GỌN NHẤT cho ô đáp án trắc nghiệm (không ngoặc đơn)

Trả về đúng JSON schema (đủ đúng {len(words)} phần tử):
{{"items":[{{"meaning_zh":"...","meaning_es":"...","quiz_vi":"...","quiz_zh":"...","quiz_es":"..."}}]}}"""

    parsed = call_gemini_json(sys_p, user_p)
    items = parsed if isinstance(parsed, list) else (parsed.get("items") or parsed.get("words") or [])
    if len(items) != len(words):
        raise RuntimeError(f"Expected {len(words)} enriched items, got {len(items)}")
    return items


def sanitize_quiz_gloss(s: str, fallback: str) -> str:
    s = (s or "").strip()
    # Loại bỏ nội dung trong ngoặc đơn nếu model lỡ sinh ra (theo quy tắc CLAUDE.md)
    s = re.sub(r"\s*\([^)]*\)", "", s).strip()
    s = re.sub(r"\s*（[^）]*）", "", s).strip()
    if not s:
        s = re.sub(r"\s*\([^)]*\)", "", (fallback or "")).strip()
        if ";" in s:
            s = s.split(";")[0].strip()
        if "/" in s and len(s) > 20:
            s = s.split("/")[0].strip()
    return s


def process_section(sec: dict, force: bool = False) -> Path:
    VOCAB_DIR.mkdir(parents=True, exist_ok=True)
    out_path = VOCAB_DIR / f"{sec['code'].replace('.', '_')}.json"
    if out_path.exists() and not force:
        existing = json.loads(out_path.read_text(encoding="utf-8"))
        print(f"[SKIP] {sec['code']} {sec['title']} (đã có {len(existing.get('words', []))} từ tại {out_path.name})")
        return out_path

    text = sec["text"]
    chunks = split_chunks(text)
    print(f"\n=== Extracting {sec['code']} {sec['title']} ({sec['word_count']} words, {len(chunks)} chunks) ===")

    raw_words = []
    api_calls = 0
    for idx, ch in enumerate(chunks, 1):
        print(f"  Chunk {idx}/{len(chunks)} ({len(ch)} chars)...", end=" ", flush=True)
        ws = extract_chunk_vocab(ch, sec["title"])
        api_calls += 1
        print(f"got {len(ws)} candidates")
        raw_words.extend(ws)
        time.sleep(0.8)

    words = resolve_non_overlapping_words(text, raw_words)
    print(f"  -> Valid non-overlapping B1+ words: {len(words)} (from {len(raw_words)} raw)")

    # Enrich ZH / ES / quiz_* in batches of ENRICH_BATCH
    for start in range(0, len(words), ENRICH_BATCH):
        batch = words[start : start + ENRICH_BATCH]
        print(f"  Enriching ZH/ES/quiz {start+1}..{start+len(batch)}/{len(words)}...", end=" ", flush=True)
        enriched = enrich_multilingual_batch(batch)
        api_calls += 1
        for w, e in zip(batch, enriched):
            w["meaning_zh"] = (e.get("meaning_zh") or "").strip()
            w["meaning_es"] = (e.get("meaning_es") or "").strip()
            w["quiz_vi"] = sanitize_quiz_gloss(e.get("quiz_vi"), w.get("meaning_vi", ""))
            w["quiz_zh"] = sanitize_quiz_gloss(e.get("quiz_zh"), w.get("meaning_zh", ""))
            w["quiz_es"] = sanitize_quiz_gloss(e.get("quiz_es"), w.get("meaning_es", ""))
            w["freq"] = "uncommon" if str(w.get("freq", "")).lower().strip() == "uncommon" else "common"
        print("ok")
        time.sleep(0.8)

    result = {
        "code": sec["code"],
        "part": sec["part"],
        "section": sec["section"],
        "chapter_title": sec["chapter_title"],
        "title": sec["title"],
        "page_name": sec["page_name"],
        "url": sec["url"],
        "word_count": sec["word_count"],
        "char_count": sec["char_count"],
        "model": GEMINI_MODEL,
        "api_calls": api_calls,
        "vocab_count": len(words),
        "text": text,
        "words": words,
    }
    out_path.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  Saved {out_path} ({len(words)} words, {api_calls} Gemini calls)")
    return out_path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", nargs="+", help="Danh sách mã bài cần chạy, vd: --only 1.1 1.2")
    ap.add_argument("--all", action="store_true", help="Chạy tất cả 18 bài")
    ap.add_argument("--force", action="store_true", help="Chạy lại dù đã có file kết quả")
    args = ap.parse_args()

    if not args.only and not args.all:
        sys.exit("Hãy truyền --only 1.1 hoặc --all")

    raw = json.loads(RAW_FILE.read_text(encoding="utf-8"))
    sections = raw["sections"]
    if args.only:
        wanted = set(args.only)
        sections = [s for s in sections if s["code"] in wanted]
        if not sections:
            sys.exit(f"Không tìm thấy bài nào khớp {args.only}")

    try:
        for sec in sections:
            process_section(sec, force=args.force)
    except QuotaExhaustedError as e:
        print(f"\n[QUOTA_EXHAUSTED] {e}", file=sys.stderr)
        sys.exit(42)


if __name__ == "__main__":
    main()
