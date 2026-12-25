// [hooks] Cleanup-safe countdown timer hook for email OTP resend cooldown

import { useCallback, useEffect, useState } from 'react';

/**
 * Tracks remaining cooldown seconds and restarts cleanly on resend.
 */
export function useResendCooldown(initialSeconds = 30) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const restart = useCallback(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  return {
    secondsLeft,
    canResend: secondsLeft <= 0,
    restart,
  };
}
