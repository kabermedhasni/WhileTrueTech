import Clock from "./Clock";
import Globe from "./Globe";

export default function Remote() {
  return (
    <section id="remote" className="section border-y border-line bg-surface">
      <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div data-reveal>
          <h2 className="title">From Mauritania, to wherever you are.</h2>
          <p className="lede mt-4">No office to visit yet. We work with you remotely, so distance never decides who gets help.</p>
          <Clock />
        </div>
        <Globe />
      </div>
    </section>
  );
}
