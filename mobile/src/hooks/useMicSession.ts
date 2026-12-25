// [hooks] Live microphone capture session state with timer cleanup

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  IDLE_AUDIO_LEVELS,
  sendTranscriptToDesktop,
  startMicCapture,
  type PairingState,
} from '../lib/bridge';
import { MOCK_LIVE_STREAM, type MobileTranscript } from '../lib/mockData';

interface UseMicSessionOptions {
  pairing: PairingState;
  autoSend: boolean;
  onOpenPair: () => void;
  onTranscriptSent: () => void;
}

/**
 * Manages recording toggle, elapsed clock, live level stream, and desktop relay dispatch.
 */
export function useMicSession({
  pairing,
  autoSend,
  onOpenPair,
  onTranscriptSent,
}: UseMicSessionOptions) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<readonly number[]>(IDLE_AUDIO_LEVELS);
  const [currentPhrase, setCurrentPhrase] = useState<MobileTranscript>(MOCK_LIVE_STREAM[0]);
  const [sentBadge, setSentBadge] = useState(true);
  const stopCaptureRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    return () => {
      stopCaptureRef.current?.();
    };
  }, []);

  const toggleRecording = useCallback(async () => {
    if (!recording) {
      setElapsed(0);
      setSentBadge(false);
      setRecording(true);
      stopCaptureRef.current = startMicCapture({
        onLevel: setLevels,
        onTranscript: setCurrentPhrase,
      });
      return;
    }

    stopCaptureRef.current?.();
    stopCaptureRef.current = null;
    setLevels(IDLE_AUDIO_LEVELS);
    setRecording(false);

    if (autoSend && pairing.connected) {
      await sendTranscriptToDesktop(currentPhrase);
      setSentBadge(true);
      onTranscriptSent();
    }
  }, [autoSend, currentPhrase, onTranscriptSent, pairing.connected, recording]);

  const sendCurrentPhrase = useCallback(async () => {
    if (!pairing.connected) {
      onOpenPair();
      return;
    }
    await sendTranscriptToDesktop(currentPhrase);
    setSentBadge(true);
    onTranscriptSent();
  }, [currentPhrase, onOpenPair, onTranscriptSent, pairing.connected]);

  return {
    recording,
    elapsed,
    levels,
    currentPhrase,
    sentBadge,
    toggleRecording,
    sendCurrentPhrase,
  };
}
