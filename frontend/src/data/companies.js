// Company records are loaded from the Frappe Company DocType at runtime.
// There is intentionally no hardcoded demo-company fallback.

export const COMPANIES = [];
export const DEFAULT_COMPANY_ID = null;

export function companyById(id) {
	return COMPANIES.find((c) => c.id === id) || null;
}
