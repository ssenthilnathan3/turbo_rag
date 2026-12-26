# Migrating from Dossier

Turbo RAG and Dossier use different storage models. Dossier maintained a separate ingestion stack and vector database; Turbo RAG treats Frappe records as the source of truth and stores only chunk metadata plus a local TurboVec index.

Do **not** copy Dossier vectors directly. Embedding models, dimensions, chunk boundaries, identifiers, and permission metadata may differ. Re-indexing from Frappe is safer and produces permission-aware source links.

## Migration checklist

1. Back up the Frappe site and any Dossier deployment data.
2. Record the Dossier document types, source fields, filters, attachment rules, embedding model, and LLM model.
3. Install Turbo RAG on a staging site.
4. Configure the same Ollama models in **TurboVec Settings**.
5. Create one **TurboVec App Index** record for every Frappe DocType previously ingested by Dossier.
6. Translate Dossier source filters into Frappe JSON filters.
7. Enable attachment indexing where Dossier indexed uploaded files.
8. Run an incremental sync and compare representative queries.
9. Verify results while signed in as users with different roles.
10. Remove the Dossier services only after the staging results are accepted.

## Configuration mapping

| Dossier concept | Turbo RAG equivalent |
| --- | --- |
| Frappe webhook ingestion | Frappe `on_update` and `on_trash` hooks |
| periodic reconciliation | hourly incremental sync |
| document source configuration | TurboVec App Index |
| Qdrant or external vector collection | site-private TurboVec index |
| chunk metadata service | TurboVec Chunk DocType |
| embedding service configuration | TurboVec Settings embedding model |
| chat service configuration | TurboVec Settings LLM model |
| source authorization | live `frappe.has_permission` checks |

## Filter examples

Dossier filters must be rewritten as valid Frappe filters. For example:

```json
{
  "docstatus": 1,
  "disabled": 0
}
```

For a small explicit migration, uncheck **Ingest All Documents** and enter document names in **Specific Documents**.

## Validation

Before switching users to Turbo RAG, verify:

- the indexed document count is plausible
- deleted or filtered records do not appear
- users cannot retrieve records they cannot open in Frappe
- source links resolve to the expected records
- attachment page numbers are preserved where available
- answers state that context is unavailable rather than inventing facts

## Rollback

Turbo RAG does not alter source records. To roll back, disable the configured TurboVec App Index records and stop the scheduler. The generated index file and TurboVec Chunk records can then be removed through a controlled rebuild or app uninstall after taking a backup.
