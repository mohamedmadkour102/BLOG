#!/usr/bin/env python3
"""Translate both novels locally with Argos Translate."""

from __future__ import annotations

import re
import sys
from pathlib import Path

import argostranslate.translate

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "ibrahimi": ROOT / "content" / "ibrahimi" / "chapters",
    "arab": ROOT / "content" / "chapters-edited",
}
TARGETS = ("en", "fr")
FRONT_RE = re.compile(r"^---\n(.*?)\n---\n(.*)$", re.S)
TITLE_RE = re.compile(r"^title:\s*(.+)$", re.M)
MARKER = "<!-- translated -->"


def translate_ar_to_en(text: str) -> str:
    text = text.strip()
    if not text:
        return text
    return argostranslate.translate.translate(text, "ar", "en").strip() or text


def translate_en_to_fr(text: str) -> str:
    text = text.strip()
    if not text:
        return text
    return argostranslate.translate.translate(text, "en", "fr").strip() or text


def translate_block(block: str, target: str) -> str:
    stripped = block.strip()
    if not stripped:
        return ""
    if stripped.startswith("#"):
        hashes = re.match(r"^#+", stripped)
        prefix = hashes.group(0) if hashes else "#"
        heading = stripped[len(prefix) :].strip()
        english = translate_ar_to_en(heading)
        rendered = english if target == "en" else translate_en_to_fr(english)
        return f"{prefix} {rendered}"
    english = translate_ar_to_en(stripped)
    return english if target == "en" else translate_en_to_fr(english)


def destination_for(lang: str, book: str, source: Path) -> Path:
    return ROOT / "content" / "i18n" / lang / book / source.name


def is_complete(path: Path) -> bool:
    return path.exists() and path.stat().st_size > 80 and MARKER in path.read_text(encoding="utf-8")


def mark_existing_complete(path: Path) -> None:
    if path.exists() and path.stat().st_size > 80:
        text = path.read_text(encoding="utf-8")
        if MARKER not in text:
            path.write_text(text.rstrip() + f"\n\n{MARKER}\n", encoding="utf-8")


def write_translation(destination: Path, front: str, blocks: list[str]) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    tmp = destination.with_suffix(".md.tmp")
    tmp.write_text(
        f"---\n{front}\n---\n\n" + "\n\n".join(blocks) + f"\n\n{MARKER}\n",
        encoding="utf-8",
    )
    tmp.replace(destination)


def translate_english(source: Path, destination: Path) -> str:
    if is_complete(destination):
        return f"skip {destination.relative_to(ROOT)}"
    raw = source.read_text(encoding="utf-8")
    match = FRONT_RE.match(raw)
    if not match:
        raise RuntimeError(f"Missing front matter in {source}")
    front, body = match.group(1), match.group(2)
    title_match = TITLE_RE.search(front)
    title = title_match.group(1).strip() if title_match else source.stem
    front = TITLE_RE.sub(f"title: {translate_ar_to_en(title)}", front, count=1)
    blocks = [translate_block(block, "en") for block in re.split(r"\n\s*\n", body.strip()) if block.strip()]
    write_translation(destination, front, blocks)
    return f"wrote {destination.relative_to(ROOT)}"


def translate_french(source: Path, english_path: Path, destination: Path) -> str:
    if is_complete(destination):
        return f"skip {destination.relative_to(ROOT)}"
    if is_complete(english_path):
        raw = english_path.read_text(encoding="utf-8").replace(MARKER, "")
        match = FRONT_RE.match(raw)
        if not match:
            raise RuntimeError(f"Missing front matter in {english_path}")
        front, body = match.group(1), match.group(2)
        title_match = TITLE_RE.search(front)
        title = title_match.group(1).strip() if title_match else source.stem
        front = TITLE_RE.sub(f"title: {translate_en_to_fr(title)}", front, count=1)
        blocks = []
        for block in re.split(r"\n\s*\n", body.strip()):
            stripped = block.strip()
            if not stripped:
                continue
            if stripped.startswith("#"):
                hashes = re.match(r"^#+", stripped)
                prefix = hashes.group(0) if hashes else "#"
                heading = stripped[len(prefix) :].strip()
                blocks.append(f"{prefix} {translate_en_to_fr(heading)}")
            else:
                blocks.append(translate_en_to_fr(stripped))
        write_translation(destination, front, blocks)
        return f"wrote {destination.relative_to(ROOT)}"

    raw = source.read_text(encoding="utf-8")
    match = FRONT_RE.match(raw)
    if not match:
        raise RuntimeError(f"Missing front matter in {source}")
    front, body = match.group(1), match.group(2)
    title_match = TITLE_RE.search(front)
    title = title_match.group(1).strip() if title_match else source.stem
    front = TITLE_RE.sub(f"title: {translate_en_to_fr(translate_ar_to_en(title))}", front, count=1)
    blocks = [translate_block(block, "fr") for block in re.split(r"\n\s*\n", body.strip()) if block.strip()]
    write_translation(destination, front, blocks)
    return f"wrote {destination.relative_to(ROOT)}"


def main() -> int:
    langs = TARGETS if len(sys.argv) == 1 else tuple(sys.argv[1:])
    for book, folder in SOURCES.items():
        for source in sorted(folder.glob("*.md")):
            english = destination_for("en", book, source)
            french = destination_for("fr", book, source)
            mark_existing_complete(english)
            mark_existing_complete(french)
            if "en" in langs:
                print(f"translating en/{book}/{source.name}", flush=True)
                print(translate_english(source, english), flush=True)
            if "fr" in langs:
                print(f"translating fr/{book}/{source.name}", flush=True)
                print(translate_french(source, english, french), flush=True)
    print("done", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
