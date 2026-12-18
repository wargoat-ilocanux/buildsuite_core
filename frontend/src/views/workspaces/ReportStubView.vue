<script setup>
// Report stub — Session 35 exploratory visualisation. Reached from any of the
// 5 hardcoded report tiles on the Site Execution workspace. Desk-styled per
// §12.4 (unlike the Project Dashboard, which is Vue-styled).
//
// In production this route doesn't exist as a hand-built view: each report
// tile would route directly into Frappe's standard Report Builder URL
// (e.g. /app/query-report/Project%20Status%20Summary). This stub stands in
// so reviewers see what the *destination* feels like — Desk chrome, filter
// row and column headers with an empty-state table. Clear "stub" caveat at
// the bottom; no buttons wired to anything.
//
// NOT a Milestone 1 feature. Do not extend with real queries or store calls.

import { computed } from "vue";
import { useRoute } from "vue-router";
import DeskPage from "@/components/desk/DeskPage.vue";
import { __ } from "@/utils/translate";

const route = useRoute();

// Same hardcoded list as the workspace landing — kept in sync by copy. In
// production both surfaces would pull from Workspace Structure Settings.
const REPORTS = {
	"project-status-summary": {
		title: "Project Status Summary",
		desc: "Active projects with status, progress and schedule variance.",
		columns: ["Project", "Status", "Progress", "Variance", "End date"],
		sampleRows: [],
	},
	"task-completion-by-week": {
		title: "Task Completion by Week",
		desc: "Tasks completed per project, bucketed by ISO week.",
		columns: ["Project", "Week of", "Completed", "In progress", "Open"],
		sampleRows: [],
	},
	"pending-progress-entries": {
		title: "Pending Progress Entries",
		desc: "Tasks that are In Progress with no Task Progress Entry filed in the last 3 days.",
		columns: ["Task", "Project", "Assignee", "Last entry", "Days silent"],
		sampleRows: [],
	},
	"stage-vs-actual": {
		title: "Stage Plan vs Actual",
		desc: "Each stage with planned task count, completed task count, and a variance %.",
		columns: ["Stage", "Project", "Planned", "Completed", "Variance"],
		sampleRows: [],
	},
	"labour-deployed": {
		title: "Labour Deployed",
		desc: "Skilled + unskilled labour rolled up from Task Progress Entry, by task and week.",
		columns: ["Task", "Week of", "Skilled", "Unskilled", "Total"],
		sampleRows: [],
	},
};

const slug = computed(() => route.params.slug);
const report = computed(() => REPORTS[slug.value] || null);

const breadcrumbs = computed(() => [
	{ label: "BuildSuite Core", to: "/" },
	{ label: __("Site Execution"), to: "/site-execution" },
	{ label: __("Reports") },
	{ label: report.value ? __(report.value.title) : __("Unknown report") },
]);
</script>

<template>
	<DeskPage
		:title="report ? __(report.title) : __('Report not found')"
		:subtitle="report ? __(report.desc) : __(`No report registered for slug '{0}'`, [slug])"
		:breadcrumbs="breadcrumbs"
	>
		<template v-if="report">
			<!-- Report filter row -->
			<div
				class="bg-ink-50 border border-ink-200 px-3 py-2 flex items-center gap-2 flex-wrap"
				style="border-radius: 6px"
			>
				<span class="text-[11px] uppercase tracking-wider text-ink-500 font-medium"
					>{{ __("Filters") }}</span
				>
				<span class="text-[11px] text-ink-400">·</span>
				<span
					class="text-[11px] bg-white border border-ink-200 px-2 py-0.5"
					style="border-radius: 9999px"
					>{{ __("Company: All") }}</span
				>
				<span
					class="text-[11px] bg-white border border-ink-200 px-2 py-0.5"
					style="border-radius: 9999px"
					>{{ __("Project: All") }}</span
				>
				<span
					class="text-[11px] bg-white border border-ink-200 px-2 py-0.5"
					style="border-radius: 9999px"
					>{{ __("Date range: This quarter") }}</span
				>
			</div>

			<!-- Report data -->
			<div class="border border-ink-200 mt-3" style="border-radius: 6px">
				<table class="w-full text-sm">
					<thead>
						<tr class="bg-ink-50 border-b border-ink-200">
							<th
								v-for="c in report.columns"
								:key="c"
								class="text-left text-[11px] uppercase tracking-wider text-ink-500 font-medium px-3 py-2"
							>
								{{ __(c) }}
							</th>
						</tr>
					</thead>
					<tbody>
						<tr v-if="!report.sampleRows.length">
							<td :colspan="report.columns.length" class="px-3 py-8 text-center text-ink-500">
								{{ __("No report data available.") }}
							</td>
						</tr>
						<tr
							v-for="(row, i) in report.sampleRows"
							:key="i"
							class="desk-row-stripe border-b border-ink-100 last:border-b-0"
						>
							<td
								v-for="(cell, j) in row"
								:key="j"
								class="px-3 py-2 text-ink-700 tabular-nums"
							>
								{{ cell }}
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</template>

		<template v-else>
			<div class="border border-ink-200 px-4 py-8 text-center" style="border-radius: 6px">
				<div class="text-sm text-ink-700 mb-1">
					{{ __("No report registered for slug") }} <span class="font-mono">{{ slug }}</span
					>.
				</div>
				<div class="text-[11px] text-ink-500">
					{{ __("Check the report tile on the Site Execution workspace.") }}
				</div>
			</div>
		</template>
	</DeskPage>
</template>
