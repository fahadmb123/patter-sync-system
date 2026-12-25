export function AmbientBackdrop() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 -left-24 w-[700px] h-[700px] rounded-full bg-bloom-blue/[0.55] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/4 right-[-120px] w-[640px] h-[640px] rounded-full bg-bloom-iris/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-32 left-1/4 w-[600px] h-[600px] rounded-full bg-bloom-lavender/[0.45] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 right-1/4 w-[540px] h-[540px] rounded-full bg-bloom-cyan/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 film-grain opacity-75"
      />
    </>
  );
}
