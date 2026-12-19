"use client";

import { useState } from "react";

const questions = [
  ["Where is WhileTrueTech based?", "In Mauritania. We do not have a physical office yet, so we work with every client remotely."],
  ["What kind of problems do you take on?", "Apps and websites, security, design, and workflow automation. If you are not sure where yours fits, describe it and we will say whether we can help."],
  ["How do we start?", "Send us a short description using the form below. We come back with questions, then a proposed first step."],
  ["Do I need a technical brief?", "No. Plain words are enough. Tell us what is wrong, or what you wish would happen."],
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="section">
      <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.4fr]">
        <h2 className="title" data-reveal>Questions, answered plainly.</h2>
        <div data-reveal>
          {questions.map(([question, answer], i) => (
            <div key={question} className={`faq ${open === i ? "open" : ""}`}>
              <h3>
                <button type="button" id={`q${i}`} aria-expanded={open === i} aria-controls={`a${i}`} onClick={() => setOpen(open === i ? null : i)}>
                  {question}
                  <span className="faq-icon" aria-hidden />
                </button>
              </h3>
              <div className="faq-body" id={`a${i}`} role="region" aria-labelledby={`q${i}`} inert={open !== i}>
                <div>
                  <p>{answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
