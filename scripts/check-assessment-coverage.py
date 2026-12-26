"""Flag assessment questions that test things the book does not contain.

For every question, the backticked commands in the prompt (and a correct option that looks like a command
with options) are split into the command word and its options. Anything that never appears in the book is
reported as MISSING: the question probably tests outside knowledge and should be replaced or rewritten.
File names are ignored because questions use illustrative names.

Usage: python scripts/check-assessment-coverage.py <book.txt> <assessment.json>
"""
import json
import re
import sys

if len(sys.argv) != 3:
    sys.exit(__doc__)

book_path, bank_path = sys.argv[1], sys.argv[2]


def normalise(text: str) -> str:
    return re.sub(r"\s+", " ", text.replace("\u2019", "'")).lower()


def command_parts(term: str):
    """Split an example command into the command word and its option tokens; file names are ignored
    because questions use illustrative names that the book may not."""
    words = term.split()
    options = [w for w in words[1:] if w.startswith("-") or re.fullmatch(r"[ugoa]*[+-=][rwxX]+", w)]
    return words[0], options


book = normalise(open(book_path, encoding="utf-8-sig").read())
bank = json.load(open(bank_path, encoding="utf-8-sig"))


def in_book(needle: str) -> bool:
    return re.search(r"(?<![\w-])" + re.escape(normalise(needle)) + r"(?![\w])", book) is not None


missing = 0
for question in bank["questions"]:
    correct = question["options"][question["answer"]]
    terms = re.findall(r"`([^`]+)`", question["prompt"])
    # A correct option that looks like a command with options is also worth finding in the book.
    if re.match(r"[a-z][\w.-]*( \S+){0,4}$", correct) and re.search(r"\s-", correct):
        terms.append(correct)
    absent = []
    for term in terms:
        command, options = command_parts(term)
        needles = [command] + options
        gone = [n for n in needles if not in_book(n)]
        if gone:
            absent.append(f"{term!r} (not in book: {gone})")
    if absent:
        missing += 1
        print(f"MISSING  {question['id']}: {'; '.join(absent)}")

print(f"\n{len(bank['questions'])} questions checked, {missing} with commands or options not found in the book.")
sys.exit(1 if missing else 0)
