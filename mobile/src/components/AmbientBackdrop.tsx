export function AmbientBackdrop() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-20 w-[340px] h-[340px] rounded-full bg-bloom-blue/[0.55] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/4 -right-24 w-[320px] h-[320px] rounded-full bg-bloom-iris/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-12 -left-20 w-[300px] h-[300px] rounded-full bg-bloom-lavender/[0.45] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-16 -right-16 w-[280px] h-[280px] rounded-full bg-bloom-cyan/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 film-grain opacity-75"
      />
    </>
  );
}
