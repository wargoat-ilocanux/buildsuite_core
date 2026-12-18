// Legacy Project Finance mock store. Its initial state is intentionally empty; finance records
// must come from real user input or the Frappe backend. Petty Cash uses pettyCashApi.

import { defineStore } from "pinia";

let seq = 1000;
const uid = (p) => `${p}-${++seq}`;
const today = () => new Date().toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((new Date(a) - new Date(b)) / 86400000);

export const useFinanceMock = defineStore("financeMock", {
	state: () => ({
		companies: [],
		users: [],
		projects: [],
		financeAccounts: [],
		customers: [],
		suppliers: [],
		subcontractors: [],
		subcontractorBills: [],
		invoices: [],
		bills: [],
		expenses: [],
		customerAdvances: [],
		supplierAdvances: [],
		paymentEntries: [],
	}),

	getters: {
		// --- name resolvers ---
		projectName: (s) => (id) => s.projects.find((p) => p.id === id)?.name || id || "—",
		userName: (s) => (id) => s.users.find((u) => u.id === id)?.name || id || "—",
		companyById: (s) => (id) => s.companies.find((c) => c.id === id) || null,
		accountById: (s) => (id) => s.financeAccounts.find((a) => a.id === id) || null,
		customerById: (s) => (id) => s.customers.find((c) => c.id === id) || null,
		supplierById: (s) => (id) => s.suppliers.find((c) => c.id === id) || null,
		partyName() {
			return (kind, id) => (kind === "customer" ? this.customerById(id)?.name : this.supplierById(id)?.name) || id;
		},

		// --- invoices / receivables ---
		postedInvoices: (s) => s.invoices.filter((i) => i.workflow_state === "Submitted"),
		invoiceOutstanding: () => (inv) => (inv.total || 0) - (inv.receipts || []).reduce((a, r) => a + (r.amount || 0), 0),
		openInvoices() {
			return this.postedInvoices.filter((i) => this.invoiceOutstanding(i) > 0.5);
		},
		totalReceivable() {
			return this.openInvoices.reduce((a, i) => a + this.invoiceOutstanding(i), 0);
		},

		// --- bills / payables ---
		billOutstanding: () => (b) => (b.total || 0) - (b.payments || []).reduce((a, p) => a + (p.amount || 0), 0),
		scBillOutstanding: () => (b) => (b.total || 0) - (b.paymentEntries || []).reduce((a, p) => a + (p.amount || 0), 0),
		unifiedPayables() {
			const regular = this.bills.map((b) => ({ kind: "regular", ...b, outstanding: this.billOutstanding(b), retention: 0 }));
			const sub = this.subcontractorBills.map((b) => ({ kind: "subcontractor", ...b, outstanding: this.scBillOutstanding(b) }));
			return [...regular, ...sub];
		},
		totalPayable() {
			return this.unifiedPayables.reduce((a, b) => a + (b.outstanding || 0), 0);
		},
		retentionHeld: (s) => s.subcontractorBills.reduce((a, b) => a + (b.retention || 0), 0),

		// --- accounts / cash ---
		accountBalance() {
			return (accId) => {
				const acc = this.accountById(accId);
				if (!acc) return 0;
				let bal = acc.opening_balance || 0;
				this.invoices.forEach((i) => (i.receipts || []).forEach((r) => r.account === accId && (bal += r.amount)));
				this.customerAdvances.forEach((a) => a.account === accId && (bal += a.amount));
				this.bills.forEach((b) => (b.payments || []).forEach((p) => p.account === accId && (bal -= p.amount)));
				this.supplierAdvances.forEach((a) => a.account === accId && (bal -= a.amount));
				return bal;
			};
		},
		sortedFinanceAccounts: (s) => [...s.financeAccounts].sort((a, b) => a.name.localeCompare(b.name)),
		totalCashBank() {
			return this.financeAccounts.filter((a) => a.type !== "Petty Cash").reduce((a, acc) => a + this.accountBalance(acc.id), 0);
		},

		// --- expenses ---
		verifiedExpenses: (s) => s.expenses.filter((e) => e.status === "Submitted"),
		expensesToVerify: (s) => s.expenses.filter((e) => e.status === "Draft"),

		// --- aging ---
		agingBucket: () => (dueDate) => {
			if (!dueDate) return "Not due";
			const d = daysBetween(today(), dueDate);
			if (d <= 0) return "Not due";
			if (d <= 30) return "0-30d";
			if (d <= 60) return "31-60d";
			return "60+d";
		},

		// --- unified payment register ---
		allPayments() {
			const out = [];
			this.invoices.forEach((i) => (i.receipts || []).forEach((r) => out.push({ id: r.id, date: r.date, type: "Invoice receipt", dir: "in", party: this.customerById(i.customer)?.name, account: r.account, amount: r.amount, ref: i.id })));
			this.customerAdvances.forEach((a) => out.push({ id: a.id, date: a.date, type: "Customer advance", dir: "in", party: this.customerById(a.customer)?.name, account: a.account, amount: a.amount, ref: a.id }));
			this.bills.forEach((b) => (b.payments || []).forEach((p) => out.push({ id: p.id, date: p.date, type: "Bill payment", dir: "out", party: this.supplierById(b.supplier)?.name, account: p.account, amount: p.amount, ref: b.id })));
			this.supplierAdvances.forEach((a) => out.push({ id: a.id, date: a.date, type: "Supplier advance", dir: "out", party: this.supplierById(a.supplier)?.name, account: a.account, amount: a.amount, ref: a.id }));
			return out.sort((a, b) => new Date(b.date) - new Date(a.date));
		},
	},

	actions: {
		addCustomer(d) { const r = { id: uid("CUST"), allocated: 0, ...d }; this.customers.push(r); return r; },
		addSupplier(d) { const r = { id: uid("SUP"), ...d }; this.suppliers.push(r); return r; },
		addInvoice(d) {
			const gross = (d.lines || []).reduce((a, l) => a + (Number(l.amount) || 0), 0);
			const tax = Math.round((gross * (Number(d.gst_rate) || 0)) / 100);
			const r = { id: uid("INV"), workflow_state: "Submitted", gross, tax, total: gross + tax, receipts: [], ...d };
			this.invoices.unshift(r);
			return r;
		},
		addInvoiceReceipt(id, amount, account) {
			const inv = this.invoices.find((i) => i.id === id);
			if (inv) inv.receipts.push({ id: uid("RCPT"), date: today(), amount: Number(amount), account });
		},
		addBill(d) {
			const gross = (d.lines || []).reduce((a, l) => a + (Number(l.amount) || 0), 0);
			const tax = Math.round((gross * (Number(d.gst_rate) || 0)) / 100);
			const r = { id: uid("BILL"), gross, tax, total: gross + tax, payments: [], ...d };
			this.bills.unshift(r);
			return r;
		},
		addBillPayment(id, amount, account) {
			const b = this.bills.find((x) => x.id === id);
			if (b) b.payments.push({ id: uid("PMT"), date: today(), amount: Number(amount), account });
		},
		addCustomerAdvance(d) { const r = { id: uid("CADV"), date: today(), allocated: 0, ...d }; this.customerAdvances.push(r); return r; },
		addSupplierAdvance(d) { const r = { id: uid("SADV"), date: today(), allocated: 0, ...d }; this.supplierAdvances.push(r); return r; },
		addExpense(d) { const r = { id: uid("EXP"), date: today(), status: "Draft", reimbursed: false, ...d }; this.expenses.unshift(r); return r; },
		submitExpense(id) { const e = this.expenses.find((x) => x.id === id); if (e) e.status = "Submitted"; },
		cancelExpense(id) { const e = this.expenses.find((x) => x.id === id); if (e) e.status = "Cancelled"; },
	},
});
