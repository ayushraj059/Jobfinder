import re

def preprocess_text(text: str) -> str:
    """
    Basic text preprocessing: lowercase, remove special characters.
    """
    if not text:
        return ""
    
    # Convert to lowercase
    text = text.lower()
    
    # Remove special characters and digits (optional, depending on needs)
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    
    return text
