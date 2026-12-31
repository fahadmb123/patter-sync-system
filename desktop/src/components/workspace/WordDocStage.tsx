import { AnimatePresence, m } from 'framer-motion';
import { memo, useMemo, useState } from 'react';
import {
  ActionButton,
  BrandLogo,
  BrandMarkIcon,
  GlassCard,
  IconButton,
  KarthikaGlyphText,
  MaterialIcon,
  ScriptNameInput,
  SegmentedControl,
  StatusBadge,
  ToggleSwitch,
} from '../ui';
import {
  countWords,
  formatPairingCode,
  OUTPUT_ENCODING_OPTIONS,
} from '../../data/desktopConfig';
import { buildTranscriptTitle } from '../../storage/transcriptDb';
import {
  exportDocumentPdf,
  exportWordDocx,
  extractIncomingPhrase,
  getExportFileLabel,
  paginateWordDocument,
} from '../../utils/documentExporter';
import {
  convertUnicodeToMlttKarthika,
  type TranscriptOutputEncoding,
} from '../../utils/mlttKarthikaConverter';

interface WordDocStageProps {
  sessionId: string;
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
  onOutputEncodingChange: (encoding: TranscriptOutputEncoding) => void;
  onToggleAutoCopy: (enabled: boolean) => void;
  onOpenPairing: () => void;
  onClear: () => void;
  onSave: () => void;
  onCopyActive: () => void;
}

interface ExportBannerState {
  tone: 'success' | 'muted' | 'error';
  message: string;
}

