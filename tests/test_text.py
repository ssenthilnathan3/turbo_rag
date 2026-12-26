import pytest

from turbo_rag.turbo_rag.indexing.text import split_text


def test_empty_text_returns_no_chunks():
	assert split_text("") == []
	assert split_text(None) == []


def test_normalizes_newlines_and_removes_blank_paragraphs():
	assert split_text("first\r\n\r\n second \rthird", chunk_size=100, chunk_overlap=10) == [
		"first\nsecond\nthird"
	]


def test_preserves_paragraph_overlap():
	text = "alpha\nbeta\ngamma"
	assert split_text(text, chunk_size=10, chunk_overlap=5) == [
		"alpha\nbeta",
		"beta\ngamma",
	]


@pytest.mark.parametrize(
	("chunk_size", "chunk_overlap"),
	[(0, 0), (-1, 0), (10, -1), (10, 10), (10, 11)],
)
def test_rejects_invalid_chunk_configuration(chunk_size, chunk_overlap):
	with pytest.raises(ValueError):
		split_text("content", chunk_size=chunk_size, chunk_overlap=chunk_overlap)
