import { useState } from "react";
import { motion } from "motion/react";
import { Target, ArrowRight } from "lucide-react";
import { HistoricalDataset } from "../store/types";
import { parseTargetMatches, TargetMatch } from "../engine/parser";

export default function AnalysisPhase({
  dataset,
  onAnalyze,
}: {
  dataset: HistoricalDataset;
  onAnalyze: (targets: TargetMatch[]) => void;
}) {
  const [rawText, setRawText] = useState("");

  const handleAnalyze = () => {
    if (!rawText.trim()) return;
    const targets = parseTargetMatches(rawText);
    if (targets.length === 0) {
      alert("No valid matches parsed. Ensure format is 'Team A vs Team B'");
      return;
    }
    onAnalyze(targets);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6">
      <header className="mb-8 pt-4">
        <h1 className="text-3xl font-bold text-white flex items-center gap-2">
          <Target className="text-blue-500" /> Analysis Phase
        </h1>
        <p className="text-zinc-400 text-sm mt-1">
          Using Dataset {dataset.id.slice(-4)}
        </p>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-blue-400">
            Target Matches (Match Cible)
          </h2>
          <span className="text-xs bg-zinc-800 px-2 py-1 rounded text-zinc-400">
            Google Lens Paste
          </span>
        </div>

        <textarea
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          className="w-full h-64 bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm font-mono text-zinc-300 focus:outline-none focus:border-blue-500 resize-none"
          placeholder="Paste target matches here...&#10;Example:&#10;Real Madrid vs Barcelona&#10;Juventus - AC Milan"
        />

        <button
          onClick={handleAnalyze}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 mt-2"
        >
          👉 ANALYSE
        </button>
      </motion.div>
    </div>
  );
}
