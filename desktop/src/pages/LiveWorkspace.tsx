import { useState } from 'react';
import {
  ActionButton,
  IconButton,
  KarthikaBlock,
  MaterialIcon,
  PageHeader,
  ScriptNameInput,
  SegmentedControl,
  StatusBadge,
  UnicodeTranscript,
} from '../components/ui';
import { GeminiLiveStage, LivePaneCard, TelemetryBar, WordDocStage } from '../components/workspace';
import {
  countWords,
  formatPairingCode,
  OUTPUT_ENCODING_OPTIONS,
  WORKSPACE_VIEW_OPTIONS,
  type WorkspaceViewMode,
} from '../data/desktopConfig';
import type { TranscriptOutputEncoding } from '../utils/mlttKarthikaConverter';

interface LiveWorkspaceProps {
  sessionId: string;
  historyCount: number;
  committedText: string;
  interimText: string;
  sessionTitle: string;
  fullUnicodeText: string;
  displayKarthika: string;
  outputEncoding: TranscriptOutputEncoding;
  isSocketConnected: boolean;
  isMobileConnected: boolean;
  isMobileActive: boolean;
  autoCopy: boolean;
  copiedKey: string | null;
  savedBadge: boolean | null;
  onTitleChange: (nextTitle: string) => void;
  onToggleAutoCopy: (enabled: boolean) => void;
  onOutputEncodingChange: (encoding: TranscriptOutputEncoding) => void;
  onOpenPairing: () => void;
  onOpenHistory: () => void;
  onCopyActive: () => void;
  onCopyUnicode: () => void;
  onCopyKarthika: () => void;
  onClear: () => void;
  onSave: () => void;
}

