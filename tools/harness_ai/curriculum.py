"""Validate, compile and install the Harness AI curriculum into native Wordloop rows."""

import argparse
import json
import re
import unicodedata
import uuid
from collections import defaultdict
from datetime import date
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data" / "harness-ai"
PROVIDERS = ("anthropic", "openai", "google")
HUB = "hub_toeic_hub"
NOTEBOOK = "25945636-4892-49c6-93f6-7824789926fe"
BASIC = "1868eabb-0c52-4bc0-bab6-ee2d3fc21fb1"
MODULES = {
    1: "Basic",
    2: "Context, specifications & repository",
    3: "Skills, tools & permissions",
    4: "Orchestration, state & recovery",
    5: "Evaluation, evidence & observability",
}
HEADINGS = (
    "Source Information", "Vocabulary", "Original Reading",
    "Knowledge Notes", "Practical Application", "Self-Assessment",
)
NOTE_TOPICS = {
    "problem": "Vấn đề", "why": "Vì sao quan trọng", "mechanism": "Cơ chế trong bài",
    "tradeoffs": "Đánh đổi", "apply": "Khi nên áp dụng", "avoid": "Khi nên tránh",
}
QUESTION_TYPES = ("Conceptual understanding", "Comparison", "Practical application", "Critical thinking")
META_SEP = "\n<<<TJWL_META>>>\n"
ANCHOR_SLUG = "building-effective-agents"
FULL_READING_IDS = {"google-adk-context-compression", "google-adk-why-evaluate-agents"}
TABLES = ("sections", "pages", "batches", "blocks", "words")
ALLOWED_HOSTS = {
    "anthropic": {"anthropic.com", "www.anthropic.com", "code.claude.com", "platform.claude.com", "docs.anthropic.com", "docs.claude.com"},
    "openai": {"openai.com", "www.openai.com", "developers.openai.com", "platform.openai.com", "openai.github.io", "cdn.openai.com", "learn.chatgpt.com"},
    "google": {"antigravity.google", "ai.google.dev", "aistudio.google.com", "developers.googleblog.com", "google.github.io", "docs.cloud.google.com", "cloud.google.com", "research.google", "blog.google", "developers.google.com", "deepmind.google", "adk.dev"},
}


def stable_id(*parts):
    return str(uuid.uuid5(uuid.UUID(NOTEBOOK), "/".join(map(str, parts))))


def term_key(term):
    return " ".join(unicodedata.normalize("NFKC", term).casefold().split())


def required(obj, *fields):
    for field in fields:
        if not isinstance(obj.get(field), str) or not obj[field].strip() or META_SEP in obj[field]:
            raise ValueError(f"Missing or invalid {field}: {str(obj)[:160]}")


def load_sources():
    sources = []
    seen = {field: set() for field in ("id", "title", "url")}
    for provider_index, provider in enumerate(PROVIDERS):
        batch = json.loads((DATA / f"{provider}.json").read_text(encoding="utf-8-sig"))
        for position, article in enumerate(batch, 1):
            required(article, "id", "title", "titleVi", "publisher", "url", "verified",
                     "difficulty", "excerptHeading", "excerpt", "practice")
            url = urlsplit(article["url"])
            if url.scheme != "https" or url.netloc not in ALLOWED_HOSTS[provider]:
                raise ValueError(f"Unofficial URL: {article['url']}")
            for field in ("id", "title", "url"):
                key = term_key(article[field])
                if field == "url":
                    key = (url.netloc, url.path.rstrip("/"))
                if key in seen[field]:
                    raise ValueError(f"Duplicate {field}: {article[field]}")
                seen[field].add(key)
            for field in ("date", "verified"):
                if article.get(field) is not None:
                    date.fromisoformat(article[field])
            if article["module"] not in MODULES or not article["topics"]:
                raise ValueError(f"Missing module or topics: {article['id']}")
            if not 1 <= len(article["excerpt"].split()) <= 20 or "[" in article["excerpt"]:
                raise ValueError(f"Excerpt must be short and compatible with Reading: {article['id']}")
            if len(article["questions"]) != len(QUESTION_TYPES):
                raise ValueError(f"Expected four interview questions: {article['id']}")
            required(article["notes"], *NOTE_TOPICS)
            for question in article["questions"]:
                required(question, "en", "vi", "answerEn", "answerVi")
            terms = set()
            for word in article["vocabulary"]:
                required(word, "term", "meaning", "context", "definitionEn", "example", "reference", "category")
                key = term_key(word["term"])
                if key in terms:
                    raise ValueError(f"Duplicate term in {article['id']}: {word['term']}")
                terms.add(key)
            if not terms:
                raise ValueError(f"No vocabulary: {article['id']}")
            if article["id"] in FULL_READING_IDS:
                path = DATA / "readings" / (article["id"] + ".json")
                if path.exists():
                    reading = json.loads(path.read_text(encoding="utf-8-sig"))
                    required(reading, "license", "licenseUrl", "sourceRevision", "original", "translation")
                    if reading["license"] != "Apache-2.0" or not article["url"].startswith("https://adk.dev/"):
                        raise ValueError(f"Full reading license must match the Google ADK source: {path}")
                    if reading["original"] == reading["translation"]:
                        raise ValueError(f"Original and translation must be distinct: {path}")
                    article["fullReading"] = reading
            article.update(provider=provider, sort=provider_index * 1000 + position)
            sources.append(article)
    return sorted(sources, key=lambda a: (a["module"], a["sort"]))


