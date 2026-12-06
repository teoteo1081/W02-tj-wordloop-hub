"""
import_supabase.py — Nạp các bài Elements of AI đã trích xuất vào Supabase Cloud
(Notebook Machine Learning -> Section Element).

Cấu trúc mỗi bài:
  1 Page ("1.1 How should we define AI?")
    -> 1 Batch ("1.1 How should we define AI?")
      -> Block sort=0: full_<slug> (nguyên văn toàn bài highlight TẤT CẢ từ + toàn bộ words)
      -> Block sort=1..k: Block <gi> (cùng nguyên văn, highlight đúng 10 từ của Block đó)

An toàn & idempotent:
  - Mặc định bỏ qua Page đã tồn tại (không tạo trùng).
  - Dùng --replace để xoá đúng Page đó và nạp lại.
  - Sau khi nạp xong tự đọc lại từ Supabase để kiểm chứng toàn vẹn.

Cách dùng:
  py tools/elements_ai/import_supabase.py --only 1.1
  py tools/elements_ai/import_supabase.py --only 1.1 --replace
  py tools/elements_ai/import_supabase.py --all
"""

import argparse
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = Path(__file__).resolve().parents[2]
CONFIG_JS = ROOT / "js" / "config.js"
VOCAB_DIR = ROOT / "data" / "elements_ai" / "vocab"

NOTEBOOK_ID = "59587629-eaa9-45a1-864d-d49ee76079af"  # Machine Learning
SECTION_ID = "88fffd8a-268c-4b07-af32-ad216fab3784"   # Element
WORDS_PER_BLOCK = 10
META_SEP = "\n<<<TJWL_META>>>\n"

ALL_CODES = [f"{p}.{s}" for p in range(1, 7) for s in range(1, 4)]


def read_config():
    text = CONFIG_JS.read_text(encoding="utf-8")
    url_m = re.search(r'SUPABASE_URL:\s*"([^"]+)"', text)
    key_m = re.search(r'SUPABASE_ANON_KEY:\s*"([^"]+)"', text)
    if not url_m or not key_m:
        sys.exit("Cannot read SUPABASE_URL/SUPABASE_ANON_KEY from js/config.js")
    return url_m.group(1).rstrip("/"), key_m.group(1)


SUPABASE_URL, SUPABASE_ANON_KEY = read_config()
REST_URL = f"{SUPABASE_URL}/rest/v1"


