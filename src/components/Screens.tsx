// Concept screens shown in the hero. They are our own mock-ups, not client work.

export function Store() {
  return (
    <div className="mock bg-[#efe7d8] text-[#2c2a1e]">
      <div className="mock-bar border-b border-[#2c2a1e]/10">
        <b className="flex items-center gap-[0.5em]"><i className="size-[1em] rounded-full bg-[#b4553a]" />Dune Market</b>
        <span className="mock-links">Shop<span>Journal</span><span>About</span></span>
        <span className="rounded-[0.4em] bg-[#4b5b34] px-[1em] py-[0.45em] text-white">Cart · 2</span>
      </div>
      <div className="mock-split">
        <div>
          <p className="mock-title">Good things from the market, at your door.</p>
          <p className="mt-[1em] opacity-70">Dates, tea and hand-made goods, delivered the same week.</p>
          <span className="mock-button mt-[1.6em] bg-[#b4553a] text-white">Shop now</span>
        </div>
        <svg viewBox="0 0 400 240" className="w-full rounded-[1.2em]" aria-hidden>
          <rect width="400" height="240" fill="#e9c9a0" />
          <circle cx="290" cy="74" r="38" fill="#f6eedd" />
          <path d="M0 160Q90 96 190 150T400 128V240H0Z" fill="#cf8f5f" />
          <path d="M0 196Q120 140 230 190T400 176V240H0Z" fill="#b4553a" />
          <path d="M0 222Q140 190 250 222T400 214V240H0Z" fill="#4b5b34" />
        </svg>
      </div>
      <div className="mock-grid">
        {[["Desert dates", "#b4553a"], ["Mint tea set", "#4b5b34"], ["Leather pouch", "#c99a3d"], ["Woven tray", "#8a6a4a"]].map(([name, tone]) => (
          <div key={name} className="rounded-[0.9em] bg-white/70 p-[0.8em]">
            <div className="grid h-[7em] place-items-center rounded-[0.6em]" style={{ background: `${tone}26` }}>
              <i className="size-[3.6em] rounded-full" style={{ background: tone }} />
            </div>
            <p className="mt-[0.6em] font-semibold">{name}</p>
            <p className="opacity-60">Add to cart</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Mobile() {
  return (
    <div className="mock bg-[#dcefec] text-[#0f302d]">
      <div className="mock-bar">
        <b>Tidal</b>
        <span className="mock-links">Trips<span>Boats</span><span>Help</span></span>
        <span className="rounded-full bg-[#0f302d] px-[1em] py-[0.45em] text-white">Sign in</span>
      </div>
      <div className="mock-split flex-1">
        <div className="self-center">
          <p className="mock-title">Book a boat trip in two taps.</p>
          <p className="mt-[1em] opacity-70">Pick a morning, pick a seat. Your ticket stays on your phone.</p>
          <span className="mock-button mt-[1.6em] bg-[#0e8f7e] text-white">Get the app</span>
        </div>
        <div className="flex items-start justify-center gap-[1.6em] pt-[1em]">
          <div className="mock-phone">
            <div className="h-[11em] rounded-[1.2em] bg-gradient-to-b from-[#7fd3c6] to-[#0e8f7e]" />
            {["08:30 · Harbour", "11:00 · Lagoon", "16:45 · Sunset"].map((t, i) => (
              <p key={t} className={`rounded-[0.7em] px-[0.8em] py-[0.7em] ${i === 1 ? "bg-[#0f302d] text-white" : "bg-[#eef7f5]"}`}>{t}</p>
            ))}
          </div>
          <div className="mock-phone mt-[4em]">
            <p className="font-semibold">Your ticket</p>
            <div className="mock-code" />
            <p className="opacity-60">Seat 14 · Lagoon</p>
            <p className="rounded-full bg-[#f2a93b] py-[0.7em] text-center font-semibold">Show at pier</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Security() {
  return (
    <div className="mock bg-[#0b1120] text-[#e5ecf8]">
      <div className="mock-bar border-b border-white/10">
        <b className="flex items-center gap-[0.5em]"><i className="size-[1em] rounded-[0.3em] bg-[#5ab8ff]" />Sentinel</b>
        <span className="mock-links">Overview<span>Devices</span><span>Alerts</span></span>
        <span className="rounded-[0.4em] border border-[#5ab8ff]/50 px-[1em] py-[0.45em] text-[#9fd4ff]">All systems watched</span>
      </div>
      <div className="mock-stats">
        {[["Protected devices", "48"], ["Blocked today", "127"], ["Needs a look", "3"]].map(([label, value], i) => (
          <div key={label} className="rounded-[0.9em] bg-white/5 p-[1.2em]">
            <p className="opacity-60">{label}</p>
            <p className={`text-[2.6em] leading-tight font-semibold ${i === 2 ? "text-[#f4c35b]" : ""}`}>{value}</p>
          </div>
        ))}
      </div>
      <div className="mock-split flex-1">
        <div className="rounded-[0.9em] bg-white/5 p-[1.2em]">
          <p className="opacity-60">Sign-in attempts, last 24 hours</p>
          <svg viewBox="0 0 400 150" className="mt-[1em] w-full" aria-hidden>
            <path d="M0 120L40 108L80 116L120 80L160 96L200 52L240 74L280 30L320 66L360 48L400 58V150H0Z" fill="#5ab8ff" fillOpacity="0.18" />
            <path d="M0 120L40 108L80 116L120 80L160 96L200 52L240 74L280 30L320 66L360 48L400 58" fill="none" stroke="#5ab8ff" strokeWidth="3" />
          </svg>
        </div>
        <div className="grid content-start gap-[0.7em]">
          {[["New device on office Wi-Fi", "#f4c35b"], ["Backup completed", "#3fd787"], ["Password reused on 2 accounts", "#ff8f70"], ["Updates installed", "#3fd787"]].map(([text, tone]) => (
            <p key={text} className="flex items-center gap-[0.8em] rounded-[0.7em] bg-white/5 p-[0.9em]">
              <i className="size-[0.7em] shrink-0 rounded-full" style={{ background: tone }} />
              {text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Board() {
  const columns = [
    ["New", ["Quote request from website", "Broken printer, 2nd floor"]],
    ["In progress", ["Monthly invoices", "New staff accounts", "Stock count"]],
    ["Done", ["Payroll sent", "Weekly report"]],
  ] as const;
  return (
    <div className="mock bg-[#fbf5ee] text-[#33231c]">
      <div className="mock-bar border-b border-[#33231c]/10">
        <b className="flex items-center gap-[0.5em]"><i className="size-[1em] rotate-45 rounded-[0.2em] bg-[#e8704a]" />Relay</b>
        <span className="mock-links">Board<span>Rules</span><span>History</span></span>
        <span className="rounded-full bg-[#e8704a] px-[1em] py-[0.45em] text-white">New task</span>
      </div>
      <p className="mock-title px-[2em] pt-[0.8em]">Work moves itself to the next person.</p>
      <div className="mock-columns">
        {columns.map(([title, cards], c) => (
          <div key={title} className="grid content-start gap-[0.8em] rounded-[1em] bg-[#33231c]/5 p-[1em]">
            <p className="font-semibold">{title} · {cards.length}</p>
            {cards.map((card, i) => (
              <div key={card} className={`rounded-[0.7em] bg-white p-[1em] ${c === 1 && i === 0 ? "mock-live" : ""}`}>
                <p>{card}</p>
                <div className="mt-[0.8em] flex items-center justify-between">
                  <span className="h-[0.5em] w-1/2 rounded-full" style={{ background: c === 2 ? "#3f9d6a" : "#e8704a55" }} />
                  <i className="size-[1.6em] rounded-full bg-[#f0c9a8]" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
