export type TranscriptOutputEncoding = 'unicode' | 'karthika';

export type MlttKarthikaConverter = (unicodeText: string) => string;

export interface MlttSegment {
  kind: 'karthika' | 'latin';
  text: string;
}

export interface MlttClipboardPayload {
  text: string;
  html: string;
  rtf: string;
}

export const MLTT_KARTHIKA_FONT_FAMILY = 'ML-TTKarthika';
export const MLTT_AD_GLYPH_VIEWBOX = '0 -652 1160 1000';
export const MLTT_AD_GLYPH_PATH =
  'M1156 -81 Q1156 -37 1122 -11 Q1088 15 1020 15 Q981 15 945 11 Q909 7 864 -6 L852 -63 Q909 -47 923 -44 Q962 -35 994 -35 Q1047 -35 1066 -42 Q1093 -52 1093 -82 Q1093 -108 1064 -111 Q1035 -114 995 -114 Q928 -114 897 -134.5 Q866 -155 866 -203 Q866 -237 890 -260 Q914 -283 955 -283 L1031 -284 Q1054 -284 1068 -291 Q1090 -302 1090 -326 Q1090 -354 1061 -370 Q1032 -386 950 -386 Q868 -386 821.5 -348.5 Q775 -311 775 -250 L775 0 L712 0 L712 -279 Q712 -325 681.5 -356.5 Q651 -388 609 -388 Q552 -388 521 -358 Q490 -328 490 -279 L490 0 L427 0 L427 -279 Q427 -327 390.5 -358.5 Q354 -390 292 -390 Q230 -390 187 -349 Q154 -318 141 -276 Q135 -257 130 -229 Q129 -220 126 -205 Q133 -229 160.5 -244.5 Q188 -260 226 -260 Q280 -260 313 -217 Q343 -178 343 -124 Q343 -66 305.5 -29.5 Q268 7 213 7 Q148 7 109.5 -41.5 Q71 -90 71 -175 Q71 -293 134 -368 Q197 -443 295 -443 Q353 -443 397.5 -423 Q442 -403 463 -369 Q482 -401 506 -416 Q544 -441 606 -441 Q664 -441 703 -414 Q729 -396 752 -359 Q787 -402 836 -421.5 Q885 -441 959 -441 Q1044 -441 1095 -413 Q1153 -381 1153 -319 Q1153 -286 1132 -263 Q1111 -240 1075 -240 L1001 -239 Q966 -239 953 -235 Q928 -227 928 -201 Q928 -174 954 -167 Q968 -163 1008 -163 Q1020 -163 1048 -161 Q1076 -159 1079 -159 Q1110 -159 1133 -139.5 Q1156 -120 1156 -81 Z M282 -124 Q282 -159 263 -184 Q244 -209 213 -209 Q181 -209 159.5 -186.5 Q138 -164 138 -129 Q138 -97 156 -71.5 Q174 -46 207 -46 Q244 -46 265 -73 Q282 -95 282 -124 Z';

const VIRAMA = '\u0D4D';
const ZWJ = '\u200D';
const ZWNJ = '\u200C';
const MEDIAL_SET = new Set(['\u0D2F', '\u0D35', '\u0D30']);

const VOWEL_MAP: Record<string, string> = {
  '\u0D05': 'A',
  '\u0D06': 'B',
  '\u0D07': 'C',
  '\u0D08': 'Cu',
  '\u0D09': 'D',
  '\u0D0A': 'Du',
  '\u0D0B': 'E',
  '\u0D0E': 'F',
  '\u0D0F': 'G',
  '\u0D10': 'sF',
  '\u0D12': 'H',
  '\u0D13': 'Hm',
  '\u0D14': 'Hu',
};

const CHILLU_CHAR_MAP: Record<string, string> = {
  '\u0D7A': '\u00AC',
  '\u0D7B': '\u00B3',
  '\u0D7C': '\u00C0',
  '\u0D7D': '\u00C2',
  '\u0D7E': '\u00C4',
  '\u0D7F': 'Iv',
};

