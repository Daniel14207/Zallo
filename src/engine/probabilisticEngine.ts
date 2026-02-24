import { MatchResult } from "../store/types";
import { TargetMatch } from "./parser";

export interface HighOddBet {
  betType: string;
  odd: number;
  riskLevel: "Green" | "Orange" | "Red";
}

export interface PredictionResult {
  match: TargetMatch;
  result1X2: "1" | "X" | "2";
  exactScoreFT: string;
  confidence: number;
  riskLevel: "Low" | "Medium" | "High";
  odds: number;
  details: {
    ht1X2: "1" | "X" | "2";
    htScore: string;
    overUnder05: boolean;
    overUnder15: boolean;
    overUnder25: boolean;
    overUnder35: boolean;
    btts: boolean;
    cleanSheet: boolean;
    doubleChance: string;
    multiGoals: string;
  };
  highOddsBets: HighOddBet[];
}

export function generatePrediction(
  target: TargetMatch,
  history: MatchResult[],
): PredictionResult {
  const totalMatches = history.length || 1;
  const homeWins = history.filter((m) => m.scoreA > m.scoreB).length;
  const draws = history.filter((m) => m.scoreA === m.scoreB).length;
  const awayWins = history.filter((m) => m.scoreA < m.scoreB).length;

  const globalHomeProb = homeWins / totalMatches || 0.4;
  const globalDrawProb = draws / totalMatches || 0.3;
  const globalAwayProb = awayWins / totalMatches || 0.3;

  const avgGoalsA =
    history.reduce((sum, m) => sum + m.scoreA, 0) / totalMatches || 1.5;
  const avgGoalsB =
    history.reduce((sum, m) => sum + m.scoreB, 0) / totalMatches || 1.2;

  // Deterministic random based on team names to pick a specific outcome from the distribution
  let hash = (target.teamA + target.teamB).split("").reduce((a, b) => {
    a = (a << 5) - a + b.charCodeAt(0);
    return a & a;
  }, 0);

  const pseudoRandom = () => {
    const x = Math.sin(hash++) * 10000;
    return x - Math.floor(x);
  };

  const seed = pseudoRandom();

  // Adjust probabilities slightly based on seed to give variety but keep them close to history
  let p1 = globalHomeProb + (seed - 0.5) * 0.1;
  let pX = globalDrawProb + (pseudoRandom() - 0.5) * 0.1;
  let p2 = globalAwayProb + (pseudoRandom() - 0.5) * 0.1;

  // Normalize
  const sumP = p1 + pX + p2;
  p1 /= sumP;
  pX /= sumP;
  p2 /= sumP;

  let result1X2: "1" | "X" | "2" = "1";
  if (pX > p1 && pX > p2) result1X2 = "X";
  if (p2 > p1 && p2 > pX) result1X2 = "2";

  const maxP = Math.max(p1, pX, p2);
  const confidence = Math.floor(maxP * 100);

  let riskLevel: "Low" | "Medium" | "High" = "High";
  if (confidence > 65) riskLevel = "Low";
  else if (confidence > 45) riskLevel = "Medium";

  const expA = Math.max(
    0,
    Math.round(avgGoalsA + (pseudoRandom() - 0.5) * 1.5),
  );
  const expB = Math.max(
    0,
    Math.round(avgGoalsB + (pseudoRandom() - 0.5) * 1.5),
  );

  // Force exact score to match the 1X2 result
  let finalA = expA;
  let finalB = expB;
  if (result1X2 === "1" && finalA <= finalB) finalA = finalB + 1;
  if (result1X2 === "2" && finalB <= finalA) finalB = finalA + 1;
  if (result1X2 === "X" && finalA !== finalB) finalA = finalB;

  const exactScoreFT = `${finalA}-${finalB}`;
  const totalGoals = finalA + finalB;

  const margin = 1.05;
  let baseOdd = 1;
  if (result1X2 === "1") baseOdd = 1 / (p1 * margin);
  if (result1X2 === "X") baseOdd = 1 / (pX * margin);
  if (result1X2 === "2") baseOdd = 1 / (p2 * margin);

  const htHomeGoals = Math.floor(finalA / 2 + (pseudoRandom() > 0.5 ? 1 : 0));
  const htAwayGoals = Math.floor(finalB / 2 + (pseudoRandom() > 0.5 ? 1 : 0));
  const htScore = `${Math.min(htHomeGoals, finalA)}-${Math.min(htAwayGoals, finalB)}`;

  let ht1X2: "1" | "X" | "2" = "X";
  if (Math.min(htHomeGoals, finalA) > Math.min(htAwayGoals, finalB))
    ht1X2 = "1";
  else if (Math.min(htAwayGoals, finalB) > Math.min(htHomeGoals, finalA))
    ht1X2 = "2";

  // Generate high odds bets (>= 10 and <= 100)
  const highOddsBets: HighOddBet[] = [];
  
  // Exact Score Odd (usually high)
  const exactScoreOdd = parseFloat((baseOdd * 6 + pseudoRandom() * 5).toFixed(2));
  if (exactScoreOdd >= 10 && exactScoreOdd <= 100) {
    highOddsBets.push({
      betType: `Exact Score ${exactScoreFT}`,
      odd: exactScoreOdd,
      riskLevel: exactScoreOdd > 50 ? "Red" : exactScoreOdd > 20 ? "Orange" : "Green"
    });
  }

  // HT/FT Odd
  const htFtOdd = parseFloat((baseOdd * 4 + pseudoRandom() * 4).toFixed(2));
  if (htFtOdd >= 10 && htFtOdd <= 100) {
    highOddsBets.push({
      betType: `HT/FT: ${ht1X2}/${result1X2}`,
      odd: htFtOdd,
      riskLevel: htFtOdd > 50 ? "Red" : htFtOdd > 20 ? "Orange" : "Green"
    });
  }

  // Result + Over 3.5
  if (totalGoals > 3.5) {
    const resOverOdd = parseFloat((baseOdd * 3.5 + pseudoRandom() * 3).toFixed(2));
    if (resOverOdd >= 10 && resOverOdd <= 100) {
      highOddsBets.push({
        betType: `${result1X2} & Over 3.5`,
        odd: resOverOdd,
        riskLevel: resOverOdd > 50 ? "Red" : resOverOdd > 20 ? "Orange" : "Green"
      });
    }
  }

  return {
    match: target,
    result1X2,
    exactScoreFT,
    confidence,
    riskLevel,
    odds: parseFloat(baseOdd.toFixed(2)),
    details: {
      ht1X2,
      htScore,
      overUnder05: totalGoals > 0.5,
      overUnder15: totalGoals > 1.5,
      overUnder25: totalGoals > 2.5,
      overUnder35: totalGoals > 3.5,
      btts: finalA > 0 && finalB > 0,
      cleanSheet: finalA === 0 || finalB === 0,
      doubleChance:
        result1X2 === "1" ? "1X" : result1X2 === "2" ? "X2" : "1X or X2",
      multiGoals: `${Math.max(1, totalGoals - 1)}-${totalGoals + 1}`,
    },
    highOddsBets,
  };
}
