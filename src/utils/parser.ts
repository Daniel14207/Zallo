import { ParsedMatch, TargetMatch } from "../types";

export function parseHistoricalMatches(rawText: string): ParsedMatch[] {
  const lines = rawText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const matches: ParsedMatch[] = [];

  for (const line of lines) {
    // Match scores like 2-0, 2.0, 100 (1-0), 11 (1-1), 0.0 (0-0)
    const scoreMatch = line.match(/(?:(\d+)\s*[-.:]\s*(\d+)|\b(\d)(\d)\b)$/);
    if (scoreMatch) {
      let scoreA = 0;
      let scoreB = 0;
      if (scoreMatch[1] && scoreMatch[2]) {
        scoreA = parseInt(scoreMatch[1], 10);
        scoreB = parseInt(scoreMatch[2], 10);
      } else if (scoreMatch[3] && scoreMatch[4]) {
        scoreA = parseInt(scoreMatch[3], 10);
        scoreB = parseInt(scoreMatch[4], 10);
      }

      const teamsPart = line.substring(0, scoreMatch.index).trim();
      const teams = teamsPart.split(/\s+vs\s+|\s+-\s+/i);
      if (teams.length >= 2) {
        matches.push({
          teamA: teams[0].trim(),
          teamB: teams[1].trim(),
          scoreA,
          scoreB,
        });
      } else {
        const words = teamsPart.split(/\s+/);
        if (words.length >= 2) {
          const teamB = words.pop()!;
          const teamA = words.join(" ");
          matches.push({ teamA, teamB, scoreA, scoreB });
        }
      }
    }
  }
  return matches;
}

export function parseTargetMatches(rawText: string): TargetMatch[] {
  const lines = rawText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const matches: TargetMatch[] = [];

  for (const line of lines) {
    const teams = line.split(/\s+vs\s+|\s+-\s+/i);
    if (teams.length >= 2) {
      matches.push({
        teamA: teams[0].trim(),
        teamB: teams[1].trim(),
      });
    } else {
      const words = line.split(/\s+/);
      if (words.length >= 2) {
        const teamB = words.pop()!;
        const teamA = words.join(" ");
        matches.push({ teamA, teamB });
      }
    }
  }
  return matches;
}