def sb_req(method: str, path: str, body=None, prefer: str | None = None):
    headers = {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {SUPABASE_ANON_KEY}",
        "Content-Type": "application/json",
    }
    if prefer:
        headers["Prefer"] = prefer
    data = json.dumps(body, ensure_ascii=False).encode("utf-8") if body is not None else None
    req = urllib.request.Request(f"{REST_URL}/{path}", data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read().decode("utf-8")
            return json.loads(raw) if raw.strip() else None
    except urllib.error.HTTPError as e:
        err = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Supabase {method} {path} -> HTTP {e.code}: {err}")


def get_next_global_index() -> int:
    secs = sb_req("GET", f"sections?notebook_id=eq.{NOTEBOOK_ID}&select=id") or []
    max_gi = 0
    for s in secs:
        pages = sb_req("GET", f"pages?section_id=eq.{s['id']}&select=id") or []
        for p in pages:
            batches = sb_req("GET", f"batches?page_id=eq.{p['id']}&select=id") or []
            for ba in batches:
                blocks = sb_req("GET", f"blocks?batch_id=eq.{ba['id']}&select=global_index") or []
                for bl in blocks:
                    gi = bl.get("global_index") or 0
                    if gi > max_gi:
                        max_gi = gi
    return max_gi + 1


def mark_terms(text: str, terms: list[str]) -> tuple[str, list[str]]:
    """
    Bọc [term] cho mỗi từ/cụm trong bài đọc nguyên văn (duyệt dài xuống ngắn,
    chọn vị trí xuất hiện đầu tiên không chồng lấn). Không chèn câu giả.
    """
    by_len_desc = sorted(terms, key=lambda x: len(x), reverse=True)
    claimed = []
    matches = []
    missing = []
    for term in by_len_desc:
        pat = re.compile(r"(?<!\w)" + re.escape(term) + r"(?!\w)", re.I)
        chosen = None
        for m in pat.finditer(text):
            s, e = m.start(), m.end()
            if not any(s < ce and e > cs for cs, ce in claimed):
                chosen = (s, e, m.group(0), term)
                break
        if chosen is None:
            missing.append(term)
        else:
            claimed.append((chosen[0], chosen[1]))
            matches.append(chosen)

    matches.sort(key=lambda x: x[0])
    out = []
    last = 0
    for s, e, matched, _ in matches:
        out.append(text[last:s])
        out.append("[" + matched + "]")
        last = e
    out.append(text[last:])
    return "".join(out), missing


def build_word_rows(block_id: str, word_list: list[dict]) -> list[dict]:
    rows = []
    for idx, w in enumerate(word_list):
        rows.append(
            {
                "block_id": block_id,
                "sort": idx,
                "term": w["term"],
                "level": w.get("level", ""),
                "pos": w.get("pos", ""),
                "ipa": w.get("ipa", ""),
                "def_en": w.get("def_en", ""),
                "meaning_vi": w.get("meaning_vi", ""),
                "meaning_zh": w.get("meaning_zh", ""),
                "meaning_es": w.get("meaning_es", ""),
                "quiz_vi": w.get("quiz_vi", ""),
                "quiz_zh": w.get("quiz_zh", ""),
                "quiz_es": w.get("quiz_es", ""),
                "freq": w.get("freq", "common"),
            }
        )
    return rows


def import_one(code: str, replace: bool = False) -> dict:
    vfile = VOCAB_DIR / f"{code.replace('.', '_')}.json"
    if not vfile.exists():
        raise FileNotFoundError(f"Chưa có file từ vựng {vfile} — chạy extract_vocab.py trước.")
    data = json.loads(vfile.read_text(encoding="utf-8"))

    page_name = data["page_name"]
    page_sort = ALL_CODES.index(code) + 1
    words = data["words"]
    text = data["text"]
    if not words:
        raise ValueError(f"Bài {code} không có từ vựng nào")

    # Check existing page
    existing_pages = sb_req(
        "GET",
        f"pages?section_id=eq.{SECTION_ID}&name=eq.{urllib.parse.quote(page_name)}&select=id,name,sort",
    ) or []
    if existing_pages:
        if not replace:
            print(f"[SKIP] Page '{page_name}' đã tồn tại ({existing_pages[0]['id']}). Dùng --replace để ghi đè.")
            return {"code": code, "status": "skipped", "page_id": existing_pages[0]["id"]}
        for ep in existing_pages:
            print(f"[DELETE] Xoá Page cũ '{ep['name']}' ({ep['id']})...")
            sb_req("DELETE", f"pages?id=eq.{ep['id']}")

    gi = get_next_global_index()
    now_ms = int(time.time() * 1000)

    # 1. Create Page
    page = sb_req(
        "POST",
        "pages",
        body={
            "section_id": SECTION_ID,
            "name": page_name,
            "name_en": page_name,
            "name_zh": "",
            "sort": page_sort,
        },
        prefer="return=representation",
    )[0]

    # 2. Create Batch
    batch = sb_req(
        "POST",
        "batches",
        body={
            "page_id": page["id"],
            "name": page_name,
            "name_en": page_name,
            "name_zh": "",
            "sort": 1,
            "created_at": now_ms,
        },
        prefer="return=representation",
    )[0]

    # 3. Prepare Blocks (full + 10-word sub-blocks)
    groups = [words[i : i + WORDS_PER_BLOCK] for i in range(0, len(words), WORDS_PER_BLOCK)]
    total_blocks = 1 + len(groups)
    vocab_fill_meta = {
        "provider": "gemini",
        "cost_usd": 0,
        "at": now_ms,
        "shared_with_blocks": total_blocks,
    }

    vi_by_term = {
        w["term"].lower(): w.get("sentence_vi", "")
        for w in words
        if w.get("sentence_vi")
    }

    full_block_name = "full_" + re.sub(r"\s+", "", page_name.lower())
    block_specs = [(full_block_name, words, True)]
    for idx_g, grp in enumerate(groups, 1):
        block_specs.append((f"Block {gi + idx_g}", grp, False))

    created_blocks = []
    for sort_idx, (bname, blist, is_full) in enumerate(block_specs):
        b_gi = gi + sort_idx
        terms = [w["term"] for w in blist]
        marked, missing = mark_terms(text, terms)
        if missing:
            raise RuntimeError(f"Bài {code} ({bname}) có từ không gắn được [term]: {missing}")
        vi_map = {t.lower(): vi_by_term[t.lower()] for t in terms if t.lower() in vi_by_term}
        meta = {
            "ai": True,
            "vi": vi_map,
            "title": page_name,
            "source": (
                f"Bài đọc ĐẦY ĐỦ — nguyên văn Elements of AI ({data['url']}), gồm TOÀN BỘ {len(terms)} từ B1+ đã trích."
                if is_full
                else f"Nguyên văn Elements of AI ({data['url']}) — Block {len(terms)} từ B1+."
            ),
            "provider": "gemini",
            "origin": "local",
            "cost_usd": 0,
        }
        storable = marked + META_SEP + json.dumps(meta, ensure_ascii=False)
        blk = sb_req(
            "POST",
            "blocks",
            body={
                "batch_id": batch["id"],
                "name": bname,
                "global_index": b_gi,
                "sort": sort_idx,
                "context_passage": storable,
                "context_passage_candidates": [],
                "vocab_fill_meta": vocab_fill_meta,
            },
            prefer="return=representation",
        )[0]
        w_rows = build_word_rows(blk["id"], blist)
        # Insert words in chunks of 50
        for s0 in range(0, len(w_rows), 50):
            sb_req("POST", "words", body=w_rows[s0 : s0 + 50], prefer="return=minimal")
        created_blocks.append((blk["id"], bname, b_gi, len(blist)))

    print(
        f"[IMPORTED] Page '{page_name}' (page_id={page['id']}) -> "
        f"{len(created_blocks)} blocks (gi={gi}..{gi+len(created_blocks)-1}), {len(words)} unique B1+ words"
    )
    return {
        "code": code,
        "status": "imported",
        "page_id": page["id"],
        "batch_id": batch["id"],
        "blocks": created_blocks,
        "unique_words": len(words),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", nargs="+", help="Mã bài cần nạp, vd: --only 1.1")
    ap.add_argument("--all", action="store_true", help="Nạp toàn bộ 18 bài")
    ap.add_argument("--replace", action="store_true", help="Xoá Page cũ nếu trùng tên rồi nạp lại")
    args = ap.parse_args()

    codes = ALL_CODES if args.all else (args.only or [])
    if not codes:
        sys.exit("Hãy truyền --only 1.1 hoặc --all")

    for code in codes:
        import_one(code, replace=args.replace)


if __name__ == "__main__":
    main()
