"""
fetch_course.py — Tải nguyên văn 18 bài đọc từ https://course.elementsofai.com/
qua Gatsby page-data JSON (htmlAst), giữ đầy đủ thân bài + Note + Key terminology
+ ContentWithIcon + Part summary + bảng dữ liệu + công thức, bỏ widget tương tác.
Lưu kết quả vào data/elements_ai/raw_sections.json.
"""

import html as html_lib
import json
import re
import sys
import urllib.request
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "data" / "elements_ai"
OUT_FILE = OUT_DIR / "raw_sections.json"

BASE_URL = "https://course.elementsofai.com"

SKIP_TAGS = {
    "quiz",
    "exercise17",
    "exercise18",
    "exercise19",
    "exercise22",
    "exercise23a",
    "exercise23b",
    "illustrations",
    "linearreg",
}


def fetch_json(path: str) -> dict:
    req = urllib.request.Request(
        BASE_URL + path, headers={"User-Agent": "Mozilla/5.0"}
    )
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def strip_html(s: str) -> str:
    if not s:
        return ""
    s = re.sub(r"<\s*br\s*/?\s*>", "\n", s, flags=re.I)
    s = re.sub(r"</\s*(p|div|li|h[1-6])\s*>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", "", s)
    s = html_lib.unescape(s)
    s = re.sub(r"[ \t]+\n", "\n", s)
    s = re.sub(r"\n[ \t]+", "\n", s)
    return s.strip()


def inline_text(node) -> str:
    if not isinstance(node, dict):
        return ""
    if node.get("type") == "text":
        return node.get("value", "")
    tag = node.get("tagName", "")
    if tag in SKIP_TAGS:
        return ""
    if tag == "br":
        return "\n"
    props = node.get("properties") or {}
    cls = props.get("className") or []
    cls_str = " ".join(cls) if isinstance(cls, list) else str(cls)
    if "katex-mathml" in cls_str:
        return ""
    return "".join(inline_text(c) for c in node.get("children", []))


def render_table(node) -> str:
    rows = []

    def walk(n):
        if not isinstance(n, dict):
            return
        if n.get("tagName") == "tr":
            cells = []
            for c in n.get("children", []):
                if isinstance(c, dict) and c.get("tagName") in ("th", "td"):
                    txt = re.sub(r"\s+", " ", inline_text(c)).strip()
                    cells.append(txt)
            if cells:
                rows.append(" | ".join(cells))
            return
        for c in n.get("children", []):
            walk(c)

    walk(node)
    return "\n".join(rows)


def render_list(node, ordered: bool = False) -> str:
    items = []
    idx = 1
    for c in node.get("children", []):
        if isinstance(c, dict) and c.get("tagName") == "li":
            txt = re.sub(r"[ \t]+", " ", inline_text(c)).strip()
            txt = re.sub(r"\n+", " ", txt)
            if txt:
                prefix = f"{idx}. " if ordered else "- "
                items.append(prefix + txt)
                idx += 1
    return "\n".join(items)