const CHILLU_FROM_CONSONANT: Record<string, string> = {
  '\u0D23': '\u0D7A',
  '\u0D28': '\u0D7B',
  '\u0D29': '\u0D7B',
  '\u0D30': '\u0D7C',
  '\u0D31': '\u0D7C',
  '\u0D32': '\u0D7D',
  '\u0D33': '\u0D7E',
};

const CONSONANT_MAP: Record<string, string> = {
  '\u0D15': 'I',
  '\u0D16': 'J',
  '\u0D17': 'K',
  '\u0D18': 'L',
  '\u0D19': 'M',
  '\u0D1A': 'N',
  '\u0D1B': 'O',
  '\u0D1C': 'P',
  '\u0D1D': 'Q',
  '\u0D1E': 'R',
  '\u0D1F': 'S',
  '\u0D20': 'T',
  '\u0D21': 'U',
  '\u0D22': 'V',
  '\u0D23': 'W',
  '\u0D24': 'X',
  '\u0D25': 'Y',
  '\u0D26': 'Z',
  '\u0D27': '[',
  '\u0D28': '\\',
  '\u0D29': '\\',
  '\u0D2A': ']',
  '\u0D2B': '^',
  '\u0D2C': '_',
  '\u0D2D': '`',
  '\u0D2E': 'a',
  '\u0D2F': 'b',
  '\u0D30': 'c',
  '\u0D31': 'd',
  '\u0D32': 'e',
  '\u0D33': 'f',
  '\u0D34': 'g',
  '\u0D35': 'h',
  '\u0D36': 'i',
  '\u0D37': 'j',
  '\u0D38': 'k',
  '\u0D39': 'l',
};

