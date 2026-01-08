ILLEGAL_WORDS = [
    "kill", "hate", "terror", "bomb", "drugs", "scam"
]


def analyze(text: str):
    text_l = (text or "").lower()
    illegal = any(word in text_l for word in ILLEGAL_WORDS)

    return {
        "illegal": illegal,
        "reason": "keyword_match" if illegal else "clean"
    }
