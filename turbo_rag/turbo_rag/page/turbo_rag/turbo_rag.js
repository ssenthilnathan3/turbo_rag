frappe.pages['turbo-rag'].on_page_load = function(wrapper) {
	const page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __('Turbo RAG'),
		single_column: true,
	});

	page.set_primary_action(__('Index settings'), () => {
		frappe.set_route('Form', 'TurboVec Settings');
	}, 'settings');

	new TurboRagPage(page);
};

class TurboRagPage {
	constructor(page) {
		this.page = page;
		this.render();
		this.bind_events();
	}

	render() {
		this.page.main.html(`
			<style>
				.turbo-rag-shell { max-width: 900px; margin: 24px auto; }
				.turbo-rag-hero { margin-bottom: 20px; }
				.turbo-rag-hero h2 { margin-bottom: 6px; }
				.turbo-rag-chat { min-height: 360px; max-height: 60vh; overflow-y: auto; padding: 18px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 10px; }
				.turbo-rag-message { margin-bottom: 16px; padding: 12px 14px; border-radius: 10px; white-space: pre-wrap; }
				.turbo-rag-user { margin-left: 15%; background: var(--blue-100); }
				.turbo-rag-assistant { margin-right: 8%; background: var(--subtle-fg); }
				.turbo-rag-sources { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border-color); }
				.turbo-rag-source { display: block; margin-top: 6px; }
				.turbo-rag-composer { display: flex; gap: 10px; margin-top: 14px; }
				.turbo-rag-query { flex: 1; min-height: 44px; resize: vertical; }
			</style>
			<div class="turbo-rag-shell">
				<div class="turbo-rag-hero">
					<h2>${__('Ask your Frappe documents')}</h2>
					<p class="text-muted">${__('Answers only use documents you are allowed to read. Every response includes its sources.')}</p>
				</div>
				<div class="turbo-rag-chat" aria-live="polite">
					<div class="turbo-rag-message turbo-rag-assistant">${__('Ask a question to search the configured DocTypes.')}</div>
				</div>
				<div class="turbo-rag-composer">
					<textarea class="form-control turbo-rag-query" rows="2" placeholder="${__('What would you like to know?')}"></textarea>
					<button class="btn btn-primary turbo-rag-send">${__('Ask')}</button>
				</div>
			</div>
		`);

		this.$chat = this.page.main.find('.turbo-rag-chat');
		this.$query = this.page.main.find('.turbo-rag-query');
		this.$send = this.page.main.find('.turbo-rag-send');
	}

	bind_events() {
		this.$send.on('click', () => this.ask());
		this.$query.on('keydown', event => {
			if (event.key === 'Enter' && !event.shiftKey) {
				event.preventDefault();
				this.ask();
			}
		});
	}

	async ask() {
		const query = this.$query.val().trim();
		if (!query || this.$send.prop('disabled')) return;

		this.append_message(query, 'user');
		this.$query.val('').prop('disabled', true);
		this.$send.prop('disabled', true).text(__('Searching…'));

		const $pending = this.append_message(__('Searching indexed documents…'), 'assistant');
		try {
			const response = await frappe.call({
				method: 'turbo_rag.turbo_rag.api.query_rag',
				args: { query },
			});
			const result = response.message || {};
			$pending.html(this.answer_html(result.answer, result.sources || []));
		} catch (error) {
			$pending.text(error.message || __('The RAG query failed.'));
		} finally {
			this.$query.prop('disabled', false).trigger('focus');
			this.$send.prop('disabled', false).text(__('Ask'));
			this.scroll_to_bottom();
		}
	}

	append_message(text, sender) {
		const $message = $('<div>')
			.addClass(`turbo-rag-message turbo-rag-${sender}`)
			.text(text)
			.appendTo(this.$chat);
		this.scroll_to_bottom();
		return $message;
	}

	answer_html(answer, sources) {
		const escaped_answer = frappe.utils.escape_html(answer || __('No answer was returned.')).replace(/\n/g, '<br>');
		if (!sources.length) return escaped_answer;

		const links = sources.map((source, index) => {
			const label = frappe.utils.escape_html(`${source.source_doctype}: ${source.source_docname}`);
			const url = frappe.utils.escape_html(source.url || '#');
			return `<a class="turbo-rag-source" href="${url}">[${index + 1}] ${label}</a>`;
		}).join('');

		return `${escaped_answer}<div class="turbo-rag-sources"><strong>${__('Sources')}</strong>${links}</div>`;
	}

	scroll_to_bottom() {
		this.$chat.scrollTop(this.$chat[0].scrollHeight);
	}
}
