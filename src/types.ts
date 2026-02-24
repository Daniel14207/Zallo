export interface HistoricalDataset {
  id: string;
  rawText: string;
  matches: ParsedMatch[];
  createdAt: number;
  analysesCount: number;
}

export interface ParsedMatch {
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  htScoreA?: number;
  htScoreB?: number;
}

export interface TargetMatch {
  teamA: string;
  teamB: string;
}

export interface PredictionResult {
  match: TargetMatch;
  confidence: number;
  riskLevel: "Low" | "Medium" | "High";
  ft1X2: "1" | "X" | "2";
  ft1X2Prob: { "1": number; X: number; "2": number };
  exactScore: string;
  ht1X2: "1" | "X" | "2";
  htScore: string;
  overUnder: {
    "0.5": { over: number; under: number };
    "1.5": { over: number; under: number };
    "2.5": { over: number; under: number };
    "3.5": { over: number; under: number };
  };
  btts: { yes: number; no: number };
  cleanSheet: { teamA: number; teamB: number };
  doubleChance: { "1X": number; X2: number; "12": number };
  multiGoals: { "1-2": number; "2-3": number; "3-4": number; "4+": number };
  odds: {
    "1": number;
    X: number;
    "2": number;
  };
}

export interface MultipleBet {
  id: string;
  matches: {
    match: TargetMatch;
    betType: string;
    odd: number;
  }[];
  totalOdd: number;
  riskLevel: "Low" | "Medium" | "High";
}

export interface HighOddBet {
  id: string;
  matches: {
    match: TargetMatch;
    betType: string;
    odd: number;
  }[];
  totalOdd: number;
  riskLevelColor: "Green" | "Orange" | "Red";
}
