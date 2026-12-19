"use client";

import { useSyncExternalStore } from "react";

const subscribe = (notify: () => void) => {
  const id = window.setInterval(notify, 1000);
  return () => window.clearInterval(id);
};
const thisMinute = () => Math.floor(Date.now() / 60_000) * 60_000;

const time = (at: number, timeZone?: string) =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }).format(at);

export default function Clock() {
  // 0 on the server: the visitor's time zone is only known in the browser.
  const now = useSyncExternalStore(subscribe, thisMinute, () => 0);
  // Mauritania is on UTC all year, so the visitor's UTC offset is the difference.
  const hours = now ? -new Date(now).getTimezoneOffset() / 60 : 0;
  const difference =
    hours === 0
      ? "You are on the same time as us."
      : `You are ${Math.abs(hours)} ${Math.abs(hours) === 1 ? "hour" : "hours"} ${hours > 0 ? "ahead of" : "behind"} us.`;

  return (
    <div className="mt-8">
      <dl className="grid grid-cols-2 gap-3">
        {[
          ["Nouakchott", now ? time(now, "Africa/Nouakchott") : "--:--"],
          ["Where you are", now ? time(now) : "--:--"],
        ].map(([label, value]) => (
          <div key={label} className="window p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-mono text-3xl sm:text-4xl">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 min-h-6 text-muted">{now ? difference : ""}</p>
    </div>
  );
}
