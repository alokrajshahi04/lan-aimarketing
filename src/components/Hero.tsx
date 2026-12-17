export default function Hero() {
  return <section className="bg-[#17261a] text-[#f3ffe3]">
    <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-10 sm:px-7 lg:grid-cols-[1.4fr_0.9fr] lg:py-14">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[.22em] text-[#c1ed89]">A tiny release desk for campaign teams</p>
        <h1 className="my-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">One offer. Three channels.<br /><span className="text-[#c1ed89]">No stale draft.</span></h1>
        <p className="max-w-xl text-base leading-relaxed text-[#ebf5e6]/85">Draft an Instagram caption, short video script and email from one brief, tag the links, then check each version before handoff.</p>
      </div>
      <div aria-label="Review flow" className="grid gap-2 rounded-2xl border border-[#acc896]/35 bg-black/15 p-4 font-mono text-sm">
        {['01  ↳  Set the campaign brief', '02  ↳  Check each draft and link', '03  ↳  Export one review packet'].map(step => <p className="rounded-lg border border-white/10 bg-white/5 p-3" key={step}>{step}</p>)}
      </div>
    </div>
  </section>
}
