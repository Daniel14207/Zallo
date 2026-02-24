import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PredictionResult } from "../engine/probabilisticEngine";
import { ChevronDown, ChevronUp } from "lucide-react";

export default function ResultEngine({
  predictions,
  onBack,
}: {
  predictions: PredictionResult[];
  onBack: () => void;
}) {
  const [activeTab, setActiveTab] = useState<"CIBLE" | "MULTIPLES" | "ODDS_10">(
    "CIBLE",
  );

  // Generate 10 multiples of 3 matches each
  const multiples = useMemo(() => {
    if (predictions.length < 3) return [];
    const m = [];
    for (let i = 0; i < 10; i++) {
      // Pick 3 random distinct matches
      const shuffled = [...predictions].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, 3);
      const totalOdd = selected.reduce((acc, p) => acc * p.odds, 1);

      let riskLevel = "Medium";
      if (totalOdd > 15) riskLevel = "High";
      if (totalOdd < 5) riskLevel = "Low";

      m.push({
        id: i + 1,
        matches: selected,
        totalOdd: parseFloat(totalOdd.toFixed(2)),
        riskLevel,
      });
    }
    return m;
  }, [predictions]);

  // Odds above 10 filter (individual bets)
  const oddsAbove10 = useMemo(() => {
    const bets: any[] = [];

    predictions.forEach((p) => {
      p.highOddsBets.forEach((bet) => {
        bets.push({
          id: `${p.match.teamA}-${p.match.teamB}-${bet.betType}`,
          match: p.match,
          betType: bet.betType,
          odd: bet.odd,
          riskLevel: bet.riskLevel,
          color:
            bet.riskLevel === "Green"
              ? "text-emerald-500"
              : bet.riskLevel === "Orange"
                ? "text-orange-500"
                : "text-red-500",
        });
      });
    });

    // Sort by odds descending
    return bets.sort((a, b) => b.odd - a.odd);
  }, [predictions]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      <header className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50 backdrop-blur-md sticky top-0 z-20">
        <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
          VITAL RESULTS
        </h1>
        <button
          onClick={onBack}
          className="text-sm text-zinc-400 hover:text-white"
        >
          New Analysis
        </button>
      </header>

      <div className="flex p-2 gap-2 bg-zinc-900 border-b border-zinc-800 overflow-x-auto no-scrollbar">
        {(["CIBLE", "MULTIPLES", "ODDS_10"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${
              activeTab === tab
                ? "bg-blue-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
            }`}
          >
            {tab === "CIBLE" && "MATCH CIBLE"}
            {tab === "MULTIPLES" && "10 MULTIPLES"}
            {tab === "ODDS_10" && "ODDS > 10"}
          </button>
        ))}
      </div>

      <div className="flex-1 p-4 overflow-y-auto pb-24">
        <AnimatePresence mode="wait">
          {activeTab === "CIBLE" && (
            <motion.div
              key="cible"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col gap-4"
            >
              {predictions.map((p, idx) => (
                <MatchCard key={idx} prediction={p} />
              ))}
            </motion.div>
          )}

          {activeTab === "MULTIPLES" && (
            <motion.div
              key="multiples"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col gap-4"
            >
              {multiples.length === 0 ? (
                <p className="text-zinc-500 text-center py-8">
                  Need at least 3 matches for multiples.
                </p>
              ) : (
                multiples.map((m) => (
                  <div
                    key={m.id}
                    className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4"
                  >
                    <div className="flex justify-between items-center mb-4 border-b border-zinc-800 pb-2">
                      <h3 className="font-bold text-blue-400">
                        Multiple #{m.id}
                      </h3>
                      <div className="text-right">
                        <p className="text-xs text-zinc-500">Total Odd</p>
                        <p className="font-mono text-xl font-bold text-emerald-400">
                          {m.totalOdd}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {m.matches.map((match, i) => (
                        <div
                          key={i}
                          className="flex justify-between items-center text-sm bg-zinc-950 p-2 rounded-lg"
                        >
                          <span className="truncate flex-1">
                            {match.match.teamA} vs {match.match.teamB}
                          </span>
                          <span className="font-bold text-blue-400 w-8 text-center">
                            {match.result1X2}
                          </span>
                          <span className="font-mono text-zinc-400 w-12 text-right">
                            {match.odds}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex justify-between items-center text-xs">
                      <span className="text-zinc-500">Risk Level</span>
                      <span
                        className={`font-bold px-2 py-1 rounded ${
                          m.riskLevel === "Low"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : m.riskLevel === "Medium"
                              ? "bg-orange-500/20 text-orange-400"
                              : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {m.riskLevel}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {activeTab === "ODDS_10" && (
            <motion.div
              key="odds10"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col gap-4"
            >
              {oddsAbove10.length === 0 ? (
                <p className="text-zinc-500 text-center py-8">
                  No combinations found between 10 and 100 odds.
                </p>
              ) : (
                oddsAbove10.map((bet) => (
                  <div
                    key={bet.id}
                    className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between"
                  >
                    <div className="flex-1">
                      <div className="text-sm mb-1 last:mb-0">
                        <span className="text-zinc-300">
                          {bet.match.teamA} vs {bet.match.teamB}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-blue-400 mt-1">
                        {bet.betType}
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p
                        className={`font-mono text-2xl font-black ${bet.color}`}
                      >
                        {bet.odd}
                      </p>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-1 flex items-center justify-end gap-1">
                        <span className={`w-2 h-2 rounded-full ${
                          bet.riskLevel === 'Green' ? 'bg-emerald-500' :
                          bet.riskLevel === 'Orange' ? 'bg-orange-500' :
                          'bg-red-500'
                        }`} />
                        {bet.riskLevel === 'Green' ? 'Possible' : bet.riskLevel === 'Orange' ? 'Medium' : 'High'} Risk
                      </p>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function MatchCard({
  prediction: p,
}: {
  prediction: PredictionResult;
  key?: string | number;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
      <div
        className="p-4 cursor-pointer hover:bg-zinc-800/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-bold px-2 py-1 rounded ${
                p.riskLevel === "Low"
                  ? "bg-emerald-500/20 text-emerald-400"
                  : p.riskLevel === "Medium"
                    ? "bg-orange-500/20 text-orange-400"
                    : "bg-red-500/20 text-red-400"
              }`}
            >
              {p.riskLevel} Risk
            </span>
            <span className="text-xs text-zinc-500 font-mono">
              {p.confidence}% Conf
            </span>
          </div>
          {expanded ? (
            <ChevronUp size={18} className="text-zinc-500" />
          ) : (
            <ChevronDown size={18} className="text-zinc-500" />
          )}
        </div>

        <div className="flex justify-between items-center text-lg font-bold mb-4">
          <span className="truncate flex-1 text-right">{p.match.teamA}</span>
          <span className="px-4 text-zinc-500 text-sm font-normal">vs</span>
          <span className="truncate flex-1 text-left">{p.match.teamB}</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="bg-zinc-950 rounded-xl p-2 text-center">
            <p className="text-[10px] text-zinc-500 uppercase">Result</p>
            <p className="font-black text-xl text-blue-400">{p.result1X2}</p>
          </div>
          <div className="bg-zinc-950 rounded-xl p-2 text-center">
            <p className="text-[10px] text-zinc-500 uppercase">Score FT</p>
            <p className="font-black text-xl text-emerald-400">
              {p.exactScoreFT}
            </p>
          </div>
          <div className="bg-zinc-950 rounded-xl p-2 text-center">
            <p className="text-[10px] text-zinc-500 uppercase">Odd</p>
            <p className="font-mono text-lg text-white">{p.odds}</p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-zinc-800 bg-zinc-950/50"
          >
            <div className="p-4 grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <DetailRow label="HT Result" value={p.details.ht1X2} />
              <DetailRow label="HT Score" value={p.details.htScore} />
              <DetailRow
                label="Over 1.5"
                value={p.details.overUnder15 ? "YES" : "NO"}
                highlight={p.details.overUnder15}
              />
              <DetailRow
                label="Over 2.5"
                value={p.details.overUnder25 ? "YES" : "NO"}
                highlight={p.details.overUnder25}
              />
              <DetailRow
                label="BTTS"
                value={p.details.btts ? "YES" : "NO"}
                highlight={p.details.btts}
              />
              <DetailRow
                label="Clean Sheet"
                value={p.details.cleanSheet ? "YES" : "NO"}
                highlight={p.details.cleanSheet}
              />
              <DetailRow label="Double Chance" value={p.details.doubleChance} />
              <DetailRow label="Multi Goals" value={p.details.multiGoals} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between items-center border-b border-zinc-800/50 pb-1">
      <span className="text-zinc-500 text-xs">{label}</span>
      <span
        className={`font-bold font-mono ${highlight === true ? "text-emerald-400" : highlight === false ? "text-red-400" : "text-zinc-300"}`}
      >
        {value}
      </span>
    </div>
  );
}
