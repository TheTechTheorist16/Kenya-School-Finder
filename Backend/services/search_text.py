def normalize_school_search(value: str | None) -> str:
    """Normalize case and whitespace for a flexible school-name substring query."""
    if value is None:
        return ""
    return "".join(value.split()).casefold()
