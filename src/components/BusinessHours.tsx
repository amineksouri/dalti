import { useTranslation } from "react-i18next";
import { Clock } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

const ORDER = [6, 0, 1, 2, 3, 4, 5]; // Saturday first (Algerian week)

export default function BusinessHours({ hours }: { hours: Tables<"business_hours">[] }) {
  const { t, i18n } = useTranslation();
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Algiers" })).getDay();
  const fmt = new Intl.DateTimeFormat(i18n.language, { weekday: "long" });
  const rows = ORDER.map((d) => hours.find((h) => h.weekday === d)).filter(Boolean) as Tables<"business_hours">[];
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Clock className="h-4 w-4 text-primary" />{t("openHours")}</h2>
      <ul className="divide-y divide-border">
        {rows.map((h) => {
          const isToday = h.weekday === today;
          return (
            <li key={h.weekday} className={`flex items-center justify-between gap-3 px-2 py-2 text-sm ${isToday ? "rounded-lg bg-primary/10 font-semibold text-primary" : ""}`}>
              <span className="capitalize">{fmt.format(new Date(2026, 10, 15 + h.weekday))}{isToday && <span className="ms-2 text-[10px] uppercase tracking-wider">· {t("today")}</span>}</span>
              {h.closed ? (
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">{t("closed")}</span>
              ) : h.all_day ? (
                <span className="rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-medium text-success">{t("allDay")}</span>
              ) : (
                <span dir="ltr" className="tabular-nums">{h.opens_at.slice(0, 5)} – {h.closes_at.slice(0, 5)}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
