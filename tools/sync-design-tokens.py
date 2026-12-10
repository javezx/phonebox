#!/usr/bin/env python3
"""Synchronize the shared redesign token/primitives block into the three web surfaces."""

from pathlib import Path
import sys


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs" / "redesign" / "tokens.css"
TARGETS = (
    ROOT / "tools" / "pages" / "index.html",
    ROOT / "tools" / "pages" / "pair.html",
    ROOT / "agent" / "PhoneBox.Agent" / "settings.html",
)
START = "/* tokens:start */"
END = "/* tokens:end */"


def block():
    text = SOURCE.read_text(encoding="utf-8")
    start = text.index(START)
    end = text.index(END) + len(END)
    return text[start:end]


def sync(text, token_block):
    if START in text and END in text:
        start = text.index(START)
        end = text.index(END, start) + len(END)
        return text[:start] + token_block + text[end:]
    style = text.find("<style>")
    if style < 0:
        raise RuntimeError("target has no <style> block")
    insert = style + len("<style>")
    return text[:insert] + "\n" + token_block + "\n" + text[insert:]


def main():
    check = "--check" in sys.argv
    token_block = block()
    drift = []
    for target in TARGETS:
        text = target.read_text(encoding="utf-8")
        if check:
            if START not in text or END not in text:
                drift.append(str(target.relative_to(ROOT)) + ": markers missing")
                continue
            start = text.index(START)
            end = text.index(END, start) + len(END)
            if text[start:end] != token_block:
                drift.append(str(target.relative_to(ROOT)) + ": block differs")
        else:
            target.write_text(sync(text, token_block), encoding="utf-8")
            print("synced " + str(target.relative_to(ROOT)))
    if check:
        if drift:
            print("token drift:")
            for item in drift:
                print("- " + item)
            return 1
        print("tokens in sync")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
