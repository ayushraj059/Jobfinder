import re

def preprocess_text(text: str) -> str:
    """Clean and preprocess text for analysis"""
    if not text:
        return ""
    # Remove HTML tags
    text = re.sub(r'<[^>]+>', '', str(text))
    # Remove special characters and digits
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    # Convert to lowercase and strip whitespace
    text = text.lower().strip()
    return text
