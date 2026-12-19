import type { CSSProperties } from "react";
import CommandBox from "./CommandBox";
import Showcase from "./Showcase";

const headline = [
  ["Any", "problem."],
  ["We", "loop", "until", "it’s", "solved."],
];

export default function Hero() {
  let index = 0;
  return (
    <section id="top" className="hero">
      <div className="hero-wash" aria-hidden />
      <div className="wrap relative pt-10 text-center sm:pt-16">
        <a href="#remote" className="pill hero-in">
          <span className="pill-dot" /> <b>Mauritania</b> working remotely <span aria-hidden>→</span>
        </a>
        <h1 className="display mt-7">
          {headline.map((line, l) => (
            <span key={l} className="block">
              {line.map((word) => (
                <span key={word}>
                  <span className={`word ${word === "solved." ? "solved" : ""}`} style={{ "--w": index++ } as CSSProperties}>
                    {word}
                  </span>{" "}
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p className="hero-in lede mx-auto mt-6 text-fg/85!" style={{ "--w": 7 } as CSSProperties}>
          WhileTrueTech is a tech company from Mauritania, working remotely. We build apps, secure systems, design interfaces and automate workflows.
        </p>
        <div className="hero-in mt-9 flex flex-wrap justify-center gap-3" style={{ "--w": 10 } as CSSProperties}>
          <CommandBox />
          <a href="#contact" className="btn btn-light">Start a project →</a>
        </div>
      </div>
      <Showcase />
    </section>
  );
}