export function LiveWorkspace({
  sessionId,
  historyCount,
  committedText,
  interimText,
  sessionTitle,
  fullUnicodeText,
  displayKarthika,
  outputEncoding,
  isSocketConnected,
  isMobileConnected,
  isMobileActive,
  autoCopy,
  copiedKey,
  savedBadge,
  onTitleChange,
  onToggleAutoCopy,
  onOutputEncodingChange,
  onOpenPairing,
  onOpenHistory,
  onCopyActive,
  onCopyUnicode,
  onCopyKarthika,
  onClear,
  onSave,
}: LiveWorkspaceProps) {
  const [viewMode, setViewMode] = useState<WorkspaceViewMode>('live');

  const words = countWords(fullUnicodeText);
  const chars = fullUnicodeText.length;
  const hasAnyText = Boolean(fullUnicodeText.trim());
  const showUnicode = viewMode === 'split' || viewMode === 'unicode';
  const showKarthika = viewMode === 'split' || viewMode === 'karthika';

  const statusLabel = !isSocketConnected
    ? 'Disconnected'
    : isMobileActive
      ? 'Mobile Connected • Listening...'
      : isMobileConnected
        ? 'Mobile Connected'
        : 'Waiting for Mobile...';

  const statusTone =
    isMobileActive || isMobileConnected
      ? 'emerald'
      : isSocketConnected
        ? 'primary'
        : 'muted';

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

              <ActionButton
                variant="glass"
                size="sm"
                icon={<MaterialIcon name="history" className="text-[16px]" />}
                onClick={onOpenHistory}
              >
                {historyCount > 0 ? `History (${historyCount})` : 'History'}
              </ActionButton>

              <ActionButton
                variant="glass"
                size="sm"
                icon={<MaterialIcon name="qr_code_2" className="text-[16px]" />}
                onClick={onOpenPairing}
              >
                {`Pair (${formatPairingCode(sessionId)})`}
              </ActionButton>

              <button
                type="button"
                onClick={onOpenPairing}
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
              >
                <StatusBadge
                  label={statusLabel}
                  tone={statusTone}
                  pulse={isMobileActive || (isSocketConnected && !isMobileConnected)}
                />
              </button>
            </>
          }
        />

        {viewMode === 'live' ? (
          <GeminiLiveStage
            committedText={committedText}
            interimText={interimText}
            sessionTitle={sessionTitle}
            karthikaText={displayKarthika}
            outputEncoding={outputEncoding}
            isSocketConnected={isSocketConnected}
            isMobileConnected={isMobileConnected}
            isMobileActive={isMobileActive}
            autoCopy={autoCopy}
            copiedKey={copiedKey}
            savedBadge={savedBadge}
            onTitleChange={onTitleChange}
            onOutputEncodingChange={onOutputEncodingChange}
            onToggleAutoCopy={onToggleAutoCopy}
            onOpenPairing={onOpenPairing}
            onClear={onClear}
            onSave={onSave}
            onCopyActive={onCopyActive}
          />
        ) : viewMode === 'document' ? (
          <WordDocStage
            sessionId={sessionId}
            committedText={committedText}
            interimText={interimText}
            sessionTitle={sessionTitle}
            fullUnicodeText={fullUnicodeText}
            displayKarthika={displayKarthika}
            outputEncoding={outputEncoding}
            isSocketConnected={isSocketConnected}
            isMobileConnected={isMobileConnected}
            isMobileActive={isMobileActive}
            autoCopy={autoCopy}
            copiedKey={copiedKey}
            savedBadge={savedBadge}
            onTitleChange={onTitleChange}
            onOutputEncodingChange={onOutputEncodingChange}
            onToggleAutoCopy={onToggleAutoCopy}
            onOpenPairing={onOpenPairing}
            onClear={onClear}
            onSave={onSave}
            onCopyActive={onCopyActive}
          />
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[220px]">
                <span className="font-mono text-xs text-on-surface-variant shrink-0">
                  Pairing Code: {formatPairingCode(sessionId)}
                </span>
                <ScriptNameInput
                  value={sessionTitle}
                  onChange={onTitleChange}
                  compact
                  className="flex-1 min-w-[180px] max-w-xs"
                />
              </div>
              <SegmentedControl
                options={OUTPUT_ENCODING_OPTIONS}
                value={outputEncoding}
                onChange={onOutputEncodingChange}
                ariaLabel="Quick copy encoding mode"
              />
            </div>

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
                    <IconButton
                      icon="backspace"
                      size="xs"
                      disabled={!hasAnyText}
                      ariaLabel="Clear buffer"
                      title="Clear"
                      onClick={onClear}
                    />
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
                        disabled={!hasAnyText}
                        icon={<MaterialIcon name="backspace" className="text-[16px]" />}
                        onClick={onClear}
                      >
                        Clear
                      </ActionButton>
                      <ActionButton
                        variant="glass"
                        size="sm"
                        disabled={!hasAnyText}
                        icon={<MaterialIcon name="bookmark_add" className="text-[16px]" />}
                        onClick={onSave}
                      >
                        {savedBadge ? 'Saved!' : 'Save'}
                      </ActionButton>
                      <ActionButton
                        variant="glass"
                        size="sm"
                        disabled={!hasAnyText}
                        icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
                        onClick={onCopyUnicode}
                      >
                        {copiedKey === 'unicode' ? 'Copied Unicode' : 'Copy Unicode'}
                      </ActionButton>
                    </>
                  }
                >
                  <UnicodeTranscript
                    committedText={committedText}
                    interimText={interimText}
                    variant="hero"
                    placeholder="Waiting for spoken Malayalam from your paired Android phone..."
                  />
                </LivePaneCard>
              )}

              {showKarthika && (
                <LivePaneCard
                  title="ISM · ML-TTKarthika"
                  ariaLabel="ML-TT Karthika legacy buffer"
                  className={viewMode === 'split' ? 'lg:col-span-5' : undefined}
                  badge={
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-container text-on-emerald-container font-body font-semibold text-[11px]">
                      ISM 3.00 Ready
                    </span>
                  }
                  footerLeft={
                    <span className="font-body text-label-sm text-on-surface-variant">
                      Word / PageMaker Format
                    </span>
                  }
                  footerActions={
                    <ActionButton
                      variant="primary"
                      size="sm"
                      disabled={!displayKarthika}
                      icon={<MaterialIcon name="content_copy" className="text-[16px]" />}
                      onClick={onCopyKarthika}
                    >
                      {copiedKey === 'karthika' ? 'Copied ISM!' : 'Copy ISM (ML-TT)'}
                    </ActionButton>
                  }
                >
                  <KarthikaBlock
                    code={displayKarthika}
                    unicodeText={fullUnicodeText}
                    label="ML-TTKarthika Output"
                  />
                </LivePaneCard>
              )}
            </div>

            <TelemetryBar
              autoCopy={autoCopy}
              outputEncoding={outputEncoding}
              hasText={hasAnyText}
              copied={Boolean(copiedKey)}
              onToggleAutoCopy={onToggleAutoCopy}
              onClear={onClear}
              onQuickCopy={onCopyActive}
            />
          </>
        )}
      </div>
    </main>
  );
}
