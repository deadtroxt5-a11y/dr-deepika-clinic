"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock3, Video } from "lucide-react";
import { SlideLabel, btnPrimary } from "./ui";

interface NextData {
  available: boolean;
  serviceId: string;
  date?: string;
  label?: string;
  endLabel?: string;
}

const OPTIONS = [
  { id: "intro-call", label: "Free intro call", meta: "15 min · Online" },
  { id: "individual-therapy", label: "Individual therapy", meta: "50 min · Online or clinic" },
] as const;

function formatIstDate(dateStr: string): string {
  return new Date(`${dateStr}T12:00:00Z`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export default function HeroNextSlot() {
  const [serviceId, setServiceId] = useState<string>("intro-call");
  const [data, setData] = useState<NextData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/next-available?serviceId=${encodeURIComponent(serviceId)}`)
      .then((r) => r.json())
      .then((d: NextData) => {
        if (active) setData(d);
      })
      .catch(() => {
        if (active) setData({ available: false, serviceId });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [serviceId]);

  const currentOpt = OPTIONS.find((o) => o.id === serviceId) ?? OPTIONS[0];

  return (
    <aside
      aria-label="Next available appointment"
      className="glass-card rounded-2xl border border-sage/90 p-6 sm:p-7"
    >
      <div className="flex items-center justify-between gap-3 border-b border-sage/70 pb-4">
        <span className="inline-flex items-center gap-2 text-sm font-medium text-forest">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-terracotta" />
          Live availability (IST)
        </span>
        <span className="text-xs text-muted-ink">Updated live</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="Preview availability for session type">
        {OPTIONS.map((o) => {
          const active = serviceId === o.id;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={active}
              onClick={() => setServiceId(o.id)}
              className={`border px-3 py-2 text-left text-xs transition sm:text-sm ${
                active
                  ? "border-tide bg-tide text-cream"
                  : "border-sage bg-white/75 text-forest hover:border-forest/40"
              }`}
            >
              <span className="block font-medium">{o.label}</span>
              <span className={`block text-[0.72rem] ${active ? "text-[#D5D1C8]" : "text-muted-ink"}`}>
                {o.meta}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 min-h-[82px]" aria-live="polite">
        {loading ? (
          <div className="space-y-2.5" aria-hidden="true">
            <div className="skeleton h-6 w-44" />
            <div className="skeleton h-4 w-56" />
          </div>
        ) : data?.available && data.date && data.label ? (
          <div key={`${data.serviceId}-${data.date}-${data.label}`} className="panel-reveal">
            <p className="text-xs font-medium text-terracotta">Next open slot</p>
            <p className="mt-1 font-display text-[1.5rem] leading-tight font-medium text-forest">
              {formatIstDate(data.date)} · {data.label}
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-ink">
              <span className="inline-flex items-center gap-1.5">
                <Clock3 size={15} aria-hidden="true" className="text-tide" />
                {currentOpt.meta}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Video size={15} aria-hidden="true" className="text-tide" />
                Instant email confirm
              </span>
            </p>
          </div>
        ) : (
          <div className="panel-reveal">
            <p className="font-display text-xl font-medium text-forest">Check the full calendar</p>
            <p className="mt-1 text-sm text-muted-ink">
              Browse upcoming weekdays and Saturday mornings on the booking calendar.
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-2.5 border-t border-sage/70 pt-5">
        <Link href={`/book?service=${serviceId}`} className={`${btnPrimary} w-full`}>
          <SlideLabel>
            <CalendarDays size={18} aria-hidden="true" />
            Reserve this slot <ArrowRight size={17} aria-hidden="true" />
          </SlideLabel>
        </Link>
        <p className="text-center text-xs text-muted-ink">
          No referral needed · Cancel or reschedule in one click
        </p>
      </div>
    </aside>
  );
}
