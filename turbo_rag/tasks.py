import frappe


def enqueue_incremental_sync():
	"""Queue the periodic incremental sync when it is enabled in settings."""
	try:
		settings = frappe.get_single("TurboVec Settings")
	except Exception:
		return

	if not settings.get("enable_scheduled_sync"):
		return

	frappe.enqueue(
		"turbo_rag.turbo_rag.index_manager.sync_all_indexes",
		queue="long",
		job_id="turbo-rag-incremental-sync",
		enqueue_after_commit=True,
	)
