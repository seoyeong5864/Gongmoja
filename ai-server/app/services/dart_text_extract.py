"""DART 본문 PDF 바이트에서 텍스트 추출."""

from __future__ import annotations


def _text_from_pdf_bytes(data: bytes) -> str:
    import fitz

    doc = fitz.open(stream=data, filetype="pdf")
    try:
        parts: list[str] = []
        for i in range(doc.page_count):
            parts.append(doc.load_page(i).get_text() or "")
    finally:
        doc.close()
    return "\n".join(p for p in parts if p.strip())


def extract_text_from_pdf_bytes(data: bytes) -> str:
    return _text_from_pdf_bytes(data)
