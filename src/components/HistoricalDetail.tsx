import { motion } from "motion/react";
import { HistoricalDataset } from "../store/types";
import { ArrowRight, ChevronLeft } from "lucide-react";

export default function HistoricalDetail({
  dataset,
  onBack,
  onProceed,
}: {
  dataset: HistoricalDataset;
  onBack: () => void;
  onProceed: () => void;
}) {
  const totalMatches = dataset.matches.length || 1;
  const homeWins = dataset.matches.filter((m) => m.scoreA > m.scoreB).length;
  const draws = dataset.matches.filter((m) => m.scoreA === m.scoreB).length;
  const awayWins = dataset.matches.filter((m) => m.scoreA < m.scoreB).length;

  const avgGoalsA = (
    dataset.matches.reduce((sum, m) => sum + m.scoreA, 0) / totalMatches
  ).toFixed(2);
  const avgGoalsB = (
    dataset.matches.reduce((sum, m) => sum + m.scoreB, 0) / totalMatches
  ).toFixed(2);

  const p1 = Math.round((homeWins / totalMatches) * 100);
  const pX = Math.round((draws / totalMatches) * 100);
  const p2 = Math.round((awayWins / totalMatches) * 100);

  const over05 = Math.round(
    (dataset.matches.filter((m) => m.scoreA + m.scoreB > 0.5).length /
      totalMatches) *
      100
  );
  const over15 = Math.round(
    (dataset.matches.filter((m) => m.scoreA + m.scoreB > 1.5).length /
      totalMatches) *
      100
  );
  const over25 = Math.round(
    (dataset.matches.filter((m) => m.scoreA + m.scoreB > 2.5).length /
      totalMatches) *
      100
  );
  const over35 = Math.round(
    (dataset.matches.filter((m) => m.scoreA + m.scoreB > 3.5).length /
      totalMatches) *
      100
  );

  const btts = Math.round(
    (dataset.matches.filter((m) => m.scoreA > 0 && m.scoreB > 0).length /
      totalMatches) *
      100
  );

  const cleanSheet = Math.round(
    (dataset.matches.filter((m) => m.scoreA === 0 || m.scoreB === 0).length /
      totalMatches) *
      100
  );

  // Calculate most frequent exact score
  const scoreCounts: Record<string, number> = {};
  dataset.matches.forEach((m) => {
    const score = `${m.scoreA}-${m.scoreB}`;
    scoreCounts[score] = (scoreCounts[score] || 0) + 1;
  });
  const mostFrequentScore = Object.entries(scoreCounts).sort(
    (a, b) => b[1] - a[1]
  )[0]?.[0] || "N/A";

  // HT 1X2 distribution (approximate if not provided, assuming 0-0 for missing HT)
  const htHomeWins = dataset.matches.filter(
    (m) => (m.htScoreA || 0) > (m.htScoreB || 0)
  ).length;
  const htDraws = dataset.matches.filter(
    (m) => (m.htScoreA || 0) === (m.htScoreB || 0)
  ).length;
  const htAwayWins = dataset.matches.filter(
    (m) => (m.htScoreA || 0) < (m.htScoreB || 0)
  ).length;

  const htP1 = Math.round((htHomeWins / totalMatches) * 100);
  const htPX = Math.round((htDraws / totalMatches) * 100);
  const htP2 = Math.round((htAwayWins / totalMatches) * 100);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      <header className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50 backdrop-blur-md sticky top-0 z-20">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
        >
          <ChevronLeft size={20} /> Back
        </button>
        <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
          HISTORICAL DETAIL
        </h1>
        <div className="w-16" /> {/* Spacer */}
      </header>

      <div className="flex-1 p-6 overflow-y-auto pb-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto flex flex-col gap-8"
        >
          {/* Global Statistics */}
          <section>
            <h2 className="text-2xl font-bold mb-4 text-blue-400">
              GLOBAL STATISTICS
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Avg Goals (Home)" value={avgGoalsA} />
              <StatCard label="Avg Goals (Away)" value={avgGoalsB} />
              <StatCard label="Most Freq Score" value={mostFrequentScore} />
              <StatCard label="Matches Parsed" value={dataset.matches.length.toString()} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                <h3 className="text-sm text-zinc-400 mb-3 uppercase tracking-wider">
                  FT 1X2 Distribution
                </h3>
                <div className="flex h-3 rounded-full overflow-hidden mb-2">
                  <div style={{ width: `${p1}%` }} className="bg-blue-500" />
                  <div style={{ width: `${pX}%` }} className="bg-zinc-500" />
                  <div style={{ width: `${p2}%` }} className="bg-emerald-500" />
                </div>
                <div className="flex justify-between text-xs font-mono text-zinc-300">
                  <span>1: {p1}%</span>
                  <span>X: {pX}%</span>
                  <span>2: {p2}%</span>
                </div>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                <h3 className="text-sm text-zinc-400 mb-3 uppercase tracking-wider">
                  HT 1X2 Distribution
                </h3>
                <div className="flex h-3 rounded-full overflow-hidden mb-2">
                  <div style={{ width: `${htP1}%` }} className="bg-blue-500" />
                  <div style={{ width: `${htPX}%` }} className="bg-zinc-500" />
                  <div style={{ width: `${htP2}%` }} className="bg-emerald-500" />
                </div>
                <div className="flex justify-between text-xs font-mono text-zinc-300">
                  <span>1: {htP1}%</span>
                  <span>X: {htPX}%</span>
                  <span>2: {htP2}%</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mt-4">
              <StatCard label="Over 0.5" value={`${over05}%`} />
              <StatCard label="Over 1.5" value={`${over15}%`} />
              <StatCard label="Over 2.5" value={`${over25}%`} />
              <StatCard label="Over 3.5" value={`${over35}%`} />
              <StatCard label="BTTS" value={`${btts}%`} />
              <StatCard label="Clean Sheet" value={`${cleanSheet}%`} />
            </div>
          </section>

          {/* Matches List */}
          <section>
            <h2 className="text-2xl font-bold mb-4 text-emerald-400">
              EXTRACTED MATCHES
            </h2>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
              <div className="max-h-96 overflow-y-auto">
                {dataset.matches.map((m, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 border-b border-zinc-800/50 last:border-0 hover:bg-zinc-800/30 transition-colors"
                  >
                    <div className="flex-1 text-right text-sm font-medium pr-4">
                      {m.teamA}
                    </div>
                    <div className="flex flex-col items-center justify-center px-4">
                      <span className="font-black text-lg text-white">
                        {m.scoreA} - {m.scoreB}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        HT: {m.htScoreA || 0}-{m.htScoreB || 0}
                      </span>
                    </div>
                    <div className="flex-1 text-left text-sm font-medium pl-4">
                      {m.teamB}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </motion.div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-zinc-950 via-zinc-950 to-transparent z-30">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onProceed}
          className="w-full max-w-4xl mx-auto bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-black text-lg py-4 rounded-2xl shadow-[0_0_30px_rgba(59,130,246,0.3)] flex items-center justify-center gap-3 transition-all"
        >
          👉 PRÊT POUR ANALYSE
        </motion.button>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
      <span className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
        {label}
      </span>
      <span className="text-xl font-black text-white">{value}</span>
    </div>
  );
}