export const WordDocStage = memo(function WordDocStage({
  sessionId,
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
  onOutputEncodingChange,
  onToggleAutoCopy,
  onOpenPairing,
  onClear,
  onSave,
  onCopyActive,
}: WordDocStageProps) {
  const [selectedPageNumber, setSelectedPageNumber] = useState<number | null>(null);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportBanner, setExportBanner] = useState<ExportBannerState | null>(null);

  const trimmedInterim = interimText.trim();
  const combinedText = useMemo(() => {
    if (fullUnicodeText.trim()) return fullUnicodeText;
    return [committedText.trim(), trimmedInterim].filter(Boolean).join(' ');
  }, [fullUnicodeText, committedText, trimmedInterim]);

  const hasContent = Boolean(combinedText.trim());
  const exportableText = combinedText.trim();

  const resolvedTitle = useMemo(() => {
    if (sessionTitle.trim()) return sessionTitle.trim();
    if (!exportableText) return 'Untitled Document';
    return buildTranscriptTitle(exportableText);
  }, [exportableText, sessionTitle]);

  const incomingPhrase = useMemo(
    () => extractIncomingPhrase(committedText, interimText),
    [committedText, interimText],
  );

  const pages = useMemo(() => paginateWordDocument(combinedText), [combinedText]);
  const livePage = pages[pages.length - 1];
  const completedPages = useMemo(() => pages.slice(0, -1), [pages]);

  const activeSelectedPage =
    selectedPageNumber !== null && selectedPageNumber >= 1 && selectedPageNumber <= pages.length
      ? selectedPageNumber
      : null;

  const displayedPage =
    activeSelectedPage !== null
      ? pages[activeSelectedPage - 1] ?? livePage
      : livePage;

  const isViewingLive = displayedPage.pageNumber === livePage.pageNumber;
  const totalWordCount = useMemo(() => countWords(combinedText), [combinedText]);
  const totalCharCount = exportableText.length;
  const fillPercent = Math.round(displayedPage.fillRatio * 100);
  const estimatedReadMinutes = Math.max(1, Math.ceil(totalWordCount / 140));

  const { pageCommittedSegment, pageInterimSegment } = useMemo(() => {
    const pageText = displayedPage.text;
    if (!isViewingLive || !trimmedInterim || !pageText) {
      return { pageCommittedSegment: pageText, pageInterimSegment: '' };
    }
    if (pageText.endsWith(trimmedInterim)) {
      return {
        pageCommittedSegment: pageText.slice(0, pageText.length - trimmedInterim.length),
        pageInterimSegment: trimmedInterim,
      };
    }
    if (trimmedInterim.endsWith(pageText)) {
      return { pageCommittedSegment: '', pageInterimSegment: pageText };
    }
    return { pageCommittedSegment: pageText, pageInterimSegment: '' };
  }, [displayedPage.text, isViewingLive, trimmedInterim]);

  const displayedKarthikaPreview = useMemo(() => {
    if (outputEncoding !== 'karthika') return '';
    if (pages.length === 1 && isViewingLive && displayKarthika.trim()) {
      return displayKarthika;
    }
    return convertUnicodeToMlttKarthika(displayedPage.text);
  }, [outputEncoding, pages.length, isViewingLive, displayKarthika, displayedPage.text]);

  const mobileStatus = isMobileActive
    ? { label: 'Mobile Listening', tone: 'emerald' as const, pulse: true }
    : isMobileConnected
      ? { label: 'Mobile Connected', tone: 'emerald' as const, pulse: false }
      : isSocketConnected
        ? { label: 'Waiting for Phone', tone: 'primary' as const, pulse: false }
        : { label: 'Offline Mode', tone: 'muted' as const, pulse: false };

  const handleClearDocument = () => {
    setSelectedPageNumber(null);
    setExportBanner(null);
    onClear();
  };

  const handleExportDocx = async () => {
    if (!exportableText || isExportingDocx) return;
    setIsExportingDocx(true);
    setExportBanner(null);
    try {
      const result = await exportWordDocx({
        title: resolvedTitle,
        text: exportableText,
        encoding: outputEncoding,
      });
      if (result.ok) {
        const label = getExportFileLabel(result.filePath) || `${resolvedTitle}.docx`;
        setExportBanner({ tone: 'success', message: `Word downloaded: ${label}` });
      } else if (result.canceled) {
        setExportBanner({ tone: 'muted', message: 'Word export canceled' });
      } else {
        setExportBanner({ tone: 'error', message: 'Unable to export Word file' });
      }
    } catch {
      setExportBanner({ tone: 'error', message: 'Word export failed' });
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleExportPdf = async () => {
    if (!exportableText || isExportingPdf) return;
    setIsExportingPdf(true);
    setExportBanner(null);
    try {
      const result = await exportDocumentPdf({
        title: resolvedTitle,
        text: exportableText,
        encoding: outputEncoding,
      });
      if (result.ok) {
        const label = getExportFileLabel(result.filePath) || `${resolvedTitle}.pdf`;
        setExportBanner({ tone: 'success', message: `PDF saved: ${label}` });
      } else if (result.canceled) {
        setExportBanner({ tone: 'muted', message: 'PDF export canceled' });
      } else {
        setExportBanner({ tone: 'error', message: 'Unable to export PDF' });
      }
    } catch {
      setExportBanner({ tone: 'error', message: 'PDF export failed' });
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-3.5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 shrink-0">
        <GlassCard
          variant="tier-2"
          className="lg:col-span-8 rounded-xl px-5 py-4 flex flex-col justify-between gap-2.5 min-w-0"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full shrink-0 ${
                  isMobileActive
                    ? 'bg-emerald-container text-on-emerald-container'
                    : 'bg-primary-container text-primary'
                }`}
              >
                <MaterialIcon name="graphic_eq" className="text-[16px]" />
              </span>
              <span className="font-body text-[11px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant truncate">
                Incoming Live Speech
              </span>
            </div>

            <StatusBadge
              label={
                incomingPhrase.isInterim
                  ? 'Typing Live...'
                  : isMobileActive
                    ? 'Listening Ready'
                    : incomingPhrase.activeText
                      ? 'Latest Phrase'
                      : 'Standing By'
              }
              tone={
                incomingPhrase.isInterim
                  ? 'emerald'
                  : isMobileActive
                    ? 'primary'
                    : 'muted'
              }
              pulse={incomingPhrase.isInterim || isMobileActive}
            />
          </div>

          <div className="min-h-[64px] flex items-center">
            {incomingPhrase.activeText ? (
              <m.p
                key={incomingPhrase.isInterim ? 'interim' : 'latest'}
                initial={{ opacity: 0.72, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="font-malayalam font-medium text-[26px] md:text-[31px] leading-[1.48] tracking-[0.01em] text-on-surface break-words w-full"
              >
                {incomingPhrase.leadText && (
                  <span className="text-on-surface-variant/55 text-[20px] md:text-[23px] mr-2 font-normal">
                    {incomingPhrase.leadText}
                  </span>
                )}
                <span>{incomingPhrase.activeText}</span>
                {(isMobileActive || incomingPhrase.isInterim) && (
                  <span
                    className="inline-block w-0.5 h-[0.95em] ml-1.5 align-middle rounded-full bg-primary animate-pulse"
                    aria-hidden="true"
                  />
                )}
              </m.p>
            ) : (
              <p className="font-body text-body-md md:text-title-md text-on-surface-variant/75 font-normal">
                Speak in Malayalam on your phone — newly arrived words spotlight here in large letters.
              </p>
            )}
          </div>
        </GlassCard>

        <GlassCard
          variant="tier-2"
          className="lg:col-span-4 rounded-xl px-4 py-3.5 flex flex-col justify-between gap-2.5 min-w-0"
        >
          <div className="flex items-center justify-between gap-2">
            <StatusBadge
              label={mobileStatus.label}
              tone={mobileStatus.tone}
              pulse={mobileStatus.pulse}
            />
            <button
              type="button"
              onClick={onOpenPairing}
              title="Open phone pairing QR and code"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-tier-3 font-mono text-[11px] font-semibold text-on-surface hover:text-primary transition-colors duration-state-change shrink-0"
            >
              <MaterialIcon name="qr_code_2" className="text-[14px] text-primary" />
              <span>PIN {formatPairingCode(sessionId)}</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg bg-surface/65 border border-surface px-2.5 py-1.5">
              <div className="font-body text-[10px] uppercase tracking-wide text-on-surface-variant">
                Pages
              </div>
              <div className="font-mono text-title-md font-semibold text-on-surface">
                {pages.length}
              </div>
            </div>
            <div className="rounded-lg bg-surface/65 border border-surface px-2.5 py-1.5">
              <div className="font-body text-[10px] uppercase tracking-wide text-on-surface-variant">
                Words
              </div>
              <div className="font-mono text-title-md font-semibold text-on-surface">
                {totalWordCount}
              </div>
            </div>
            <div className="rounded-lg bg-surface/65 border border-surface px-2.5 py-1.5">
              <div className="font-body text-[10px] uppercase tracking-wide text-on-surface-variant">
                Chars
              </div>
              <div className="font-mono text-title-md font-semibold text-on-surface">
                {totalCharCount}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2.5 pt-0.5">
            <SegmentedControl
              ariaLabel="Word document preview encoding"
              options={OUTPUT_ENCODING_OPTIONS}
              value={outputEncoding}
              onChange={onOutputEncodingChange}
              fullWidth
            />
            <div className="shrink-0 pl-1">
              <ToggleSwitch
                checked={autoCopy}
                onChange={onToggleAutoCopy}
                label="Auto-copy"
                compact
              />
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 flex-1 min-h-0">
        <GlassCard
          variant="tier-2"
          className="xl:col-span-8 rounded-xl p-4 flex flex-col min-h-0 overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <MaterialIcon name="description" className="text-[18px] text-primary shrink-0" />
              <span className="font-headline text-title-md text-on-surface truncate">
                Live Word Page
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-surface/80 border border-outline-variant font-mono text-[11px] font-semibold text-on-surface-variant shrink-0">
                Page {displayedPage.pageNumber} of {pages.length}
              </span>
              {!isViewingLive && (
                <button
                  type="button"
                  onClick={() => setSelectedPageNumber(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-body text-[11px] font-semibold hover:bg-primary hover:text-on-primary transition-colors duration-state-change shrink-0"
                >
                  <MaterialIcon name="keyboard_return" className="text-[13px]" />
                  <span>Jump to Live Page {livePage.pageNumber}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-on-surface-variant">
                  {fillPercent}% full
                </span>
                <div className="w-20 h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                  <m.div
                    animate={{ width: `${Math.max(4, fillPercent)}%` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    className={`h-full rounded-full ${
                      displayedPage.isComplete ? 'bg-emerald' : 'bg-primary'
                    }`}
                  />
                </div>
              </div>

              <IconButton
                icon={copiedKey === 'active' ? 'check' : 'content_copy'}
                ariaLabel="Copy document text"
                title={
                  outputEncoding === 'karthika'
                    ? 'Copy ML-TT Karthika'
                    : 'Copy Malayalam Unicode'
                }
                disabled={!hasContent}
                onClick={onCopyActive}
                size="xs"
                variant={copiedKey === 'active' ? 'active' : 'glass'}
              />
            </div>
          </div>

          <div className="flex-1 min-h-0 flex justify-center overflow-hidden">
            <div className="w-full max-w-[760px] h-full rounded-[16px] bg-white border border-slate-200/90 shadow-[0_18px_46px_rgba(15,23,42,0.08)] flex flex-col overflow-hidden">
              <div className="h-6 px-6 bg-slate-50/95 border-b border-slate-200/80 flex items-center justify-between font-mono text-[10px] text-slate-400 shrink-0">
                <span>| 22mm Margin</span>
                <span className="inline-flex items-center gap-1.5 tracking-wider uppercase text-slate-500">
                  <BrandMarkIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>A4 Portrait · PatterSync Sheet</span>
                </span>
                <span>22mm |</span>
              </div>

              <div className="px-7 pt-4 pb-2.5 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
                <span className="font-headline text-[15px] font-semibold text-slate-900 truncate">
                  {resolvedTitle}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-body text-[11px] font-medium shrink-0 ${
                    displayedPage.isComplete
                      ? 'bg-emerald-container text-on-emerald-container'
                      : 'bg-primary-container text-primary'
                  }`}
                >
                  {displayedPage.isComplete ? 'Completed Sheet' : 'Active Sheet'}
                </span>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto desktop-scroll px-7 py-5">
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={`${displayedPage.pageNumber}-${isViewingLive ? 'live' : 'inspect'}`}
                    initial={{ opacity: 0, y: 16, scale: 0.988 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 34, y: -10, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="min-h-full"
                  >
                    {displayedPage.text ? (
                      outputEncoding === 'karthika' ? (
                        <div className="space-y-3">
                          <KarthikaGlyphText
                            code={displayedKarthikaPreview}
                            unicodeText={displayedPage.text}
                            className="text-[22px] md:text-[24px] leading-[1.75] text-slate-900"
                            showCursor={isViewingLive && (isMobileActive || hasContent)}
                            cursorActive={isMobileActive}
                          />
                        </div>
                      ) : (
                        <div className="font-malayalam font-normal text-[17px] md:text-[18px] leading-[1.85] tracking-[0.01em] text-slate-900 whitespace-pre-wrap break-words">
                          {pageCommittedSegment && <span>{pageCommittedSegment}</span>}
                          {pageInterimSegment && (
                            <span className="text-slate-400">{pageInterimSegment}</span>
                          )}
                          {isViewingLive && (isMobileActive || hasContent) && (
                            <span
                              className={`inline-block w-[2px] h-[1.05em] ml-1 align-middle rounded-full ${
                                isMobileActive
                                  ? 'bg-primary animate-pulse'
                                  : 'bg-slate-300'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      )
                    ) : (
                      <div className="h-full min-h-[160px] flex flex-col items-center justify-center text-center px-6 text-slate-400">
                        <BrandLogo size="lg" className="mb-3" />
                        <p className="font-body text-body-md text-slate-500 max-w-md">
                          Page 1 is open on your Word sheet. As Malayalam voice streams in, text types here cleanly and finished pages arrange into the page stack on the right.
                        </p>
                      </div>
                    )}
                  </m.div>
                </AnimatePresence>
              </div>

              {outputEncoding === 'karthika' && displayedKarthikaPreview && (
                <div className="px-7 py-2 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
                  <div className="min-w-0 flex-1">
                    <div className="font-body text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Unicode Reference · ML-TTKarthika Active (Page {displayedPage.pageNumber})
                    </div>
                    <p className="font-malayalam text-[12px] text-slate-700 truncate">
                      {displayedPage.text}
                    </p>
                  </div>
                  <ActionButton
                    variant="glass"
                    size="xs"
                    icon={copiedKey === 'active' ? 'check' : 'content_copy'}
                    onClick={onCopyActive}
                  >
                    {copiedKey === 'active' ? 'Copied' : 'Copy ISM'}
                  </ActionButton>
                </div>
              )}

              <div className="px-7 py-2 bg-slate-50/75 border-t border-slate-100 flex items-center justify-between font-mono text-[11px] text-slate-500 shrink-0">
                <span>
                  {displayedPage.wordCount} words · {displayedPage.charCount} chars
                </span>
                <span>
                  Page {displayedPage.pageNumber} / {pages.length}
                </span>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard
          variant="tier-2"
          className="xl:col-span-4 rounded-xl p-4 flex flex-col justify-between gap-3 min-h-0 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <MaterialIcon name="layers" className="text-[18px] text-primary shrink-0" />
              <span className="font-headline text-title-md text-on-surface truncate">
                Completed Pages
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full glass-tier-3 font-mono text-[11px] font-semibold text-on-surface shrink-0">
              {completedPages.length} {completedPages.length === 1 ? 'page' : 'pages'}
            </span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto desktop-scroll pr-0.5">
            {completedPages.length > 0 ? (
              <div className="flex flex-col pt-1 pb-2">
                <AnimatePresence initial={false}>
                  {completedPages.map((page, index) => {
                    const isSelected = displayedPage.pageNumber === page.pageNumber;
                    const tilt = index === completedPages.length - 1 ? 0 : ((index % 3) - 1) * 1.1;

                    return (
                      <m.button
                        key={page.pageNumber}
                        type="button"
                        layout
                        onClick={() =>
                          setSelectedPageNumber((prev) =>
                            prev === page.pageNumber ? null : page.pageNumber,
                          )
                        }
                        initial={{ opacity: 0, x: -42, y: -14, scale: 0.92, rotate: -3 }}
                        animate={{
                          opacity: 1,
                          x: 0,
                          y: 0,
                          scale: isSelected ? 1.01 : 1,
                          rotate: isSelected ? 0 : tilt,
                        }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        whileHover={{ y: -6, scale: 1.015, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                        style={{
                          marginTop: index === 0 ? 0 : -22,
                          zIndex: isSelected ? completedPages.length + 5 : index + 1,
                        }}
                        className={`relative w-full text-left rounded-[14px] bg-white p-3.5 border transition-shadow duration-state-change will-change-transform ${
                          isSelected
                            ? 'border-primary ring-2 ring-primary/25 shadow-[0_14px_30px_rgba(37,99,235,0.16)]'
                            : 'border-slate-200/95 shadow-[0_8px_20px_rgba(15,23,42,0.08)] hover:border-primary/45'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-1.5">
                            <MaterialIcon
                              name="check_circle"
                              className="text-[15px] text-emerald"
                            />
                            <span className="font-mono text-[11px] font-semibold text-slate-900">
                              Page {page.pageNumber}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-slate-500">
                            {page.wordCount} words
                          </span>
                        </div>
                        <p className="font-malayalam text-[12px] leading-[1.55] text-slate-600 line-clamp-2">
                          {page.text}
                        </p>
                      </m.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <div className="h-full min-h-[160px] rounded-[16px] border border-dashed border-outline bg-surface/45 p-4 flex flex-col items-center justify-center text-center gap-2.5">
                <div className="relative w-16 h-14 flex items-center justify-center">
                  <div className="absolute inset-x-2 top-1 h-11 rounded-md bg-white/75 border border-slate-200 -rotate-6 shadow-sm" />
                  <div className="absolute inset-x-2 top-1 h-11 rounded-md bg-white/90 border border-slate-200 rotate-3 shadow-sm" />
                  <div className="relative w-12 h-11 rounded-md bg-white border border-slate-300 shadow-sm flex items-center justify-center">
                    <BrandMarkIcon className="w-6 h-6" />
                  </div>
                </div>
                <div className="space-y-1 max-w-[230px]">
                  <div className="font-body text-label-sm font-semibold text-on-surface">
                    Page 1 in progress ({Math.round(livePage.fillRatio * 100)}%)
                  </div>
                  <p className="font-body text-[12px] leading-relaxed text-on-surface-variant">
                    Finished pages arrange here automatically as stacked pages when dictation rolls onto the next page.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-lg bg-surface/65 border border-surface p-3 flex flex-col gap-2 shrink-0">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-body text-on-surface-variant">Document layout</span>
              <span className="font-mono font-medium text-on-surface">A4 · 22mm margins</span>
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-body text-on-surface-variant">Estimated read time</span>
              <span className="font-mono font-medium text-on-surface">
                {hasContent ? `~${estimatedReadMinutes} min` : '0 min'}
              </span>
            </div>
            {!isViewingLive && (
              <ActionButton
                variant="glass"
                size="xs"
                icon="arrow_forward"
                onClick={() => setSelectedPageNumber(null)}
                className="w-full justify-center mt-0.5"
              >
                Back to Active Page {livePage.pageNumber}
              </ActionButton>
            )}
          </div>
        </GlassCard>
      </div>

      <GlassCard
        variant="tier-2"
        className="rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0"
      >
        <div className="flex items-center gap-2.5 flex-1 min-w-[240px]">
          <ScriptNameInput
            value={sessionTitle}
            onChange={onTitleChange}
            ariaLabel="Document file title"
            placeholder={
              exportableText
                ? buildTranscriptTitle(exportableText)
                : 'Name this script (auto-generated if blank)'
            }
            className="flex-1 max-w-md"
          />

          {exportBanner && (
            <span
              className={`px-3 py-1 rounded-full font-body text-label-sm font-medium shrink-0 ${
                exportBanner.tone === 'success'
                  ? 'bg-emerald-container text-on-emerald-container'
                  : exportBanner.tone === 'error'
                    ? 'bg-error-container text-on-error-container'
                    : 'glass-tier-3 text-on-surface-variant'
              }`}
            >
              {exportBanner.message}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <ActionButton
            variant="danger-hover"
            size="sm"
            icon="delete_sweep"
            disabled={!hasContent}
            onClick={handleClearDocument}
          >
            Clear
          </ActionButton>

          <ActionButton
            variant="glass"
            size="sm"
            icon={savedBadge ? 'check' : 'bookmark_add'}
            disabled={!hasContent}
            onClick={onSave}
          >
            {savedBadge ? 'Saved' : 'Save'}
          </ActionButton>

          <ActionButton
            variant="glass"
            size="sm"
            icon={copiedKey === 'active' ? 'check' : 'content_copy'}
            disabled={!hasContent}
            onClick={onCopyActive}
          >
            {copiedKey === 'active'
              ? 'Copied'
              : outputEncoding === 'karthika'
                ? 'Copy ISM (ML-TT)'
                : 'Copy Unicode'}
          </ActionButton>

          <ActionButton
            variant="glass"
            size="sm"
            icon="description"
            disabled={!exportableText || isExportingDocx}
            onClick={handleExportDocx}
          >
            {isExportingDocx ? 'Downloading...' : 'Download Docs'}
          </ActionButton>

          <ActionButton
            variant="primary"
            size="sm"
            icon="picture_as_pdf"
            disabled={!exportableText || isExportingPdf}
            onClick={handleExportPdf}
          >
            {isExportingPdf ? 'Downloading...' : 'Download PDF'}
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
});
