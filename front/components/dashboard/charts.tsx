"use client";

import { useId } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "@/lib/utils";

export const SERIES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

const tooltipStyle = {
  background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12,
  color: "var(--popover-foreground)", fontSize: 13, boxShadow: "var(--shadow-card)",
} as const;

const compact = (v: number) => new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 }).format(v);

/** Mini-courbe des cartes KPI (dégradé sous la courbe, comme la référence). */
export function Sparkline({ data, color }: { data: number[]; color: string }) {
  const id = useId();
  const rows = data.map((v, i) => ({ i, v }));
  return (
    <div className="h-full w-full" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 4, right: 0, left: 0, bottom: 2 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity={0.3} />
              <stop offset="1" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.8} fill={`url(#${id})`} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export interface Slice { key: string; label: string; value: number; color: string }

/** Anneau + légende (pastille, libellé, pourcentage). Le centre accepte n'importe quel contenu. */
export function Donut({ slices, center, size = 224, inner = 74, outer = 104 }: { slices: Slice[]; center?: React.ReactNode; size?: number; inner?: number; outer?: number }) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const data = total > 0 ? slices.filter((s) => s.value > 0) : [{ key: "none", label: "", value: 1, color: "var(--muted)" }];
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }} role="img" aria-label="Répartition">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" innerRadius={inner} outerRadius={outer} paddingAngle={0} stroke="none" startAngle={90} endAngle={-270} isAnimationActive={false}>
            {data.map((s) => <Cell key={s.key} fill={s.color} />)}
          </Pie>
          {total > 0 && <Tooltip formatter={(v, _n, item) => [String(v), (item?.payload as Slice | undefined)?.label ?? ""]} contentStyle={tooltipStyle} />}
        </PieChart>
      </ResponsiveContainer>
      {center && <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">{center}</div>}
    </div>
  );
}

export function Legend({ slices }: { slices: Slice[] }) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  return (
    <ul className="space-y-2.5">
      {slices.map((s) => (
        <li key={s.key} className="flex items-center justify-between gap-3 text-[15px]">
          <span className="flex items-center gap-2.5"><span className="size-3 rounded-full" style={{ background: s.color }} aria-hidden />{s.label}</span>
          <span className="tabular text-foreground">{total > 0 ? ((s.value / total) * 100).toFixed(1).replace(".", ",") : "0,0"} %</span>
        </li>
      ))}
    </ul>
  );
}

/** Barres de couleurs différentes, une par client (« Ventes par produit » de la référence). */
export function ColorBars({ data, currency }: { data: { name: string; amount: number }[]; currency: string }) {
  return (
    <div className="h-48 w-full" role="img" aria-label="Facturation par client">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} tickFormatter={(v: string) => (v.length > 7 ? `${v.slice(0, 6)}…` : v)} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} width={40} tickFormatter={compact} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <Tooltip cursor={{ fill: "var(--muted)" }} formatter={(v) => [formatCurrency(Number(v), currency), "Facturé"]} contentStyle={tooltipStyle} />
          <Bar dataKey="amount" radius={[3, 3, 0, 0]} maxBarSize={26} isAnimationActive={false}>
            {data.map((_, i) => <Cell key={i} fill={SERIES[i % SERIES.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