const CONJUNCTS = new Map<string, string>([
  ['\u0D38\u0D4D\u0D31\u0D4D\u0D31', '\u00CC'],
  ['\u0D38\u0D4D\u0D1F\u0D4D\u0D1F', '\u00CC'],
  ['\u0D2F\u0D4D\u0D15\u0D4D\u0D15', '\u00ED'],
  ['\u0D15\u0D4D\u0D15', '\u00A1'],
  ['\u0D15\u0D4D\u0D32', '\u00A2'],
  ['\u0D15\u0D4D\u0D37', '\u00A3'],
  ['\u0D15\u0D4D\u0D24', '\u00E0'],
  ['\u0D15\u0D4D\u0D1F', '\u00CE'],
  ['\u0D17\u0D4D\u0D17', '\u00A4'],
  ['\u0D17\u0D4D\u0D32', '\u00A5'],
  ['\u0D17\u0D4D\u0D2E', '\u00DC'],
  ['\u0D17\u0D4D\u0D28', '\u00E1'],
  ['\u0D19\u0D4D\u0D15', '\u00A6'],
  ['\u0D19\u0D4D\u0D19', '\u00A7'],
  ['\u0D1A\u0D4D\u0D1A', '\u00A8'],
  ['\u0D1A\u0D4D\u0D1B', '\u00D1'],
  ['\u0D1C\u0D4D\u0D1C', '\u00D6'],
  ['\u0D1C\u0D4D\u0D1E', '\u00DA'],
  ['\u0D1E\u0D4D\u0D1A', '\u00A9'],
  ['\u0D1E\u0D4D\u0D1E', '\u00AA'],
  ['\u0D1F\u0D4D\u0D1F', '\u00AB'],
  ['\u0D21\u0D4D\u0D21', '\u00CD'],
  ['\u0D23\u0D4D\u0D1F', '\u00AD'],
  ['\u0D7A\u0D4D\u0D1F', '\u00AD'],
  ['\u0D23\u0D4D\u0D23', '\u00AE'],
  ['\u0D7A\u0D4D\u0D23', '\u00AE'],
  ['\u0D23\u0D4D\u0D21', '\u00DE'],
  ['\u0D7A\u0D4D\u0D21', '\u00DE'],
  ['\u0D23\u0D4D\u0D2E', '\u00D7'],
  ['\u0D7A\u0D4D\u0D2E', '\u00D7'],
  ['\u0D24\u0D4D\u0D24', '\u00AF'],
  ['\u0D24\u0D4D\u0D25', '\u00B0'],
  ['\u0D24\u0D4D\u0D38', '\u00D5'],
  ['\u0D24\u0D4D\u0D2D', '\u00DB'],
  ['\u0D24\u0D4D\u0D2E', '\u00DF'],
  ['\u0D26\u0D4D\u0D26', '\u00B1'],
  ['\u0D26\u0D4D\u0D27', '\u00B2'],
  ['\u0D28\u0D4D\u0D24', '\u00B4'],
  ['\u0D7B\u0D4D\u0D24', '\u00B4'],
  ['\u0D28\u0D4D\u0D25', '\u00D9'],
  ['\u0D7B\u0D4D\u0D25', '\u00D9'],
  ['\u0D28\u0D4D\u0D26', '\u00B5'],
  ['\u0D7B\u0D4D\u0D26', '\u00B5'],
  ['\u0D28\u0D4D\u0D27', '\u00D4'],
  ['\u0D7B\u0D4D\u0D27', '\u00D4'],
  ['\u0D28\u0D4D\u0D28', '\u00B6'],
  ['\u0D7B\u0D4D\u0D28', '\u00B6'],
  ['\u0D28\u0D4D\u0D2E', '\u00B7'],
  ['\u0D7B\u0D4D\u0D2E', '\u00B7'],
  ['\u0D28\u0D4D\u0D31', '\u00E2'],
  ['\u0D7B\u0D4D\u0D31', '\u00E2'],
  ['\u0D2A\u0D4D\u0D2A', '\u00B8'],
  ['\u0D2A\u0D4D\u0D32', '\u00B9'],
  ['\u0D2C\u0D4D\u0D2C', '\u00BA'],
  ['\u0D2C\u0D4D\u0D32', '\u00BB'],
  ['\u0D2C\u0D4D\u0D26', '\u00D0'],
  ['\u0D2C\u0D4D\u0D27', '\u00CF'],
  ['\u0D2E\u0D4D\u0D2A', '\u00BC'],
  ['\u0D2E\u0D4D\u0D2E', '\u00BD'],
  ['\u0D2E\u0D4D\u0D32', '\u00BE'],
  ['\u0D2F\u0D4D\u0D2F', '\u00BF'],
  ['\u0D31\u0D4D\u0D31', '\u00C1'],
  ['\u0D32\u0D4D\u0D32', '\u00C3'],
  ['\u0D7D\u0D4D\u0D32', '\u00C3'],
  ['\u0D32\u0D4D\u0D2A', '\u00E5'],
  ['\u0D7D\u0D4D\u0D2A', '\u00E5'],
  ['\u0D33\u0D4D\u0D33', '\u00C5'],
  ['\u0D7E\u0D4D\u0D33', '\u00C5'],
  ['\u0D35\u0D4D\u0D35', '\u00C6'],
  ['\u0D36\u0D4D\u0D32', '\u00C7'],
  ['\u0D36\u0D4D\u0D36', '\u00C8'],
  ['\u0D36\u0D4D\u0D1A', '\u00DD'],
  ['\u0D37\u0D4D\u0D1F', '\u00E3'],
  ['\u0D38\u0D4D\u0D32', '\u00C9'],
  ['\u0D38\u0D4D\u0D38', '\u00CA'],
  ['\u0D38\u0D4D\u0D25', '\u00D8'],
  ['\u0D39\u0D4D\u0D32', '\u00CB'],
  ['\u0D39\u0D4D\u0D2E', '\u00D2'],
  ['\u0D39\u0D4D\u0D28', '\u00D3'],
]);

const MALAYALAM_DIGITS = /[\u0D66-\u0D6F]/g;
const MATRA_CHARS = '\u0D3E\u0D3F\u0D40\u0D41\u0D42\u0D43\u0D46\u0D47\u0D48\u0D4A\u0D4B\u0D4C\u0D57';
const LATIN_RUN_REGEX = /([A-Za-z]+(?:[ \t]+[A-Za-z0-9-]+)*)/g;

