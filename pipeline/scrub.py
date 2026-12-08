import re

DIGITS = r"\d\u0660-\u0669"  # Western and Arabic-Indic digits, used inside [...]
PHONE = re.compile(rf"(?<!\w)\+?[{DIGITS}][{DIGITS}\s().-]{{7,}}[{DIGITS}](?!\w)")
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
LINK = re.compile(r"(?:https?://|www\.)\S+", re.I)
HANDLE = re.compile(r"(?<!\w)@\w{2,}")


def scrub(text):
    """Remove emails, links, handles and phone numbers before any AI sees the text."""
    text = EMAIL.sub("[email]", text)
    text = LINK.sub("[link]", text)
    text = HANDLE.sub("[handle]", text)
    text = PHONE.sub("[phone]", text)
    return re.sub(r"\s+", " ", text).strip()


def is_junk(text):
    letters = sum(c.isalpha() for c in text)
    return letters < 4 or bool(re.search(r"(.)\1{6,}", text))