def passage(body, title, article=None, reading=None):
    meta = {"title": title}
    if article:
        meta.update(source=article["url"], officialUrl=article["url"])
    if reading:
        meta["fullReading"] = {key: reading[key] for key in ("original", "translation")}
    return body + META_SEP + json.dumps(meta, ensure_ascii=False)


def paragraphs(entries):
    return "\n\n".join(f"**{label}**\n\n{value}" for label, value in entries)


def source_information(a):
    return paragraphs((
        ("Original title", a["title"]), ("Tiêu đề tiếng Việt", a["titleVi"]),
        ("Nhà xuất bản", a["publisher"]), ("Tác giả", a.get("author") or "Nguồn không ghi tên tác giả"),
        ("Ngày xuất bản", a.get("date") or "Nguồn không ghi ngày xuất bản"),
        ("Xác minh lần gần nhất", a["verified"]), ("Độ khó", a["difficulty"]),
        ("Chủ đề liên quan", " · ".join(a["topics"])),
        ("Original Reading", "Đoạn trích nguyên văn ngắn. Mở liên kết nguồn để đọc đầy đủ."),
    ))


def vocab_passage(entries):
    return paragraphs((
        w["term"],
        f'{w["meaning"]} · {w.get("pos") or w["category"]} · {w["category"]}\n\n'
        f'Ngữ cảnh AI Engineering — {w["context"]}\n\n'
        f'Ví dụ — {w["example"]}\n\n'
        f'Tham chiếu — {w["reference"]}',
    ) for w in entries)


def assessment(questions):
    entries = []
    for category, q in zip(QUESTION_TYPES, questions, strict=True):
        entries.append((category, f'{q["en"]}\n\n{q["vi"]}\n\n'
                        f'**Answer guide** — {q["answerEn"]}\n\n**Gợi ý trả lời** — {q["answerVi"]}'))
    return paragraphs(entries)


def add_words(rows, bid, entries):
    for index, w in enumerate(entries, 1):
        rows.append({
            "id": stable_id(bid, term_key(w["term"])), "block_id": bid, "sort": index,
            "term": w["term"], "meaning_vi": w["meaning"],
            "pos": w.get("pos") or "", "def_en": w["definitionEn"],
        })


def glossary(sources):
    groups = {}
    aliases = json.loads((DATA / "glossary-aliases.json").read_text(encoding="utf-8"))
    for article in sources:
        for word in article["vocabulary"]:
            key = aliases.get(term_key(word["term"]), term_key(word["term"]))
            if key not in groups:
                groups[key] = {**word, "sources": []}
            groups[key]["sources"].append({
                "id": article["id"], "title": article["title"], "url": article["url"],
                "reference": word["reference"], "form": word["term"],
            })
    return [groups[key] for key in sorted(groups)]


