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
            if len(article["questions"]) != 4:
                raise ValueError(f"Expected four interview questions: {article['id']}")
            required(article["notes"], "problem", "why", "mechanism", "tradeoffs", "apply", "avoid")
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


def vocab_passage(entries):
    return paragraphs((
        w["term"],
        f'{w["meaning"]} · {w.get("pos") or w["category"]} · {w["category"]}\n\n'
        f'Ngữ cảnh AI Engineering — {w["context"]}\n\n'
        f'Ví dụ — {w["example"]}\n\n'
        f'Tham chiếu — {w["reference"]}',
    ) for w in entries)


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
        # Preserve the existing vocabulary block and word IDs, including learning progress.
        full_id = stable_id(batch_id, 2)
        index_base = a["module"] * 1000000 + a["sort"] * 100
        rows["blocks"].append({
            "id": full_id, "batch_id": batch_id, "name": "full_" + a["id"], "sort": 0,
            "global_index": index_base,
            "context_passage": passage(a["excerpt"], a["excerptHeading"], a, a.get("fullReading")),
        })
        add_words(rows["words"], full_id, a["vocabulary"])
        for offset in range(0, len(a["vocabulary"]), 10):
            group = offset // 10 + 1
            bid = stable_id(batch_id, "practice", group)
            rows["blocks"].append({
                "id": bid, "batch_id": batch_id, "name": f"Block {group}", "sort": group,
                "global_index": index_base + group, "context_passage": "",
            })
            add_words(rows["words"], bid, a["vocabulary"][offset:offset + 10])
    if not anchor_id:
        raise ValueError(f"Missing glossary anchor article: {ANCHOR_SLUG}")
    add_master_glossary(rows, anchor_id, entries)
    return rows


def add_master_glossary(rows, anchor_id, entries):
    batch_id = stable_id("master-glossary")
    rows["batches"].append({"id": batch_id, "page_id": anchor_id, "name": "Master Glossary", "sort": 2})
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
             "licensed English full text followed by Vietnamese translation in full_ block"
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

    def request(self, table, query, rows=None, merge=False, method=None):
        url = f"{self.url}/rest/v1/{table}?{urlencode(query)}"
        headers = {"apikey": self.key, "Authorization": "Bearer " + self.key}
        body = None
        if rows is not None:
            resolution = "merge-duplicates" if merge else "ignore-duplicates"
            headers.update({"Content-Type": "application/json", "Prefer": f"resolution={resolution},return=minimal"})
            body = json.dumps(rows, ensure_ascii=False).encode("utf-8")
        try:
            with urlopen(Request(url, headers=headers, data=body, method=method), timeout=35) as response:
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

    def retired_blocks(self, rows, previous):
        current_ids = {block["id"] for block in rows["blocks"]}
        retired = [block for block in previous["blocks"] if block["id"] not in current_ids]
        previously_populated = {word["block_id"] for word in previous["words"]}
        if any(block["batch_id"] not in {batch["id"] for batch in rows["batches"]}
               or block["id"] in previously_populated for block in retired):
            raise RuntimeError("Retirement can only remove former managed text-only blocks")
        yield from retired

    def check_retired(self, retired):
        ready = []
        for offset in range(0, len(retired), 25):
            chunk = retired[offset:offset + 25]
            found = self.find("blocks", chunk)
            existing = [block for block in chunk if block["id"] in found]
            if any(found[block["id"]] != block for block in existing):
                raise RuntimeError("A retired block was edited after the checkpoint")
            if existing:
                ids = f"in.({','.join(block['id'] for block in existing)})"
                for table in ("words", "block_progress", "ai_usage_daily"):
                    if self.request(table, {"block_id": ids, "select": "block_id", "limit": 1}):
                        raise RuntimeError(f"A retired block has dependent data in {table}")
                ready.append(ids)
        return ready

    def sync(self, rows, install, previous=None, retire=False):
        self.assert_target()
        writes = []
        retired = list(self.retired_blocks(rows, previous)) if retire else []
        retire_filters = self.check_retired(retired)
        master_batch = stable_id("master-glossary")
        master_blocks = {b["id"] for b in rows["blocks"] if b["batch_id"] == master_batch}
        allowed_updates = {
            "blocks": master_blocks | {
                b["id"] for b in rows["blocks"] if b["name"].startswith("full_")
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
        for ids in retire_filters:
            self.request("blocks", {"id": ids}, method="DELETE")
            if self.request("blocks", {"id": ids, "select": "id", "limit": 1}):
                raise RuntimeError("Retired block is still present")
        print(f"Cloud verified {sum(map(len, rows.values()))} managed rows; "
              f"inserted {sum(len(chunk) for _, chunk, merge in writes if not merge)}; "
              f"updated {sum(len(chunk) for _, chunk, merge in writes if merge)} managed content rows.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write-artifacts", action="store_true")
    parser.add_argument("--fixture", type=Path, help="Write compiled native rows for local QA.")
    parser.add_argument("--retire-empty-blocks", action="store_true",
                        help="Retire previous text-only curriculum rows after dependency and content checks.")
    parser.add_argument("--previous-fixture", type=Path,
                        help="Allow Glossary and licensed Reading updates only where cloud matches this pre-edit fixture.")
    cloud = parser.add_mutually_exclusive_group()
    cloud.add_argument("--install", action="store_true")
    cloud.add_argument("--verify-cloud", action="store_true")
    args = parser.parse_args()
    if args.retire_empty_blocks and not args.previous_fixture:
        parser.error("--retire-empty-blocks requires --previous-fixture")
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
        Cloud().sync(rows, args.install, previous, args.retire_empty_blocks)


if __name__ == "__main__":
    main()
