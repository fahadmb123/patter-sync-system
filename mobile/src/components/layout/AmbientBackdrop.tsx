import { memo } from 'react';

export const AmbientBackdrop = memo(function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 ambient-mesh-bg"
      style={{ contain: 'strict' }}
    />
  );
});
