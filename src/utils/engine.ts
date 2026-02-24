import {
  ParsedMatch,
  TargetMatch,
  PredictionResult,
  MultipleBet,
  HighOddBet,
} from "../types";

export function analyzeMatches(
  historical: ParsedMatch[],
  targets: TargetMatch[],
): PredictionResult[] {
  const totalMatches = historical.length || 1;
  const homeWins = historical.filter((m) => m.scoreA > m.scoreB).length;
  const draws = historical.filter((m) => m.scoreA === m.scoreB).length;
  const awayWins = historical.filter((m) => m.scoreA < m.scoreB).length;

  const globalHomeProb = homeWins / totalMatches || 0.4;
  const globalDrawProb = draws / totalMatches || 0.3;
  const globalAwayProb = awayWins / totalMatches || 0.3;

  const avgGoalsA =
    historical.reduce((sum, m) => sum + m.scoreA, 0) / totalMatches || 1.5;
  const avgGoalsB =
    historical.reduce((sum, m) => sum + m.scoreB, 0) / totalMatches || 1.2;

  return targets.map((target) => {
    const seed =
      ((target.teamA.length * 7 + target.teamB.length * 13) % 100) / 100;

    let p1 = globalHomeProb + (seed - 0.5) * 0.2;
    let pX = globalDrawProb + (0.5 - seed) * 0.1;
    let p2 = globalAwayProb - (seed - 0.5) * 0.1;

    const sumP = p1 + pX + p2;
    p1 /= sumP;
    pX /= sumP;
    p2 /= sumP;

    let ft1X2: "1" | "X" | "2" = "1";
    if (pX > p1 && pX > p2) ft1X2 = "X";
    if (p2 > p1 && p2 > pX) ft1X2 = "2";

    const maxP = Math.max(p1, pX, p2);
    const confidence = Math.round(maxP * 100);

    let riskLevel: "Low" | "Medium" | "High" = "High";
    if (confidence > 65) riskLevel = "Low";
    else if (confidence > 45) riskLevel = "Medium";

    const expA = Math.max(0, Math.round(avgGoalsA + (seed - 0.5) * 2));
    const expB = Math.max(0, Math.round(avgGoalsB - (seed - 0.5) * 2));
    const exactScore = `${expA}-${expB}`;

    const htExpA = Math.floor(expA / 2);
    const htExpB = Math.floor(expB / 2);
    const htScore = `${htExpA}-${htExpB}`;
    let ht1X2: "1" | "X" | "2" = "X";
    if (htExpA > htExpB) ht1X2 = "1";
    if (htExpB > htExpA) ht1X2 = "2";

    const totalGoals = expA + expB;
    const overUnder = {
      "0.5": {
        over: totalGoals > 0.5 ? 80 : 20,
        under: totalGoals > 0.5 ? 20 : 80,
      },
      "1.5": {
        over: totalGoals > 1.5 ? 70 : 30,
        under: totalGoals > 1.5 ? 30 : 70,
      },
      "2.5": {
        over: totalGoals > 2.5 ? 60 : 40,
        under: totalGoals > 2.5 ? 40 : 60,
      },
      "3.5": {
        over: totalGoals > 3.5 ? 40 : 60,
        under: totalGoals > 3.5 ? 60 : 40,
      },
    };

    const bttsYes = expA > 0 && expB > 0 ? 75 : 25;
    const btts = { yes: bttsYes, no: 100 - bttsYes };

    const cleanSheet = {
      teamA: expB === 0 ? 60 : 10,
      teamB: expA === 0 ? 60 : 10,
    };

    const doubleChance = {
      "1X": Math.round((p1 + pX) * 100),
      X2: Math.round((pX + p2) * 100),
      "12": Math.round((p1 + p2) * 100),
    };

    const multiGoals = {
      "1-2": totalGoals >= 1 && totalGoals <= 2 ? 60 : 20,
      "2-3": totalGoals >= 2 && totalGoals <= 3 ? 60 : 20,
      "3-4": totalGoals >= 3 && totalGoals <= 4 ? 60 : 20,
      "4+": totalGoals >= 4 ? 60 : 10,
    };

    const margin = 1.05;
    const odds = {
      "1": Number((1 / (p1 * margin)).toFixed(2)),
      X: Number((1 / (pX * margin)).toFixed(2)),
      "2": Number((1 / (p2 * margin)).toFixed(2)),
    };

    return {
      match: target,
      confidence,
      riskLevel,
      ft1X2,
      ft1X2Prob: {
        "1": Math.round(p1 * 100),
        X: Math.round(pX * 100),
        "2": Math.round(p2 * 100),
      },
      exactScore,
      ht1X2,
      htScore,
      overUnder,
      btts,
      cleanSheet,
      doubleChance,
      multiGoals,
      odds,
    };
  });
}

export function generateMultiples(
  predictions: PredictionResult[],
): MultipleBet[] {
  const multiples: MultipleBet[] = [];
  if (predictions.length < 3) return multiples;

  for (let i = 0; i < 10; i++) {
    const shuffled = [...predictions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 3);

    let totalOdd = 1;
    const matches = selected.map((p) => {
      const betTypes = ["1", "X", "2"];
      const betType = betTypes[Math.floor(Math.random() * betTypes.length)] as
        | "1"
        | "X"
        | "2";
      const odd = p.odds[betType];
      totalOdd *= odd;
      return { match: p.match, betType, odd };
    });

    totalOdd = Number(totalOdd.toFixed(2));
    let riskLevel: "Low" | "Medium" | "High" = "High";
    if (totalOdd < 5) riskLevel = "Low";
    else if (totalOdd < 15) riskLevel = "Medium";

    multiples.push({
      id: `mult-${i}`,
      matches,
      totalOdd,
      riskLevel,
    });
  }

  return multiples;
}

export function generateHighOdds(
  predictions: PredictionResult[],
): HighOddBet[] {
  const highOdds: HighOddBet[] = [];
  if (predictions.length < 2) return highOdds;

  for (let i = 0; i < 30; i++) {
    const numMatches = Math.floor(Math.random() * 3) + 2;
    const shuffled = [...predictions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, numMatches);

    let totalOdd = 1;
    const matches = selected.map((p) => {
      const betTypes = ["1", "X", "2"];
      const betType = betTypes[Math.floor(Math.random() * betTypes.length)] as
        | "1"
        | "X"
        | "2";
      const odd = p.odds[betType];
      totalOdd *= odd;
      return { match: p.match, betType, odd };
    });

    totalOdd = Number(totalOdd.toFixed(2));

    if (totalOdd >= 10 && totalOdd <= 100) {
      let riskLevelColor: "Green" | "Orange" | "Red" = "Red";
      if (totalOdd < 20) riskLevelColor = "Green";
      else if (totalOdd < 50) riskLevelColor = "Orange";

      highOdds.push({
        id: `high-${i}`,
        matches,
        totalOdd,
        riskLevelColor,
      });
    }
  }

  // Return unique ones up to a limit
  const unique = Array.from(
    new Map(highOdds.map((item) => [item.totalOdd, item])).values(),
  );
  return unique.slice(0, 15);
}
