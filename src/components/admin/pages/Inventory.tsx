"use client";

import React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/Card";
import { formatCurrencyInr, formatKg, formatDateTime } from "@/lib/format";
import type { InventorySnapshot } from "@/lib/scrapco-data";

export default function InventoryPage({ inventory }: { inventory: InventorySnapshot }) {
	const hasData = inventory.totalWeightKg > 0 || inventory.byCategory.length > 0;

	return (
		<div className="space-y-4">
			<div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
				<Card>
					<CardHeader>
						<CardTitle>Total Stock Weight</CardTitle>
						<CardDescription>As of {formatDateTime(inventory.asOf)}</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="font-display text-2xl font-semibold tracking-tight">{formatKg(inventory.totalWeightKg)}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader>
						<CardTitle>Estimated Stock Value</CardTitle>
						<CardDescription>Based on current rates</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="font-display text-2xl font-semibold tracking-tight">{formatCurrencyInr(inventory.estimatedValueInr)}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader>
						<CardTitle>Net Change</CardTitle>
						<CardDescription>Incoming vs outgoing</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="text-sm text-[hsl(var(--muted))]">No stock movement recorded yet.</div>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Movement Chart</CardTitle>
					<CardDescription>Breakdown by category</CardDescription>
				</CardHeader>
				<CardContent>
					{!hasData ? (
						<div className="flex h-[220px] items-center justify-center rounded-xl border border-dashed border-[hsl(var(--border))] text-sm text-[hsl(var(--muted))]">
							No inventory data yet
						</div>
					) : (
					<div className="h-[260px] sm:h-[320px]">
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={inventory.byCategory.map((x) => ({ category: x.category, weightKg: x.weightKg }))} margin={{ left: 10, right: 12, top: 10, bottom: 0 }}>
								<CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
								<XAxis dataKey="category" tick={{ fill: "hsl(var(--muted))", fontSize: 12 }} axisLine={false} tickLine={false} />
								<YAxis tick={{ fill: "hsl(var(--muted))", fontSize: 12 }} axisLine={false} tickLine={false} />
								<Tooltip
									contentStyle={{
										background: "hsl(var(--surface))",
										border: "1px solid hsl(var(--border))",
										borderRadius: 12,
										boxShadow: "var(--shadow-md)",
									}}
									formatter={(v) => `${v} kg`}
								/>
								<Bar dataKey="weightKg" fill="hsl(var(--secondary))" radius={[10, 10, 4, 4]} />
							</BarChart>
						</ResponsiveContainer>
					</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