function preNormalizeMalayalam(input: string): string {
  return input
    .normalize('NFC')
    .replace(MALAYALAM_DIGITS, (digit) => String(digit.charCodeAt(0) - 0x0d66))
    .replace(/\u0D4E([\u0D15-\u0D39])/g, '\u0D30\u0D4D$1')
    .replace(/\u0D0E\u0D57/g, '\u0D10')
    .replace(/\u0D07\u0D57/g, '\u0D08')
    .replace(/\u0D09\u0D57/g, '\u0D0A')
    .replace(/\u0D12\u0D57/g, '\u0D14')
    .replace(/\u0D12\u0D3E/g, '\u0D13')
    .replace(/\u0D46\u0D3E/g, '\u0D4A')
    .replace(/\u0D47\u0D3E/g, '\u0D4B')
    .replace(/\u0D46\u0D57/g, '\u0D4C')
    .replace(/([\u0D28\u0D7B])\u0D4D\u200D\u0D31/g, '\u0D28\u0D4D\u0D31')
    .replace(
      /([\u0D23\u0D28\u0D29\u0D30\u0D31\u0D32\u0D33])\u0D4D\u200D(?=[^\u0D4D]|$)/g,
      (match, base: string) => CHILLU_FROM_CONSONANT[base] ?? match,
    );
}

function isClusterLead(ch: string): boolean {
  return Boolean(CONSONANT_MAP[ch] || (ch >= '\u0D7A' && ch <= '\u0D7E'));
}

function matchConjunct(
  chain: readonly string[],
  startIndex: number,
): { glyph: string; length: number } | null {
  if (startIndex + 2 < chain.length) {
    const triKey =
      chain[startIndex] + VIRAMA + chain[startIndex + 1] + VIRAMA + chain[startIndex + 2];
    const triGlyph = CONJUNCTS.get(triKey);
    if (triGlyph) return { glyph: triGlyph, length: 3 };
  }
  if (startIndex + 1 < chain.length) {
    const biKey = chain[startIndex] + VIRAMA + chain[startIndex + 1];
    const biGlyph = CONJUNCTS.get(biKey);
    if (biGlyph) return { glyph: biGlyph, length: 2 };
  }
  return null;
}

function resolveDanglingMatra(ch: string): string | null {
  switch (ch) {
    case '\u0D3E':
      return '#m';
    case '\u0D3F':
      return '#n';
    case '\u0D40':
      return '#o';
    case '\u0D41':
      return '#p';
    case '\u0D42':
      return '#q';
    case '\u0D43':
      return '#r';
    case '\u0D46':
      return 's#';
    case '\u0D47':
      return 't#';
    case '\u0D48':
      return 'ss#';
    case '\u0D4A':
      return 's#m';
    case '\u0D4B':
      return 't#m';
    case '\u0D4C':
      return 's#u';
    case '\u0D4D':
      return 'v';
    default:
      return null;
  }
}

