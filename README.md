# Turbo RAG

**Lightweight, self-hosted semantic search and retrieval-augmented generation for Frappe.**

Turbo RAG indexes selected Frappe DocTypes with [TurboVec](https://pypi.org/project/turbovec/), retrieves relevant records, applies Frappe's document permissions, and asks a local [Ollama](https://ollama.com/) model to answer with source links.

![Turbo RAG Desk interface](docs/images/turbo-rag-page.svg)

> Turbo RAG is under active development. Test it with non-sensitive data before using it in production.

## Why Turbo RAG?

- **Frappe-native:** configure indexing with DocTypes instead of maintaining a separate ingestion application.
- **Permission-aware:** retrieved records are checked with `frappe.has_permission` before they reach the language model.
- **Self-hosted:** embeddings and generation run through Ollama.
- **Incremental:** document hooks queue updates and an optional hourly job reconciles enabled indexes.
- **Source-attributed:** answers link back to the records used as context.
- **Attachment support:** index PDF, DOCX, text, Markdown, HTML, JSON, and CSV attachments.

## Requirements

- Frappe Framework v14
- Python 3.10+
- A running Frappe background worker and scheduler
- Ollama reachable from the Frappe server
- `nomic-embed-text` and `llama3.1`, or compatible models configured in settings

## One-command installation

From a machine containing an existing Frappe Bench:

```bash
git clone https://github.com/ssenthilnathan3/turbo_rag.git /tmp/turbo_rag
/tmp/turbo_rag/scripts/install.sh ~/frappe-bench your-site.example.com
```

Or install manually:

```bash
cd ~/frappe-bench
bench get-app https://github.com/ssenthilnathan3/turbo_rag.git --branch master
bench --site your-site.example.com install-app turbo_rag
bench --site your-site.example.com migrate
bench build --app turbo_rag
bench restart
```

Install the default Ollama models:

```bash
ollama pull nomic-embed-text
ollama pull llama3.1
```

## Quick start

### 1. Configure the models

Open **TurboVec Settings** (`/app/turbovec-settings`) and set:

- Ollama base URL
- chat model
- embedding model and dimension
- applications allowed to contribute documents
- retrieval count and similarity threshold
- whether hourly incremental synchronization is enabled

The embedding dimension must match the selected embedding model. Changing the embedding model or dimension requires rebuilding the index.

### 2. Select DocTypes

Create a **TurboVec App Index** record for each DocType. You can configure:

- comma-separated text fields, such as `title,description,notes`
- attachment indexing
- all documents, explicit document names, or a JSON filter
- whether the DocType is currently enabled

Example filter:

```json
{
  "docstatus": 1,
  "status": "Active"
}
```

### 3. Build the index

Use **Incremental sync** from TurboVec Settings for normal updates. Use **Rebuild index** only after changing the embedding model, embedding dimension, or quantization settings.

Document updates and deletions are automatically queued. The hourly reconciliation job catches records changed while workers or hooks were unavailable.

### 4. Ask questions

Open **Turbo RAG** at `/app/turbo-rag`. The query API is also available to authenticated Frappe clients:

```bash
curl -X POST 'https://your-site.example.com/api/method/turbo_rag.turbo_rag.api.query_rag' \
  -H 'Authorization: token API_KEY:API_SECRET' \
  -H 'Content-Type: application/json' \
  --data '{"query":"Which active projects are delayed?","top_k":5}'
```

## Architecture

```mermaid
flowchart LR
    A[Frappe DocTypes] -->|update/delete hooks| B[Background workers]
    C[Hourly reconciliation] --> B
    B --> D[Text and attachment chunking]
    D --> E[Ollama embeddings]
    E --> F[TurboVec index]
    F --> G[Semantic retrieval]
    G --> H[Frappe permission checks]
    H --> I[Ollama chat model]
    I --> J[Desk UI / API response]
    H --> K[Source links]
    K --> J
```

Vector data is stored beneath the Frappe site's private directory by default. Chunk metadata remains in the **TurboVec Chunk** DocType.

## Security model

Turbo RAG performs permission checks after vector retrieval and before constructing the model context. The language model receives only chunks belonging to documents the current user can read.

Administrators should still:

- keep Ollama and Frappe on trusted networks
- restrict the configured allowed applications and DocTypes
- avoid indexing secrets that should never enter an LLM context
- review Ollama model behavior and retention settings
- back up the site database before rebuilding indexes

## Background synchronization

Two mechanisms keep indexes current:

1. Frappe document hooks enqueue individual updates and deletions.
2. An optional hourly scheduler job incrementally reconciles every enabled DocType.

Check worker status with:

```bash
bench doctor
bench --site your-site.example.com scheduler status
```

## Development

The dependency-light unit tests exercise components that do not require a running Frappe site:

```bash
python -m pip install pytest ruff
ruff check turbo_rag/tasks.py turbo_rag/turbo_rag/indexing/text.py tests
python -m pytest
python -m compileall -q turbo_rag tests
```

For integration testing, install the app on a disposable Frappe v14 site and run:

```bash
bench --site test.localhost run-tests --app turbo_rag
```

## Migrating from Dossier

Dossier users should read [`docs/migrating-from-dossier.md`](docs/migrating-from-dossier.md). Turbo RAG intentionally keeps Frappe as the source of truth rather than importing Dossier's vector database directly.

## Roadmap

- [ ] Frappe v15 compatibility
- [ ] index health and queue status dashboard
- [ ] configurable chunk sizes per DocType
- [ ] pluggable embedding and generation providers
- [ ] conversation history with explicit retention controls
- [ ] automated Frappe integration test environment

## Release

The repository is prepared for the `v0.1.0` release. See [`CHANGELOG.md`](CHANGELOG.md) and [`docs/releasing.md`](docs/releasing.md).

## License

[MIT](license.txt)
