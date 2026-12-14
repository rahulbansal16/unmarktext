export type CharacterFinding = {
  codePoint: string;
  count: number;
  label: string;
};

export type CleanOptions = {
  normalizeSpaces?: boolean;
  normalizeUnicode?: boolean;
  removeInvisible?: boolean;
};

const characterLabels = new Map<number, string>([
  [0x00ad, "Soft hyphen"],
  [0x034f, "Combining grapheme joiner"],
  [0x061c, "Arabic letter mark"],
  [0x180e, "Mongolian vowel separator"],
  [0x200b, "Zero-width space"],
  [0x200c, "Zero-width non-joiner"],
  [0x200d, "Zero-width joiner"],
  [0x200e, "Left-to-right mark"],
  [0x200f, "Right-to-left mark"],
  [0x202a, "Left-to-right embedding"],
  [0x202b, "Right-to-left embedding"],
  [0x202c, "Pop directional formatting"],
  [0x202d, "Left-to-right override"],
  [0x202e, "Right-to-left override"],
  [0x2060, "Word joiner"],
  [0x2061, "Function application"],
  [0x2062, "Invisible times"],
  [0x2063, "Invisible separator"],
  [0x2064, "Invisible plus"],
  [0x2066, "Left-to-right isolate"],
  [0x2067, "Right-to-left isolate"],
  [0x2068, "First strong isolate"],
  [0x2069, "Pop directional isolate"],
  [0xfeff, "Byte order mark"]
]);

const removableCodePoints = new Set(characterLabels.keys());
export const invisibleCodePoints: ReadonlySet<number> = removableCodePoints;
export const invisibleLabel = (codePoint: number) => characterLabels.get(codePoint) ?? "Invisible formatting character";
export const unusualSpacePattern = /[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/gu;

const formatCodePoint = (value: number) => `U+${value.toString(16).toUpperCase().padStart(4, "0")}`;

export function analyzeText(text: string): CharacterFinding[] {
  const counts = new Map<number, number>();

  for (const character of text) {
    const codePoint = character.codePointAt(0);
    if (codePoint !== undefined && removableCodePoints.has(codePoint)) {
      counts.set(codePoint, (counts.get(codePoint) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([codePoint, count]) => ({
      codePoint: formatCodePoint(codePoint),
      count,
      label: characterLabels.get(codePoint) ?? "Invisible formatting character"
    }))
    .sort((a, b) => a.codePoint.localeCompare(b.codePoint));
}

export function cleanText(text: string, options: CleanOptions = {}) {
  const {
    normalizeSpaces = true,
    normalizeUnicode = true,
    removeInvisible = true
  } = options;

  let cleaned = text;
  const findings = analyzeText(text);

  if (removeInvisible) {
    cleaned = [...cleaned]
      .filter((character) => {
        const codePoint = character.codePointAt(0);
        return codePoint === undefined || !removableCodePoints.has(codePoint);
      })
      .join("");
  }

  if (normalizeSpaces) {
    cleaned = cleaned.replace(unusualSpacePattern, " ");
  }

  if (normalizeUnicode) {
    cleaned = cleaned.normalize("NFC");
  }

  return {
    cleaned,
    findings,
    removedCount: findings.reduce((total, finding) => total + finding.count, 0)
  };
}