export function convertUnicodeToIsfocKarthika(unicodeText: string): string {
  if (!unicodeText.trim()) return '';

  const input = preNormalizeMalayalam(unicodeText);
  let out = '';
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (ch === '-') {
      out += '\u00FE';
      i += 1;
      continue;
    }
    if (ch === '\u201C') {
      out += '""';
      i += 1;
      continue;
    }
    if (ch === '\u201D') {
      out += "''";
      i += 1;
      continue;
    }
    if (ch === '\u2018') {
      out += '"';
      i += 1;
      continue;
    }
    if (ch === '\u2019') {
      out += "'";
      i += 1;
      continue;
    }

    const vowel = VOWEL_MAP[ch];
    if (vowel) {
      out += vowel;
      i += 1;
      continue;
    }

    if (ch === '\u0D02') {
      out += 'w';
      i += 1;
      continue;
    }
    if (ch === '\u0D03') {
      out += 'x';
      i += 1;
      continue;
    }
    if (ch === '\u0D57') {
      out += 'u';
      i += 1;
      continue;
    }

    const directChillu = CHILLU_CHAR_MAP[ch];
    if (directChillu && input[i + 1] !== VIRAMA) {
      out += directChillu;
      i += 1;
      continue;
    }

    if (isClusterLead(ch)) {
      const chain: string[] = [ch];
      let j = i + 1;

      while (j + 1 < input.length && input[j] === VIRAMA && CONSONANT_MAP[input[j + 1]]) {
        chain.push(input[j + 1]);
        j += 2;
      }

      let hasTrailingVirama = false;
      if (j < input.length && input[j] === VIRAMA && !CONSONANT_MAP[input[j + 1]]) {
        hasTrailingVirama = true;
        j += 1;
      }
      if (j < input.length && (input[j] === ZWJ || input[j] === ZWNJ)) {
        j += 1;
      }

      let matra = '';
      if (!hasTrailingVirama && j < input.length && MATRA_CHARS.includes(input[j])) {
        matra = input[j];
        j += 1;
      }

      let idx = 0;
      let prefixViramas = '';

      while (idx < chain.length - 1) {
        const match = matchConjunct(chain, idx);
        const step = match ? match.length : 1;
        const rest = chain.slice(idx + step);
        const restIsMedialsOnly =
          rest.length > 0 && rest.every((member) => MEDIAL_SET.has(member));

        if (restIsMedialsOnly || idx + step >= chain.length) {
          break;
        }

        const unitGlyph =
          match?.glyph ?? CHILLU_CHAR_MAP[chain[idx]] ?? CONSONANT_MAP[chain[idx]];
        prefixViramas += `${unitGlyph}v`;
        idx += step;
      }

      const finalMatch = matchConjunct(chain, idx);
      const baseGlyph =
        finalMatch?.glyph ?? CHILLU_CHAR_MAP[chain[idx]] ?? CONSONANT_MAP[chain[idx]];
      const medialStart = idx + (finalMatch ? finalMatch.length : 1);

      let preMedial = '';
      let postMedial = '';
      for (let m = medialStart; m < chain.length; m += 1) {
        const mc = chain[m];
        if (mc === '\u0D30') preMedial += '{';
        else if (mc === '\u0D35') postMedial += 'z';
        else if (mc === '\u0D2F') postMedial += 'y';
      }

      let preVowel = '';
      let postVowel = '';
      if (hasTrailingVirama) {
        postVowel = 'v';
      } else {
        switch (matra) {
          case '\u0D3E':
            postVowel = 'm';
            break;
          case '\u0D3F':
            postVowel = 'n';
            break;
          case '\u0D40':
            postVowel = 'o';
            break;
          case '\u0D41':
            postVowel = 'p';
            break;
          case '\u0D42':
            postVowel = 'q';
            break;
          case '\u0D43':
            postVowel = 'r';
            break;
          case '\u0D46':
            preVowel = 's';
            break;
          case '\u0D47':
            preVowel = 't';
            break;
          case '\u0D48':
            preVowel = 'ss';
            break;
          case '\u0D4A':
            preVowel = 's';
            postVowel = 'm';
            break;
          case '\u0D4B':
            preVowel = 't';
            postVowel = 'm';
            break;
          case '\u0D4C':
            preVowel = 's';
            postVowel = 'u';
            break;
          case '\u0D57':
            postVowel = 'u';
            break;
        }
      }

      if (postMedial.endsWith('y') && (postVowel === 'p' || postVowel === 'q')) {
        postMedial = postMedial.slice(0, -1);
        postVowel = postVowel === 'p' ? '|' : '}';
      }

      out += `${prefixViramas}${preVowel}${preMedial}${baseGlyph}${postMedial}${postVowel}`;
      i = j;
      continue;
    }

    const dangling = resolveDanglingMatra(ch);
    out += dangling ?? ch;
    i += 1;
  }

  return out;
}

let registeredMlttConverter: MlttKarthikaConverter | null = convertUnicodeToIsfocKarthika;

