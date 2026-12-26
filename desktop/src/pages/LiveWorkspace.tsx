// [pages] Live desktop Malayalam & Karthika relay workbench built from reusable animated panes

import { AnimatePresence, m } from 'framer-motion';
import { useState } from 'react';
import {
  ActionButton,
  IconButton,
  KarthikaBlock,
  MaterialIcon,
  PageHeader,
  SegmentedControl,
  StatusBadge,
  UnicodeTranscript,
} from '../components/ui';
import { GeminiLiveStage, LivePaneCard, TelemetryBar } from '../components/workspace';
import {
  countWords,
  WORKSPACE_VIEW_OPTIONS,
  type WorkspaceViewMode,
} from '../data/desktopConfig';
import { useLiveRelaySession } from '../hooks';
import type { TranscriptEntry } from '../lib/mockData';

interface LiveWorkspaceProps {
  activeEntry: TranscriptEntry;
  onSelectEntry: (entry: TranscriptEntry) => void;
  onSaveToHistory: (entry: TranscriptEntry) => void;
}

/**
 * Live workstation coordinating Unicode and Word 2007 ML-TT Karthika buffers cleanly.
 */
export function LiveWorkspace({
  activeEntry,
  onSelectEntry,
  onSaveToHistory,
}: LiveWorkspaceProps) {
  const [viewMode, setViewMode] = useState<WorkspaceViewMode>('live');

  const {
    listening,
    autoCopy,
    cleared,
    displayUnicode,
    displayKarthika,
    copiedKey,
    savedBadge,
    toggleListening,
    toggleCleared,
    handleToggleAutoCopy,
    handleCopyUnicode,
    handleCopyKarthika,
    handlePrimaryCopy,
    handleCycleSample,
    handleSave,
  } = useLiveRelaySession({
    activeEntry,
    viewMode,
    onSelectEntry,
    onSaveToHistory,
  });

  const words = countWords(displayUnicode);
  const chars = displayUnicode.length;
  const showUnicode = viewMode === 'split' || viewMode === 'unicode';
  const showKarthika = viewMode === 'split' || viewMode === 'karthika';

  return (
    <main className="relative z-10 flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden desktop-scroll flex flex-col py-1 sm:py-gutter-sm px-0.5 sm:px-2">
      <div className="w-full flex-1 min-h-0 flex flex-col justify-start gap-3 sm:gap-4 xl:gap-5">
        <PageHeader
          title="Live Relay"
          actions={
            <>
              <SegmentedControl
                options={WORKSPACE_VIEW_OPTIONS}
                value={viewMode}
                onChange={setViewMode}
                ariaLabel="Workspace layout mode"
              />

              <button
                type="button"
                onClick={toggleListening}
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
              >
                <StatusBadge
                  label={listening ? 'Listening' : 'Paused'}
                  tone={listening ? 'emerald' : 'muted'}
                  pulse={listening}
                />
              </button>
            </>
          }
        />

        {viewMode === 'live' ? (
          <GeminiLiveStage
            phraseId={activeEntry.id}
            listening={listening}
            cleared={cleared}
            unicodeText={displayUnicode}
            karthikaText={displayKarthika}
            autoCopy={autoCopy}
            copiedKey={copiedKey}
            savedBadge={savedBadge}
            onToggleListening={toggleListening}
            onToggleAutoCopy={handleToggleAutoCopy}
            onCycleSample={handleCycleSample}
            onToggleCleared={toggleCleared}
            onSave={handleSave}
            onCopyUnicode={handleCopyUnicode}
            onCopyKarthika={handleCopyKarthika}
          />
        ) : (
          <>
            <div
              className={`flex-1 grid gap-3 sm:gap-gutter-md ${
                viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
              }`}
            >
              {showUnicode && (
                <LivePaneCard
                  title="Malayalam Unicode"
                  ariaLabel="Malayalam Unicode output"
                  className={viewMode === 'split' ? 'lg:col-span-7' : undefined}
                  badge={
                    <span className="px-2.5 py-0.5 rounded-full glass-tier-3 font-mono text-[11px] font-medium text-on-surface-variant">
                      UTF-8
                    </span>
                  }
                  headerActions={
                    <>
                      <IconButton
                        icon="skip_next"
                        size="xs"
                        ariaLabel="Simulate next phrase"
                        title="Next sample phrase"
                        onClick={handleCycleSample}
                      />
                      <IconButton
                        icon={cleared ? 'refresh' : 'backspace'}
                        size="xs"
                        ariaLabel={cleared ? 'Restore phrase' : 'Clear buffer'}
                        title={cleared ? 'Restore' : 'Clear'}
                        onClick={toggleCleared}
                      />
                    </>
                  }
                  footerLeft={
                    <span className="font-body text-label-sm 2xl:text-body-md text-on-surface-variant tabular-nums">
                      {words} {words === 1 ? 'word' : 'words'} &bull; {chars} chars
                    </span>
                  }
                  footerActions={
                    <>
                      <ActionButton
                        variant="glass"
                        size="sm"
                        disabled={!displayUnicode}
                        icon={<MaterialIcon name="bookmark_add" className="text-[16px]" />}
                        onClick={handleSave}
                      >
                        {savedBadge ? 'Saved!' : 'Save'}
                      </ActionButton>
                      <ActionButton
                        variant="glass"
                        size="sm"
                        disabled={!displayUnicode}
                        icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
                        onClick={handleCopyUnicode}
                      >
                        {copiedKey === 'unicode' ? 'Copied Unicode' : 'Copy Unicode'}
                      </ActionButton>
                    </>
                  }
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <m.div
                      key={cleared ? 'cleared' : activeEntry.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                    >
                      <UnicodeTranscript
                        text={displayUnicode}
                        variant="hero"
                        placeholder="Waiting for spoken Malayalam from your paired Android phone..."
                      />
                    </m.div>
                  </AnimatePresence>
                </LivePaneCard>
              )}

              {showKarthika && (
                <LivePaneCard
                  title="ML-TT Karthika"
                  ariaLabel="ML-TT Karthika legacy buffer"
                  className={viewMode === 'split' ? 'lg:col-span-5' : undefined}
                  badge={
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-container text-on-emerald-container font-body font-semibold text-[11px]">
                      Word 2007 Ready
                    </span>
                  }
                  footerLeft={
                    <span className="font-body text-label-sm text-on-surface-variant">
                      Word 2007 Format
                    </span>
                  }
                  footerActions={
                    <ActionButton
                      variant="primary"
                      size="sm"
                      disabled={!displayKarthika}
                      icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
                      onClick={handleCopyKarthika}
                    >
                      {copiedKey === 'karthika' ? 'Copied ML-TT!' : 'Copy ML-TT Karthika'}
                    </ActionButton>
                  }
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <m.div
                      key={cleared ? 'cleared-karthika' : `${activeEntry.id}-k`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                    >
                      <KarthikaBlock code={displayKarthika} label="Legacy Glyph Output" />
                    </m.div>
                  </AnimatePresence>
                </LivePaneCard>
              )}
            </div>

            <TelemetryBar
              autoCopy={autoCopy}
              hasText={Boolean(displayUnicode)}
              copied={Boolean(copiedKey)}
              onToggleAutoCopy={handleToggleAutoCopy}
              onQuickCopy={handlePrimaryCopy}
            />
          </>
        )}
      </div>
    </main>
  );
}
