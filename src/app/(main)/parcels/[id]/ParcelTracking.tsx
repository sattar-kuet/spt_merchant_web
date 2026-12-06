"use client";

// Parcel status timeline + active rider: the public /track/<tracking no>
// page, restyled as a card to match the parcel details screen.
import type { OrderTracking } from "@/hooks/useOrderData";

const PhoneIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} fill-current`}>
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" />
  </svg>
);

export default function ParcelTracking({ tracking }: { tracking: OrderTracking }) {
  const { tracking_list, active_rider } = tracking;

  return (
    <div className="mt-6 bg-white border border-slate-200 rounded-lg p-4">
      <h3 className="font-medium mb-4">Parcel Tracking</h3>

      {active_rider && (
        <div className="mb-6 max-w-xl flex items-center gap-4 rounded-xl border-2 border-teal-700 bg-teal-50 px-4 py-3">
          <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-teal-700 text-lg font-extrabold text-white">
            {(active_rider.name || "?").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-teal-700">
              <span className="h-2 w-2 rounded-full bg-green-600" />
              Active Rider
            </div>
            <div className="text-base font-bold text-slate-800">{active_rider.name}</div>
            {active_rider.phone && <div className="text-sm text-slate-600">{active_rider.phone}</div>}
          </div>
          {active_rider.tel && (
            <a
              href={`tel:${active_rider.tel}`}
              title={`Call ${active_rider.phone}`}
              className="inline-flex flex-none items-center gap-1.5 rounded-full bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
            >
              <PhoneIcon /> Call
            </a>
          )}
        </div>
      )}

      {tracking_list.length === 0 ? (
        <div className="text-sm text-slate-500">No tracking updates yet.</div>
      ) : (
        <ol className="relative ml-2">
          {tracking_list.map((t, i) => {
            const isLast = i === tracking_list.length - 1;
            return (
              <li key={i} className="relative pl-7 pb-6 last:pb-0">
                {!isLast && (
                  <span
                    className={`absolute left-[7px] top-4 h-full w-1 bg-teal-700 ${t.is_done ? "" : "opacity-40"}`}
                  />
                )}
                <span className="absolute left-0 top-0.5 flex h-[18px] w-[18px]">
                  {!t.is_done && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-700 opacity-75" />
                  )}
                  <span className="relative inline-flex h-[18px] w-[18px] rounded-full bg-teal-700" />
                </span>
                <div className="text-sm font-bold text-slate-700">{t.when}</div>
                <p className="mt-1 text-sm text-slate-600">{t.message}</p>
                {t.rider_tel && (
                  <a
                    href={`tel:${t.rider_tel}`}
                    title={`Call ${t.rider_phone}`}
                    className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-teal-700 bg-teal-50 py-1 pl-2 pr-3 text-sm font-bold text-teal-700 hover:bg-teal-700 hover:text-white"
                  >
                    <PhoneIcon /> {t.rider_phone}
                  </a>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
