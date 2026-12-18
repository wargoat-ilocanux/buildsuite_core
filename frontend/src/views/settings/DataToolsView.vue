<script setup>
// Data Tools — Settings sub-page. Preserves the Export / Reset actions that
// used to live on the old single-page SettingsView (Session 19 work). Adds a
// localStorage-key inspector for the browser-side cache and independent UI preferences.

import { useDataStore } from "@/stores";
import { useConfirm } from "@/composables/useConfirm";
import { RouterLink } from "vue-router";
import DeskPage from "@/components/desk/DeskPage.vue";
import { __ } from "@/utils/translate";

const store = useDataStore();
const confirmDialog = useConfirm();

async function resetData() {
	const ok = await confirmDialog({
		title: __("Reset all data"),
		message: __(
			"Reset browser-side BuildSuite data to the empty initial state?\n\nAny locally cached projects, tasks, SCOs, attachments, and stage-planning data will be removed. Role and theme preferences are preserved.",
		),
		confirmLabel: __("Reset"),
		destructive: true,
	});
	if (!ok) return;
	store.resetAll();
	location.reload();
}

function exportData() {
	// Full payload — every slice that's part of saveToStorage. Useful as a
	// diagnostic dump too.
	const payload = {
		exportedAt: new Date().toISOString(),
		activeRole: store.role,
		activeCompany: store.activeCompany,
		companies: store.companies,
		user: store.user,
		team: store.team,
		projects: store.projects,
		workPackages: store.workPackages,
		tasks: store.tasks,
		taskProgressEntries: store.taskProgressEntries,
		stagePlannings: store.stagePlannings,
		attachments: store.attachments,
		scos: store.scos,
		rateMaster: store.rateMaster,
		rateHistory: store.rateHistory,
		boqs: store.boqs,
		boqGroups: store.boqGroups,
		boqItems: store.boqItems,
		boqSubItems: store.boqSubItems,
	};
	const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = `buildsuite-data-${Date.now()}.json`;
	a.click();
	URL.revokeObjectURL(url);
}

const breadcrumbs = [
	{ label: __("BuildSuite Core"), to: "/" },
	{ label: __("Settings"), to: "/settings" },
	{ label: __("Data Tools") },
];
</script>

<template>
	<DeskPage
		:title="__('Data Tools')"
		:subtitle="__('Browser data · export · reset · storage inspector')"
		:breadcrumbs="breadcrumbs"
	>
		<div class="max-w-3xl">
			<section class="mb-5">
				<h2 class="text-[11px] font-semibold uppercase tracking-wider text-ink-700">
					{{ __("Persistence model") }}
				</h2>
				<hr class="border-0 border-t border-ink-200 mt-1 mb-3" />
				<div
					class="bg-white border border-ink-200 px-4 py-3 text-xs text-ink-700 leading-relaxed"
					style="border-radius: 2px"
				>
					<p class="mb-2">
						The frontend keeps a browser-side cache and fallback copy in
						<code
							class="bg-ink-50 px-1 py-0.5 border border-ink-200"
							style="border-radius: 2px"
							>localStorage</code
						>
						Some records are loaded from Frappe APIs; this local payload supports browser-side state and fallback hydration. It is specific to this browser.
					</p>
					<p class="mb-2">{{ __("Browser storage keys:") }}</p>
					<ul class="space-y-1 ml-4 list-disc">
						<li>
							<code
								class="bg-ink-50 px-1 py-0.5 border border-ink-200"
								style="border-radius: 2px"
								>buildsuite:data:v2</code
							>
							— full domain payload (rehydrated by store.hydrate()).
						</li>
						<li>
							<code
								class="bg-ink-50 px-1 py-0.5 border border-ink-200"
								style="border-radius: 2px"
								>buildsuite:role</code
							>
							— active role (separate so resetAll() preserves UI preference).
						</li>
						<li>
							<code
								class="bg-ink-50 px-1 py-0.5 border border-ink-200"
								style="border-radius: 2px"
								>buildsuite:company</code
							>
							— active company preference.
						</li>
						<li>
							<code class="bg-ink-50 px-1 py-0.5 border border-ink-200" style="border-radius: 2px">buildsuite:theme</code>
							— theme preference.
						</li>
					</ul>
					<p class="mt-2 text-ink-500 italic">
						Attachment file bytes live as
						<code
							class="bg-ink-50 px-1 py-0.5 border border-ink-200"
							style="border-radius: 2px"
							>blob:</code
						>
						URLs in the renderer process — session-only, lost on tab close (per §13.3
						items 13 + 26).
					</p>
				</div>
			</section>

			<section class="mb-5">
				<h2 class="text-[11px] font-semibold uppercase tracking-wider text-ink-700">
					{{ __("Export") }}
				</h2>
				<hr class="border-0 border-t border-ink-200 mt-1 mb-3" />
				<div class="bg-white border border-ink-200 px-4 py-3" style="border-radius: 2px">
					<p class="text-xs text-ink-600 mb-3">
						{{
							__(
								"Download the full payload as JSON — useful for sharing a snapshot with the dev team or attaching to a bug report. Includes every slice from saveToStorage plus the active role + company.",
							)
						}}
					</p>
					<button
						type="button"
						@click="exportData"
						class="text-xs px-2 py-1 border border-ink-200 bg-white hover:bg-ink-50"
						style="border-radius: 2px"
					>
						{{ __("Export as JSON") }}
					</button>
				</div>
			</section>

			<section>
				<h2 class="text-[11px] font-semibold uppercase tracking-wider text-ink-700">
					{{ __("Reset") }}
				</h2>
				<hr class="border-0 border-t border-ink-200 mt-1 mb-3" />
				<div class="bg-white border border-ink-200 px-4 py-3" style="border-radius: 2px">
					<p class="text-xs text-ink-600 mb-3">
						Clear
						<code
							class="bg-ink-50 px-1 py-0.5 border border-ink-200"
							style="border-radius: 2px"
							>buildsuite:data:v2</code
						>
						and reload the empty initial state. Role, company and theme preferences use separate keys.
					</p>
					<button
						type="button"
						@click="resetData"
						class="text-xs px-2 py-1 border border-ink-200 bg-white hover:bg-ink-50"
						style="border-radius: 2px; color: #b91c1c"
					>
						{{ __("Reset all data") }}
					</button>
				</div>
			</section>
		</div>
	</DeskPage>
</template>
