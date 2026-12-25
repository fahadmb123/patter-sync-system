export function AmbientBackdrop() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 -left-24 w-[660px] h-[660px] rounded-full bg-bloom-blue/[0.55] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/4 right-[-120px] w-[620px] h-[620px] rounded-full bg-bloom-iris/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-32 left-1/4 w-[580px] h-[580px] rounded-full bg-bloom-lavender/[0.45] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 right-1/4 w-[520px] h-[520px] rounded-full bg-bloom-cyan/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 film-grain opacity-75"
      />
    </>
  );
}
