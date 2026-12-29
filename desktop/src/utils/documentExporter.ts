import {
  AlignmentType,
  BorderStyle,
  convertMillimetersToTwip,
  Document,
  Footer,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  TextRun,
} from 'docx';
import logoFull from '../assets/logo-full.png';
import {
  exportDocxDocument,
  exportPdfDocument,
  type DocumentExportResult,
} from '../lib/bridge';
import {
  buildTranscriptTitle,
  formatTranscriptTimestamp,
} from '../storage/transcriptDb';
import { countWords } from '../data/desktopConfig';

export interface WordDocumentPage {
  pageNumber: number;
  text: string;
  wordCount: number;
  charCount: number;
  fillRatio: number;
  isComplete: boolean;
}

export interface IncomingPhraseSnapshot {
  leadText: string;
  activeText: string;
  isInterim: boolean;
}

export interface DocumentExportInput {
  title: string;
  text: string;
  createdAt?: number;
}

export const WORD_PAGE_CHAR_CAPACITY = 460;
const NEWLINE_WEIGHT = 44;

function normalizeFileBaseName(rawTitle: string, fallbackText: string): string {
  const base = (rawTitle.trim() || buildTranscriptTitle(fallbackText))
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  return base || 'pattersync-document';
}

export function getExportFileLabel(filePath?: string): string {
  if (!filePath) return '';
  const parts = filePath.split(/[/\\]/);
  return parts[parts.length - 1] || filePath;
}

export function extractIncomingPhrase(
  committedText: string,
  interimText: string,
): IncomingPhraseSnapshot {
  const cleanInterim = interimText.trim();
  const cleanCommitted = committedText.trim();

  if (cleanInterim) {
    const words = cleanCommitted ? cleanCommitted.split(/\s+/) : [];
    const leadText = words.length > 0 ? words.slice(-7).join(' ') : '';
    return {
      leadText,
      activeText: cleanInterim,
      isInterim: true,
    };
  }

  if (!cleanCommitted) {
    return {
      leadText: '',
      activeText: '',
      isInterim: false,
    };
  }

  const maxChars = 140;
  if (cleanCommitted.length <= maxChars) {
    return {
      leadText: '',
      activeText: cleanCommitted,
      isInterim: false,
    };
  }

  const tail = cleanCommitted.slice(-maxChars);
  const firstBreak = tail.search(/\s+/);
  const cleanTail = firstBreak > 0 && firstBreak < tail.length - 1 ? tail.slice(firstBreak + 1) : tail;

  return {
    leadText: '...',
    activeText: cleanTail.trim(),
    isInterim: false,
  };
}

function measureSegmentWeight(segment: string): number {
  let weight = 0;
  for (let i = 0; i < segment.length; i += 1) {
    weight += segment[i] === '\n' ? NEWLINE_WEIGHT : 1;
  }
  return weight;
}

function splitChunkToPageSlices(chunk: string, capacity: number): string[] {
  const slices: string[] = [];
  let cursor = 0;
  while (cursor < chunk.length) {
    slices.push(chunk.slice(cursor, cursor + capacity));
    cursor += capacity;
  }
  return slices;
}

