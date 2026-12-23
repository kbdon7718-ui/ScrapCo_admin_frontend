"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone, RefreshCw, Store, Truck, UserRound, XCircle } from "lucide-react";

import Badge from "@/components/admin/ui/Badge";
import Button from "@/components/admin/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/Card";
import { can, type PermissionMatrix } from "@/lib/permissions";

export type VendorApplication = {
	id: string;
	email: string;
	full_name: string;
	business_name: string | null;
	phone: string;
	vendor_type: "kabadiwala" | "feriwala";
	city: string;
	area: string | null;
	status: "pending" | "approved" | "rejected";
	rejection_reason: string | null;
	reviewed_by: string | null;
	reviewed_at: string | null;
	decision_email_sent_at: string | null;
	created_at: string;
};

type Filter = "pending" | "approved" | "rejected" | "all";

const TYPE_LABEL: Record<string, string> = {
	kabadiwala: "Scrap shop / godown (kabadiwala)",
	feriwala: "Door-to-door collector (feriwala)",
};

function formatDate(value: string | null) {
	if (!value) return "—";
	const d = new Date(value);
	if (Number.isNaN(d.getTime())) return "—";
	return d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

function Detail({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
	return (
		<div className="flex items-start gap-2.5">
			<span className="mt-0.5 text-[hsl(var(--muted))]">{icon}</span>
			<div className="min-w-0">
				<div className="text-xs text-[hsl(var(--muted))]">{label}</div>
				<div className="break-words text-sm font-medium">{children}</div>
			</div>
		</div>
	);
}

export default function VendorApplicationsPage({
	applications,
	counts,
	emailConfigured,
	status,
	error,
	permissions,
	onRefresh,
	onApprove,
	onReject,
}: {
	applications: VendorApplication[];
	counts: Partial<Record<"pending" | "approved" | "rejected", number>>;
	emailConfigured: boolean;
	status: "idle" | "loading" | "error";
	error: string;
	permissions: PermissionMatrix;
	onRefresh: () => void | Promise<void>;
	onApprove: (id: string) => Promise<{ emailSent: boolean }>;
	onReject: (id: string, reason: string) => Promise<{ emailSent: boolean }>;
}) {
	const [filter, setFilter] = useState<Filter>("pending");
	const [busyId, setBusyId] = useState("");
	const [rejectingId, setRejectingId] = useState("");
	const [reason, setReason] = useState("");
	const [notice, setNotice] = useState("");
	const [actionError, setActionError] = useState("");

	const canDecide = can(permissions, "edit_vendors");
	const visible = useMemo(
		() => (filter === "all" ? applications : applications.filter((a) => a.status === filter)),
		[applications, filter],
	);

	async function approve(app: VendorApplication) {
		if (!window.confirm(`Approve ${app.full_name}? They can sign in to the vendor portal right away.`)) return;
		setBusyId(app.id);
		setActionError("");
		setNotice("");
		try {
			const r = await onApprove(app.id);
			setNotice(`${app.full_name} is approved.${r.emailSent ? " We emailed them." : " No email was sent (email is not set up), so please call them."}`);
		} catch (e) {
			setActionError(e instanceof Error ? e.message : "Could not approve");
		} finally {
			setBusyId("");
		}
	}

	async function reject(app: VendorApplication) {
		if (reason.trim().length < 3) {
			setActionError("Write a short reason; the applicant will see it.");
			return;
		}
		setBusyId(app.id);
		setActionError("");
		setNotice("");
		try {
			const r = await onReject(app.id, reason.trim());
			setNotice(`${app.full_name} was rejected.${r.emailSent ? " We emailed them the reason." : ""}`);
			setRejectingId("");
			setReason("");
		} catch (e) {
			setActionError(e instanceof Error ? e.message : "Could not reject");
		} finally {
			setBusyId("");
		}
	}

	const filters: Array<{ id: Filter; label: string; count?: number }> = [
		{ id: "pending", label: "Waiting", count: counts.pending },
		{ id: "approved", label: "Approved", count: counts.approved },
		{ id: "rejected", label: "Rejected", count: counts.rejected },
		{ id: "all", label: "All" },
	];

	return (
		<div className="space-y-4">
			<Card>
				<CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<CardTitle>Vendor applications</CardTitle>
						<CardDescription>People who signed up in the GTC vendor portal. Approve to give them access.</CardDescription>
					</div>
					<Button variant="secondary" onClick={() => onRefresh()} disabled={status === "loading"}>
						<RefreshCw size={16} className={status === "loading" ? "animate-spin" : ""} /> Refresh
					</Button>
				</CardHeader>
				<CardContent className="space-y-3">
					<div className="flex flex-wrap gap-2" role="group" aria-label="Filter applications">
						{filters.map((f) => (
							<Button key={f.id} size="sm" variant={filter === f.id ? "primary" : "secondary"} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id}>
								{f.label}
								{typeof f.count === "number" ? <span className="rounded-full bg-black/10 px-1.5 text-[11px]">{f.count}</span> : null}
							</Button>
						))}
					</div>
					{!emailConfigured ? (
						<div className="rounded-xl border border-[hsl(var(--warn)/0.35)] bg-[hsl(var(--warn)/0.10)] p-3 text-sm">
							Email is not set up on the vendor server yet, so applicants are not emailed. Call them after approving.
						</div>
					) : null}
					{error ? <div className="rounded-xl border border-[hsl(var(--danger)/0.35)] bg-[hsl(var(--danger)/0.08)] p-3 text-sm text-[hsl(var(--danger))]">{error}</div> : null}
					{actionError ? <div className="rounded-xl border border-[hsl(var(--danger)/0.35)] bg-[hsl(var(--danger)/0.08)] p-3 text-sm text-[hsl(var(--danger))]">{actionError}</div> : null}
					{notice ? <div className="rounded-xl border border-[hsl(var(--primary)/0.30)] bg-[hsl(var(--primary)/0.08)] p-3 text-sm">{notice}</div> : null}
				</CardContent>
			</Card>

			{status === "loading" && !applications.length ? (
				<div className="text-sm text-[hsl(var(--muted))]">Loading applications…</div>
			) : visible.length === 0 ? (
				<Card>
					<CardContent className="py-10 text-center text-sm text-[hsl(var(--muted))]">
						{filter === "pending" ? "No applications are waiting. New sign-ups appear here." : "Nothing here."}
					</CardContent>
				</Card>
			) : (
				<div className="grid gap-4 lg:grid-cols-2">
					{visible.map((app) => (
						<Card key={app.id}>
							<CardHeader className="flex flex-row items-start justify-between gap-3">
								<div className="min-w-0">
									<CardTitle className="truncate text-base">{app.full_name}</CardTitle>
									<CardDescription>Applied {formatDate(app.created_at)}</CardDescription>
								</div>
								<Badge tone={app.status === "approved" ? "green" : app.status === "rejected" ? "red" : "amber"}>
									{app.status === "pending" ? "Waiting" : app.status === "approved" ? "Approved" : "Rejected"}
								</Badge>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="grid gap-3 sm:grid-cols-2">
									<Detail icon={<Phone size={15} />} label="Mobile">
										<a className="hover:underline" href={`tel:+91${app.phone}`}>+91 {app.phone}</a>
									</Detail>
									<Detail icon={<Mail size={15} />} label="Email">
										<a className="hover:underline" href={`mailto:${app.email}`}>{app.email}</a>
									</Detail>
									<Detail icon={app.vendor_type === "kabadiwala" ? <Store size={15} /> : <Truck size={15} />} label="Works as">
										{TYPE_LABEL[app.vendor_type] || app.vendor_type}
									</Detail>
									<Detail icon={<MapPin size={15} />} label="Location">
										{app.city}{app.area ? `, ${app.area}` : ""}
									</Detail>
									<Detail icon={<UserRound size={15} />} label="Shop / business">
										{app.business_name || "—"}
									</Detail>
								</div>

								{app.status !== "pending" ? (
									<div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--surface-2))] p-3 text-xs text-[hsl(var(--muted))]">
										{app.status === "approved" ? "Approved" : "Rejected"} by {app.reviewed_by || "staff"} on {formatDate(app.reviewed_at)}.
										{app.rejection_reason ? <> Reason: <span className="text-[hsl(var(--text))]">{app.rejection_reason}</span>.</> : null}
										{" "}{app.decision_email_sent_at ? "Applicant was emailed." : "No email was sent."}
									</div>
								) : canDecide ? (
									rejectingId === app.id ? (
										<div className="space-y-2">
											<label className="text-xs text-[hsl(var(--muted))]" htmlFor={`reason-${app.id}`}>Reason (the applicant sees this)</label>
											<textarea
												id={`reason-${app.id}`}
												value={reason}
												onChange={(e) => setReason(e.target.value)}
												rows={2}
												maxLength={300}
												placeholder="e.g. We could not verify your mobile number."
												className="w-full rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-3 py-2 text-sm outline-none"
											/>
											<div className="flex flex-wrap gap-2">
												<Button variant="danger" onClick={() => reject(app)} disabled={busyId === app.id}>
													<XCircle size={16} /> Confirm reject
												</Button>
												<Button variant="ghost" onClick={() => { setRejectingId(""); setReason(""); }} disabled={busyId === app.id}>Cancel</Button>
											</div>
										</div>
									) : (
										<div className="flex flex-wrap gap-2">
											<Button variant="primary" onClick={() => approve(app)} disabled={busyId === app.id}>
												<CheckCircle2 size={16} /> {busyId === app.id ? "Approving…" : "Approve"}
											</Button>
											<Button variant="secondary" onClick={() => { setRejectingId(app.id); setReason(""); setActionError(""); }} disabled={busyId === app.id}>
												<XCircle size={16} /> Reject
											</Button>
										</div>
									)
								) : (
									<div className="text-xs text-[hsl(var(--muted))]">Your role can view applications but not approve them.</div>
								)}
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}