def render_blocks(node) -> list[str]:
    if not isinstance(node, dict):
        return []
    ntype = node.get("type")
    if ntype == "root":
        blocks = []
        for c in node.get("children", []):
            blocks.extend(render_blocks(c))
        return blocks
    if ntype == "text":
        t = node.get("value", "").strip()
        return [t] if t else []

    tag = node.get("tagName", "")
    props = node.get("properties") or {}

    if tag in SKIP_TAGS:
        return []

    if tag == "lead":
        txt = re.sub(r"\s+", " ", inline_text(node)).strip()
        return [txt] if txt else []

    if tag in ("h1", "h2", "h3", "h4", "h5", "h6"):
        txt = re.sub(r"\s+", " ", inline_text(node)).strip()
        return [txt] if txt else []

    if tag == "p":
        txt = re.sub(r"[ \t]+", " ", inline_text(node)).strip()
        txt = re.sub(r"\n+", "\n", txt)
        return [txt] if txt else []

    if tag == "blockquote":
        txt = re.sub(r"[ \t]+", " ", inline_text(node)).strip()
        return [txt] if txt else []

    if tag == "ul":
        t = render_list(node, ordered=False)
        return [t] if t else []

    if tag == "ol":
        t = render_list(node, ordered=True)
        return [t] if t else []

    if tag == "table":
        t = render_table(node)
        return [t] if t else []

    if tag == "codesnippet":
        t = (props.get("text") or "").strip()
        return [t] if t else []

    if tag == "contentwithicon":
        parts = []
        h = strip_html(props.get("heading") or "")
        d = strip_html(props.get("description") or "")
        if h:
            parts.append(h)
        if d:
            parts.append(d)
        return ["\n".join(parts)] if parts else []

    if tag == "note":
        parts = []
        h = strip_html(props.get("heading") or "")
        d = strip_html(props.get("description") or "")
        if h:
            parts.append(f"Note — {h}")
        if d:
            parts.append(d)
        return ["\n".join(parts)] if parts else []

    if tag == "key-terminology":
        blocks = []
        try:
            items = json.loads(props.get("terminologies") or "[]")
        except Exception:
            items = []
        for it in items:
            title = strip_html(it.get("title") or "")
            content = strip_html(it.get("content") or "")
            if title and content:
                blocks.append(f"Key terminology — {title}\n{content}")
            elif content:
                blocks.append(content)
        return blocks

    if tag == "part-summary":
        parts = []
        h = strip_html(props.get("heading") or "")
        if h:
            parts.append(h)
        try:
            items = json.loads(props.get("listitems") or "[]")
        except Exception:
            items = []
        for it in items:
            c = strip_html(it.get("content") or "")
            if c:
                parts.append(f"- {c}")
        return ["\n".join(parts)] if parts else []

    # Container tags (div, section, etc.) -> recurse into children
    blocks = []
    for c in node.get("children", []):
        blocks.extend(render_blocks(c))
    return blocks


def clean_brackets(text: str) -> tuple[str, list[str]]:
    """
    WordLoop dùng cú pháp [term] để tô màu từ vựng và tạo bài tập điền từ.
    Đổi dấu ngoặc vuông gốc hiếm gặp (vd [BBC] ở bài 5.3) sang ngoặc tròn (BBC)
    để không bị nhận nhầm thành từ vựng.
    """
    found = re.findall(r"\[[^\]]+\]", text)
    if found:
        text = re.sub(r"\[([^\]]+)\]", r"(\1)", text)
    return text, found


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    idx_data = fetch_json("/page-data/index/page-data.json")["result"]["data"]
    chapter_titles = {}
    for e in idx_data["allParts"]["edges"]:
        fm = e["node"]["frontmatter"]
        chapter_titles[fm["part"]] = fm["title"]

    sections = []
    for part in range(1, 7):
        for sec in range(1, 4):
            path = f"/{part}/{sec}"
            data = fetch_json(f"/page-data/{part}/{sec}/page-data.json")["result"]["data"]["markdown"]
            fm = data["frontmatter"]
            blocks = render_blocks(data["htmlAst"])
            text = "\n\n".join(b.strip() for b in blocks if b and b.strip())
            text = re.sub(r"\n{3,}", "\n\n", text).strip()
            text, replaced_brackets = clean_brackets(text)
            word_count = len(text.split())
            rec = {
                "code": f"{part}.{sec}",
                "part": part,
                "section": sec,
                "chapter_title": chapter_titles.get(part, f"Chapter {part}"),
                "title": fm["title"],
                "page_name": f"{part}.{sec} {fm['title']}",
                "url": f"{BASE_URL}{path}",
                "word_count": word_count,
                "char_count": len(text),
                "replaced_brackets": replaced_brackets,
                "text": text,
            }
            sections.append(rec)
            note_br = f" (replaced brackets: {replaced_brackets})" if replaced_brackets else ""
            print(f"{rec['code']} | {rec['title']:36s} | {word_count:4d}w | {len(text):5d} chars{note_br}")

    OUT_FILE.write_text(
        json.dumps(
            {
                "source": "Elements of AI — Introduction to AI (University of Helsinki & MinnaLearn, CC BY-NC-SA)",
                "base_url": BASE_URL,
                "sections": sections,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    total_w = sum(s["word_count"] for s in sections)
    stray = [s["code"] for s in sections if "[" in s["text"] or "]" in s["text"]]
    print(f"\nSaved {len(sections)} sections ({total_w} words) to {OUT_FILE}")
    print(f"Sections with stray '[' or ']': {stray}")


if __name__ == "__main__":
    main()
