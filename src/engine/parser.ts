import { MatchResult } from "../store/types";

export interface TargetMatch {
  teamA: string;
  teamB: string;
}

const NOISE_WORDS = [
  "4g",
  "kb/s",
  "service client",
  "menu",
  "attention",
  "wifi",
  "lte",
  "volte",
  "mb/s",
];

function isNoise(line: string): boolean {
  const lower = line.toLowerCase();
  return NOISE_WORDS.some((word) => lower.includes(word)) || line.length < 3;
}

export function parseHistoricalData(text: string): MatchResult[] {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !isNoise(l));
  const matches: MatchResult[] = [];

  for (const line of lines) {
    // Replace common OCR mistakes for scores
    let processedLine = line
      .replace(/(\d)\.(\d)/g, "$1-$2") // 2.0 -> 2-0
      .replace(/\b100\b/g, "1-0")
      .replace(/\b00\b/g, "0-0")
      .replace(/\b11\b/g, "1-1")
      .replace(/\b22\b/g, "2-2")
      .replace(/\bOD\b/gi, "0-0")
      .replace(/\bO-O\b/gi, "0-0");

    // Match pattern: (Words) (Digit)-(Digit) (Words)
    const match = processedLine.match(
      /^([a-zA-Z\s\.\-\']+?)\s*(\d)\s*-\s*(\d)\s*([a-zA-Z\s\.\-\']+)$/,
    );
    if (match) {
      matches.push({
        teamA: match[1].trim(),
        scoreA: parseInt(match[2], 10),
        scoreB: parseInt(match[3], 10),
        teamB: match[4].trim(),
      });
    } else {
      // Fallback: try to find any two digits in the middle
      const fallbackMatch = processedLine.match(
        /^([a-zA-Z\s\.\-\']+?)\s+(\d)\s+(\d)\s+([a-zA-Z\s\.\-\']+)$/,
      );
      if (fallbackMatch) {
        matches.push({
          teamA: fallbackMatch[1].trim(),
          scoreA: parseInt(fallbackMatch[2], 10),
          scoreB: parseInt(fallbackMatch[3], 10),
          teamB: fallbackMatch[4].trim(),
        });
      } else {
        // Fallback 2: Team A vs Team B 2-0
        const endScoreMatch = processedLine.match(
          /^([a-zA-Z\s\.\-\']+?)\s*(?:vs|-|v)\s*([a-zA-Z\s\.\-\']+?)\s+(\d)\s*-\s*(\d)$/i,
        );
        if (endScoreMatch) {
          matches.push({
            teamA: endScoreMatch[1].trim(),
            teamB: endScoreMatch[2].trim(),
            scoreA: parseInt(endScoreMatch[3], 10),
            scoreB: parseInt(endScoreMatch[4], 10),
          });
        }
      }
    }
  }

  return matches;
}

export function parseTargetMatches(text: string): TargetMatch[] {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !isNoise(l));
  const matches: TargetMatch[] = [];
  const unmatchedTeams: string[] = [];

  for (const line of lines) {
    // Remove odds if present at the end (e.g., Team A vs Team B 1.50 3.20 4.50)
    const cleanedLine = line.replace(/(\d+\.\d+\s*)+$/, "").trim();

    let parts = cleanedLine.split(/\s+vs\s+|\s+-\s+|\s+v\s+/i);
    if (parts.length >= 2) {
      matches.push({
        teamA: parts[0].trim(),
        teamB: parts[1].trim(),
      });
    } else {
      // If no explicit separator, try to split by multiple spaces
      parts = cleanedLine.split(/\s{2,}/);
      if (parts.length >= 2) {
        matches.push({
          teamA: parts[0].trim(),
          teamB: parts[1].trim(),
        });
      } else {
        // It's a single team name on a line
        // We will pair them up sequentially
        // Ignore lines that look like pure numbers or odds
        if (!/^[\d\.\s]+$/.test(cleanedLine)) {
          unmatchedTeams.push(cleanedLine);
        }
      }
    }
  }

  // Pair up any unmatched teams
  for (let i = 0; i < unmatchedTeams.length - 1; i += 2) {
    matches.push({
      teamA: unmatchedTeams[i],
      teamB: unmatchedTeams[i + 1],
    });
  }

  return matches;
}
