"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { on } from "@/lib/events";
import { site } from "@/lib/site";

const topics = ["An app or website", "Security", "Design", "Workflow", "Not sure yet"];
const topicFor: Record<string, string> = {
  "We need an app": "An app or website",
  "Our website is slow or dated": "An app or website",
  "We think we were hacked": "Security",
  "Too much manual work": "Workflow",
};

export default function Contact() {
  const [status, setStatus] = useState("");
  const form = useRef<HTMLFormElement>(null);

  // "Tell us about yours" in the problem picker fills the form in.
  useEffect(
    () =>
      on<string>("problem", (ask) => {
        const fields = form.current!;
        (fields.elements.namedItem("message") as HTMLTextAreaElement).value = `${ask}. `;
        fields.querySelector<HTMLInputElement>(`input[value="${topicFor[ask] ?? "Not sure yet"}"]`)!.checked = true;
      }),
    [],
  );

  // No backend yet: the form hands a filled-in message to the visitor's email app.
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim();
    const subject = `${data.get("topic")}: enquiry from ${name}`;
    const body = `${String(data.get("message")).trim()}\n\n${name}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus("Your email app should open with the message ready. If it does not, copy our address.");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setStatus("Address copied.");
    } catch {
      setStatus(`Copy this address: ${site.email}`);
    }
  }

  return (
    <section id="contact" className="section contact">
      <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-2">
        <div data-reveal>
          <h2 className="display">Bring us the problem.</h2>
          <p className="lede mt-5">A few sentences are enough to start.</p>
        </div>
        <form ref={form} onSubmit={send} className="window grid gap-5 p-5 sm:p-8" data-reveal>
          <label className="field">
            Your name
            <input name="name" required maxLength={80} autoComplete="name" />
          </label>
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-medium">What is it about?</legend>
            <div className="flex flex-wrap gap-2">
              {topics.map((t, i) => (
                <label key={t} className="topic">
                  <input type="radio" name="topic" value={t} defaultChecked={i === 0} className="sr-only" />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="field">
            The problem
            <textarea name="message" required rows={5} maxLength={1500} />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn btn-primary">Open email draft</button>
            <button type="button" className="btn btn-ghost" onClick={copy}>Copy our address</button>
          </div>
          <p className="text-sm text-muted" role="status">{status || site.email}</p>
        </form>
      </div>
    </section>
  );
}