export function paginateWordDocument(
  fullText: string,
  capacity: number = WORD_PAGE_CHAR_CAPACITY,
): WordDocumentPage[] {
  const trimmed = fullText.trim();
  if (!trimmed) {
    return [
      {
        pageNumber: 1,
        text: '',
        wordCount: 0,
        charCount: 0,
        fillRatio: 0,
        isComplete: false,
      },
    ];
  }

  const safeCapacity = Math.max(120, capacity);
  const tokens = trimmed.match(/(\n+|\S+[^\S\n]*)/g) ?? [trimmed];
  const rawPages: { text: string; weight: number }[] = [];

  let currentText = '';
  let currentWeight = 0;

  for (const token of tokens) {
    const tokenWeight = measureSegmentWeight(token);

    if (tokenWeight > safeCapacity && !token.includes('\n')) {
      if (currentText.trim()) {
        rawPages.push({ text: currentText.trimEnd(), weight: currentWeight });
        currentText = '';
        currentWeight = 0;
      }
      const slices = splitChunkToPageSlices(token, safeCapacity);
      for (let i = 0; i < slices.length; i += 1) {
        const piece = slices[i];
        const pieceWeight = measureSegmentWeight(piece);
        if (i < slices.length - 1) {
          rawPages.push({ text: piece.trimEnd(), weight: pieceWeight });
        } else {
          currentText = piece;
          currentWeight = pieceWeight;
        }
      }
      continue;
    }

    if (currentText.length > 0 && currentWeight + tokenWeight > safeCapacity) {
      rawPages.push({ text: currentText.trimEnd(), weight: currentWeight });
      currentText = token.replace(/^\n+/, '');
      currentWeight = measureSegmentWeight(currentText);
      continue;
    }

    currentText += token;
    currentWeight += tokenWeight;
  }

  if (currentText.length > 0 || rawPages.length === 0) {
    rawPages.push({ text: currentText.trimEnd(), weight: currentWeight });
  }

  return rawPages.map((entry, index) => {
    const pageText = entry.text;
    return {
      pageNumber: index + 1,
      text: pageText,
      wordCount: countWords(pageText),
      charCount: pageText.length,
      fillRatio: Math.min(1, entry.weight / safeCapacity),
      isComplete: index < rawPages.length - 1,
    };
  });
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerBrowserBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildDocxDocument({ title, text, createdAt }: DocumentExportInput): Document {
  const resolvedTitle = title.trim() || buildTranscriptTitle(text);
  const timestampLabel = formatTranscriptTimestamp(createdAt ?? Date.now());
  const paragraphs = text
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const contentParagraphs = (paragraphs.length > 0 ? paragraphs : [text.trim()]).map(
    (paragraphText) =>
      new Paragraph({
        spacing: {
          after: 220,
          line: 360,
        },
        children: [
          new TextRun({
            text: paragraphText,
            font: 'Nirmala UI',
            size: 24,
            color: '0F172A',
          }),
        ],
      }),
  );

  return new Document({
    creator: 'PatterSync Desktop',
    title: resolvedTitle,
    description: 'Live Malayalam transcript document generated by PatterSync',
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertMillimetersToTwip(210),
              height: convertMillimetersToTwip(297),
            },
            margin: {
              top: convertMillimetersToTwip(22),
              right: convertMillimetersToTwip(22),
              bottom: convertMillimetersToTwip(22),
              left: convertMillimetersToTwip(22),
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'PatterSync · Page ',
                    font: 'Calibri',
                    size: 18,
                    color: '64748B',
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: 'Calibri',
                    size: 18,
                    color: '64748B',
                  }),
                  new TextRun({
                    text: ' of ',
                    font: 'Calibri',
                    size: 18,
                    color: '64748B',
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: 'Calibri',
                    size: 18,
                    color: '64748B',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: resolvedTitle,
                font: 'Nirmala UI',
                size: 36,
                bold: true,
                color: '0B1220',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 280 },
            border: {
              bottom: {
                style: BorderStyle.SINGLE,
                size: 6,
                space: 8,
                color: 'CBD5E1',
              },
            },
            children: [
              new TextRun({
                text: `${timestampLabel}  ·  PatterSync Live Document`,
                font: 'Calibri',
                size: 20,
                color: '475569',
              }),
            ],
          }),
          ...contentParagraphs,
        ],
      },
    ],
  });
}

export async function exportWordDocx(input: DocumentExportInput): Promise<DocumentExportResult> {
  const cleanText = input.text.trim();
  if (!cleanText) {
    return { ok: false };
  }

  const baseName = normalizeFileBaseName(input.title, cleanText);
  const doc = buildDocxDocument({ ...input, text: cleanText });
  const base64 = await Packer.toBase64String(doc);
  const ipcResult = await exportDocxDocument({
    base64,
    suggestedName: baseName,
  });

  if (ipcResult) {
    return ipcResult;
  }

  const blob = await Packer.toBlob(doc);
  triggerBrowserBlobDownload(blob, `${baseName}.docx`);
  return { ok: true, filePath: `${baseName}.docx` };
}

export async function exportDocumentPdf(input: DocumentExportInput): Promise<DocumentExportResult> {
  const cleanText = input.text.trim();
  if (!cleanText) {
    return { ok: false };
  }

  const createdAt = input.createdAt ?? Date.now();
  const resolvedTitle = input.title.trim() || buildTranscriptTitle(cleanText, createdAt);
  const baseName = normalizeFileBaseName(resolvedTitle, cleanText);

  const ipcResult = await exportPdfDocument({
    title: resolvedTitle,
    text: cleanText,
    createdAt,
    suggestedName: baseName,
  });

  if (ipcResult) {
    return ipcResult;
  }

  const popup = window.open('', '_blank', 'width=920,height=740');
  if (!popup) {
    return { ok: false };
  }

  const paragraphsHtml = cleanText
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');

  const resolvedLogoUrl = new URL(logoFull, window.location.href).href;

  popup.document.write(`<!doctype html>
<html lang="ml">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(resolvedTitle)}</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;600;700&display=swap" />
    <style>
      @page { size: A4; margin: 22mm 20mm; }
      body { font-family: 'Noto Sans Malayalam', 'Nirmala UI', sans-serif; color: #0b1220; margin: 0; padding: 24px; }
      header { border-bottom: 1px solid #cbd5e1; padding-bottom: 12px; margin-bottom: 20px; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
      h1 { font-size: 20px; margin: 0 0 6px; }
      .meta { font-size: 12px; color: #475569; }
      .brand { height: 26px; width: auto; object-fit: contain; flex-shrink: 0; }
      p { font-size: 14px; line-height: 1.8; margin: 0 0 12px; white-space: pre-wrap; }
    </style>
  </head>
  <body>
    <header>
      <div>
        <h1>${escapeHtml(resolvedTitle)}</h1>
        <div class="meta">${escapeHtml(formatTranscriptTimestamp(createdAt))} · PatterSync Document</div>
      </div>
      <img class="brand" src="${escapeHtml(resolvedLogoUrl)}" alt="PatterSync" />
    </header>
    <main>${paragraphsHtml || `<p>${escapeHtml(cleanText)}</p>`}</main>
  </body>
</html>`);
  popup.document.close();
  popup.focus();
  window.setTimeout(() => popup.print(), 250);

  return { ok: true, filePath: `${baseName}.pdf` };
}
