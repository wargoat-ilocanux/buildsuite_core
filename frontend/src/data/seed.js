// Clean initial data state. No demo records are loaded on first run.
// Application records are created by users and/or loaded from the Frappe backend.

export const seedData = {
	companies: [],
	customers: [],
	user: null,
	team: [],
	projects: [],
	workPackages: [],
	tasks: [],
	stagePlannings: [],
	attachments: [],
	coreSettings: {
		enable_company_segregation: false,
		default_company: "",
		prototype_demo_mode: false,
	},
	siteExecutionSettings: {
		default_task_type: "Activity",
		auto_propagate_company: true,
		tpe_attachment_required: false,
		cascade_delete_confirmation: true,
	},
	projectTypes: [],
	taskProgressEntries: [],
	scos: [],
	rateMaster: [],
	rateHistory: [],
	boqs: [],
	boqGroups: [],
	boqItems: [],
	boqSubItems: [],
};