def compile_rows(sources, entries):
    rows = {table: [] for table in TABLES}
    modules = {1: BASIC}
    for module, label in MODULES.items():
        if module == 1 or not any(a["module"] == module for a in sources):
            continue
        sid = stable_id("section", module)
        modules[module] = sid
        rows["sections"].append({
            "id": sid, "notebook_id": NOTEBOOK, "name": label, "sort": 36526 + module - 1,
        })
    anchor_id = None
    for a in sources:
        pid = stable_id("page", a["id"])
        batch_id = stable_id(pid, "article")
        rows["pages"].append({"id": pid, "section_id": modules[a["module"]], "name": a["title"], "sort": a["sort"]})
        rows["batches"].append({"id": batch_id, "page_id": pid, "name": "Bài đọc & luyện tập", "sort": 1})
        if a["provider"] == "anthropic" and urlsplit(a["url"]).path.rstrip("/").endswith("/" + ANCHOR_SLUG):
            anchor_id = pid
        notes = "**Nội dung nguồn · Tóm lược tiếng Việt**\n\n"
        notes += paragraphs((NOTE_TOPICS[key], a["notes"][key]) for key in ("problem", "why", "mechanism"))
        notes += "\n\n**Phân tích và hướng dẫn áp dụng · AI**\n\n"
        notes += paragraphs((NOTE_TOPICS[key], a["notes"][key]) for key in ("tradeoffs", "apply", "avoid"))
        bodies = (source_information(a), vocab_passage(a["vocabulary"]), a["excerpt"],
                  notes, "**Bài tập cho TJ**\n\n" + a["practice"], assessment(a["questions"]))
        for index, (heading, body) in enumerate(zip(HEADINGS, bodies, strict=True), 1):
            bid = stable_id(batch_id, index)
            official = a if index in (1, 2, 3, 4) else None
            title = a["excerptHeading"] if index == 3 else heading
            rows["blocks"].append({
                "id": bid, "batch_id": batch_id, "name": f"{index:02d} · {heading}", "sort": index,
                "global_index": a["module"] * 100000 + a["sort"] * 10 + index,
                "context_passage": passage(body, title, official, a.get("fullReading") if index == 2 else None),
            })
            if index == 2:
                add_words(rows["words"], bid, a["vocabulary"])
    if not anchor_id:
        raise ValueError(f"Missing glossary anchor article: {ANCHOR_SLUG}")
    add_master_glossary(rows, anchor_id, entries)
    return rows


def add_master_glossary(rows, anchor_id, entries):
    batch_id = stable_id("master-glossary")
    rows["batches"].append({"id": batch_id, "page_id": anchor_id, "name": "Master Glossary", "sort": 2})
    comparisons = json.loads((DATA / "glossary-comparisons.json").read_text(encoding="utf-8"))
    rows["blocks"].append({
        "id": stable_id(batch_id, "comparisons"), "batch_id": batch_id, "sort": 0,
        "global_index": 900000, "name": "Các thuật ngữ dễ nhầm",
        "context_passage": passage(paragraphs(comparisons.items()), "Đối chiếu thuật ngữ"),
    })
    by_letter = defaultdict(list)
    for word in entries:
        refs = "\n\n".join(f'{ref["title"]} — {ref["reference"]}' for ref in word["sources"])
        by_letter[term_key(word["term"])[0]].append({**word, "reference": refs})
    for letter, words in sorted(by_letter.items()):
        bid = stable_id(batch_id, letter)
        order = ord(letter)
        rows["blocks"].append({
            "id": bid, "batch_id": batch_id, "sort": order, "global_index": 900000 + order,
            "name": f"Vocabulary · {letter.upper()}",
            "context_passage": passage(vocab_passage(words), f"Master Glossary · {letter.upper()}"),
        })
        add_words(rows["words"], bid, words)


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def write_artifacts(sources, entries):
    keys = ("id", "module", "title", "titleVi", "publisher", "author", "date", "url", "verified",
            "excerptHeading", "difficulty", "topics", "provider")
    write_json(DATA / "source-manifest.json", [
        {**{k: a.get(k) for k in keys}, "pageId": stable_id("page", a["id"]),
         "readingPolicy": (
             "short excerpt in Original Reading; licensed English full text followed by Vietnamese translation in Vocabulary"
             if "fullReading" in a else "short verbatim excerpt; full reading at official URL"),
         **({"fullReading": {key: a["fullReading"][key] for key in ("license", "licenseUrl", "sourceRevision")}}
            if "fullReading" in a else {})} for a in sources
    ])
    write_json(DATA / "master-glossary.json", entries)


