frappe.ui.form.on('TurboVec Settings', {
	refresh(frm) {
		const open_chat = () => frappe.set_route('turbo-rag');

		frm.add_custom_button(__('Open Turbo RAG'), open_chat);
		if (frm.fields_dict.chat_with_rag?.$input) {
			frm.fields_dict.chat_with_rag.$input.off('click').on('click', open_chat);
		}

		frm.add_custom_button(__('Incremental sync'), () => {
			frappe.call({
				method: 'turbo_rag.turbo_rag.api.sync_rag',
				freeze: true,
				freeze_message: __('Synchronizing enabled DocTypes…'),
			}).then(() => frappe.show_alert({ message: __('Synchronization completed'), indicator: 'green' }));
		}, __('Index'));

		frm.add_custom_button(__('Rebuild index'), () => {
			frappe.confirm(
				__('This removes and rebuilds the complete vector index. Continue?'),
				() => frappe.call({ method: 'turbo_rag.turbo_rag.api.trigger_rebuild' })
			);
		}, __('Index'));
	}
});