export function registerMlttKarthikaConverter(
  converter: MlttKarthikaConverter | null,
): void {
  registeredMlttConverter = converter;
}

export function hasMlttKarthikaConverter(): boolean {
  return registeredMlttConverter !== null;
}

export function convertUnicodeToMlttKarthika(
  unicodeText: string,
  customConverter?: MlttKarthikaConverter,
): string {
  if (!unicodeText.trim()) return '';
  const converter = customConverter ?? registeredMlttConverter;
  return converter ? converter(unicodeText) : unicodeText;
}

export function formatTranscriptOutput(
  unicodeText: string,
  encoding: TranscriptOutputEncoding,
  customConverter?: MlttKarthikaConverter,
): string {
  if (encoding === 'karthika') {
    return convertUnicodeToMlttKarthika(unicodeText, customConverter);
  }
  return unicodeText;
}

export function splitMlttKarthikaSegments(
  unicodeText: string,
  customConverter?: MlttKarthikaConverter,
): MlttSegment[] {
  if (!unicodeText) return [];

  const converter = customConverter ?? registeredMlttConverter ?? convertUnicodeToIsfocKarthika;
  const parts = unicodeText.split(LATIN_RUN_REGEX);
  const segments: MlttSegment[] = [];

  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (!part) continue;
    if (i % 2 === 1) {
      segments.push({ kind: 'latin', text: part });
    } else {
      segments.push({ kind: 'karthika', text: converter(part) });
    }
  }

  return segments;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function encodeRtfText(value: string): string {
  let encoded = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code === 13) {
      continue;
    }
    if (code === 10) {
      encoded += '\\line ';
      continue;
    }
    if (value[i] === '\\' || value[i] === '{' || value[i] === '}') {
      encoded += `\\${value[i]}`;
      continue;
    }
    if (code >= 0x20 && code <= 0x7e) {
      encoded += value[i];
      continue;
    }
    if (code >= 0x80 && code <= 0xff) {
      encoded += `\\'${code.toString(16).padStart(2, '0')}`;
      continue;
    }
    encoded += `\\u${code}?`;
  }
  return encoded;
}

export function buildMlttKarthikaClipboardHtml(
  unicodeText: string,
  customConverter?: MlttKarthikaConverter,
): string {
  const segments = splitMlttKarthikaSegments(unicodeText, customConverter);
  const spans = segments
    .map((segment) => {
      const escaped = escapeHtml(segment.text).replace(/\r?\n/g, '<br />');
      const font =
        segment.kind === 'karthika'
          ? `'${MLTT_KARTHIKA_FONT_FAMILY}', monospace`
          : "'Calibri', 'Inter', sans-serif";
      const size = segment.kind === 'karthika' ? '14pt' : '11pt';
      return `<span style="font-family:${font};font-size:${size};">${escaped}</span>`;
    })
    .join('');

  return `<div style="white-space:pre-wrap;">${spans}</div>`;
}

export function buildMlttKarthikaClipboardRtf(
  unicodeText: string,
  customConverter?: MlttKarthikaConverter,
): string {
  const segments = splitMlttKarthikaSegments(unicodeText, customConverter);
  const body = segments
    .map((segment) => {
      const fontIndex = segment.kind === 'karthika' ? '\\f0\\fs28' : '\\f1\\fs22';
      return `{${fontIndex} ${encodeRtfText(segment.text)}}`;
    })
    .join('');

  return `{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0\\fnil\\fcharset0 ${MLTT_KARTHIKA_FONT_FAMILY};}{\\f1\\fswiss\\fcharset0 Calibri;}}${body}}`;
}

export function buildMlttKarthikaClipboardPayload(
  unicodeText: string,
  customConverter?: MlttKarthikaConverter,
): MlttClipboardPayload {
  return {
    text: convertUnicodeToMlttKarthika(unicodeText, customConverter),
    html: buildMlttKarthikaClipboardHtml(unicodeText, customConverter),
    rtf: buildMlttKarthikaClipboardRtf(unicodeText, customConverter),
  };
}
