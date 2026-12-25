// [layout] Persistent ambient Fluent Bloom gradient orbs and film-grain overlay

export function AmbientBackdrop() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 w-[380px] h-[380px] sm:w-[600px] sm:h-[600px] lg:w-[760px] lg:h-[760px] 2xl:w-[1000px] 2xl:h-[1000px] rounded-full bg-bloom-blue/[0.55] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/4 right-[-120px] w-[360px] h-[360px] sm:w-[560px] sm:h-[560px] lg:w-[700px] lg:h-[700px] 2xl:w-[920px] 2xl:h-[920px] rounded-full bg-bloom-iris/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-32 left-1/4 w-[340px] h-[340px] sm:w-[520px] sm:h-[520px] lg:w-[660px] lg:h-[660px] 2xl:w-[880px] 2xl:h-[880px] rounded-full bg-bloom-lavender/[0.45] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 right-1/4 w-[320px] h-[320px] sm:w-[480px] sm:h-[480px] lg:w-[600px] lg:h-[600px] 2xl:w-[820px] 2xl:h-[820px] rounded-full bg-bloom-cyan/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 film-grain opacity-75"
      />
    </>
  );
}
