def split_text(text, chunk_size=800, chunk_overlap=150):
	"""Split text into paragraph-aware chunks with bounded overlap."""
	if not text:
		return []
	if chunk_size <= 0:
		raise ValueError("chunk_size must be greater than zero")
	if chunk_overlap < 0:
		raise ValueError("chunk_overlap cannot be negative")
	if chunk_overlap >= chunk_size:
		raise ValueError("chunk_overlap must be smaller than chunk_size")

	text = text.replace("\r\n", "\n").replace("\r", "\n")
	paragraphs = [paragraph.strip() for paragraph in text.split("\n") if paragraph.strip()]
	chunks = []
	current_chunk = []
	current_len = 0

	for paragraph in paragraphs:
		paragraph_len = len(paragraph)
		if current_len + paragraph_len > chunk_size and current_chunk:
			chunks.append("\n".join(current_chunk))

			overlap_len = 0
			overlap = []
			for previous in reversed(current_chunk):
				if overlap_len + len(previous) > chunk_overlap:
					break
				overlap.insert(0, previous)
				overlap_len += len(previous)

			current_chunk = overlap
			current_len = sum(len(item) for item in current_chunk)

		current_chunk.append(paragraph)
		current_len += paragraph_len

	if current_chunk:
		chunks.append("\n".join(current_chunk))

	return chunks