class Cloud:
    def __init__(self):
        config = (ROOT / "js" / "config.js").read_text(encoding="utf-8")
        self.url, self.key = (
            re.search(rf'{field}:\s*"([^"]+)"', config).group(1)
            for field in ("SUPABASE_URL", "SUPABASE_ANON_KEY")
        )

    def request(self, table, query, rows=None, merge=False):
        url = f"{self.url}/rest/v1/{table}?{urlencode(query)}"
        headers = {"apikey": self.key, "Authorization": "Bearer " + self.key}
        body = None
        if rows is not None:
            resolution = "merge-duplicates" if merge else "ignore-duplicates"
            headers.update({"Content-Type": "application/json", "Prefer": f"resolution={resolution},return=minimal"})
            body = json.dumps(rows, ensure_ascii=False).encode("utf-8")
        try:
            with urlopen(Request(url, headers=headers, data=body), timeout=35) as response:
                data = response.read()
        except HTTPError as exc:
            raise RuntimeError(f"Supabase {table}: HTTP {exc.code} {exc.read().decode('utf-8', 'replace')}") from None
        return json.loads(data) if data else None

    def assert_target(self):
        notebooks = self.request("notebooks", {"name": "eq.Harness AI", "select": "id,hub_id,name,visibility"})
        if notebooks != [{"id": NOTEBOOK, "hub_id": HUB, "name": "Harness AI", "visibility": "restricted"}]:
            raise RuntimeError("Expected exactly one restricted Harness AI notebook under TJ")
        basic = self.request("sections", {"id": f"eq.{BASIC}", "select": "notebook_id,name,sort"})
        if basic != [{"notebook_id": NOTEBOOK, "name": "Basic", "sort": 36526}]:
            raise RuntimeError("Existing Basic section differs from the expected target")

    def find(self, table, chunk):
        found = self.request(table, {
            "id": f"in.({','.join(row['id'] for row in chunk)})",
            "select": ",".join(chunk[0]),
        })
        return {row["id"]: row for row in found}

    def sync(self, rows, install, previous=None):
        self.assert_target()
        writes = []
        master_batch = stable_id("master-glossary")
        master_blocks = {b["id"] for b in rows["blocks"] if b["batch_id"] == master_batch}
        allowed_updates = {
            "blocks": master_blocks | {
                b["id"] for b in rows["blocks"] if b["name"] == "02 · Vocabulary"
                and "fullReading" in json.loads(b["context_passage"].split(META_SEP, 1)[1])
            },
            "words": {w["id"] for w in rows["words"] if w["block_id"] in master_blocks},
        }
        prior_rows = {table: {r["id"]: r for r in table_rows}
                      for table, table_rows in (previous or {}).items()}
        for table, expected in rows.items():
            for offset in range(0, len(expected), 40):
                chunk = expected[offset:offset + 40]
                found = self.find(table, chunk)
                absent, changed = [], []
                for row in chunk:
                    rid = row["id"]
                    current = found.get(rid)
                    if current is None:
                        absent.append(row)
                    elif row != current:
                        if (rid not in allowed_updates.get(table, set())
                                or current != prior_rows.get(table, {}).get(rid)):
                            raise RuntimeError(f"Managed row changed in {table}: {rid}")
                        changed.append(row)
                if absent:
                    writes.append((table, absent, False))
                if changed:
                    writes.append((table, changed, True))
        if not install and writes:
            raise RuntimeError(f"Missing {sum(len(chunk) for _, chunk, _ in writes)} managed rows")
        # Preflight every existing row before any write. Conflict-ignore also makes retries safe.
        for table, chunk, merge in writes:
            if merge:
                found = self.find(table, chunk)
                if any(found.get(row["id"]) != prior_rows[table][row["id"]] for row in chunk):
                    raise RuntimeError(f"Managed content changed during install: {table}")
            self.request(table, {"on_conflict": "id"}, chunk, merge=merge)
            found = self.find(table, chunk)
            if any(found.get(row["id"]) != row for row in chunk):
                raise RuntimeError(f"Readback incomplete for {table}")
        print(f"Cloud verified {sum(map(len, rows.values()))} managed rows; "
              f"inserted {sum(len(chunk) for _, chunk, merge in writes if not merge)}; "
              f"updated {sum(len(chunk) for _, chunk, merge in writes if merge)} managed content rows.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write-artifacts", action="store_true")
    parser.add_argument("--fixture", type=Path, help="Write compiled native rows for local QA.")
    parser.add_argument("--previous-fixture", type=Path,
                        help="Allow Glossary and licensed Reading updates only where cloud matches this pre-edit fixture.")
    cloud = parser.add_mutually_exclusive_group()
    cloud.add_argument("--install", action="store_true")
    cloud.add_argument("--verify-cloud", action="store_true")
    args = parser.parse_args()
    if args.previous_fixture and not args.install:
        parser.error("--previous-fixture requires --install")
    sources = load_sources()
    entries = glossary(sources)
    rows = compile_rows(sources, entries)
    if args.write_artifacts:
        write_artifacts(sources, entries)
    if args.fixture:
        write_json(args.fixture, rows)
    print(f"{len(sources)} articles, {sum(len(a['vocabulary']) for a in sources)} article terms, "
          f"{len(entries)} glossary entries. Rows: {', '.join(f'{k}={len(v)}' for k, v in rows.items())}.")
    if args.install or args.verify_cloud:
        previous = json.loads(args.previous_fixture.read_text(encoding="utf-8")) if args.previous_fixture else None
        Cloud().sync(rows, args.install, previous)


if __name__ == "__main__":
    main()
