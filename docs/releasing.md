# Releasing Turbo RAG

## v0.1.0 checklist

1. Install the app on a clean Frappe v14 site.
2. Run `bench --site test.localhost migrate`.
3. Configure Ollama and index a small permission-controlled DocType.
4. Verify incremental updates, deletions, attachments, source links, and role restrictions.
5. Run the repository checks:

   ```bash
   ruff check turbo_rag/tasks.py turbo_rag/turbo_rag/indexing/text.py tests
   python -m pytest
   python -m compileall -q turbo_rag tests
   ```

6. Replace the interface preview with a screenshot from the clean test site if desired.
7. Change the changelog date from `Unreleased` to the release date.
8. Commit the release changes.
9. Create and push the annotated tag:

   ```bash
   git tag -a v0.1.0 -m "Turbo RAG v0.1.0"
   git push origin master v0.1.0
   ```

10. Create a GitHub release from the `v0.1.0` tag using the changelog notes.

Do not move or recreate a published tag. Publish a patch release for follow-up fixes.
