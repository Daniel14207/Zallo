export type AppState =
  | "SPLASH"
  | "HOME"
  | "ACCESS_CONTROL"
  | "HISTORICAL_SYSTEM"
  | "HISTORICAL_DETAIL"
  | "ANALYSIS_PHASE"
  | "ANALYZING"
  | "RESULTS";

export interface MatchResult {
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  htScoreA?: number;
  htScoreB?: number;
}

export interface HistoricalDataset {
  id: string;
  date: string;
  rawText: string;
  matches: MatchResult[];
  analysesCount: number;
}
