import { useState } from "react";
import { motion } from "motion/react";
import {
  Database,
  Plus,
  ChevronRight,
  Activity,
  AlertTriangle,
} from "lucide-react";
import { HistoricalDataset } from "../store/types";
import { parseHistoricalData } from "../engine/parser";

export default function HistoricalSystem({
  datasets,
  onSave,
  onSelect,
}: {
  datasets: HistoricalDataset[];
  onSave: (dataset: HistoricalDataset) => void;
  onSelect: (dataset: HistoricalDataset) => void;
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [rawText, setRawText] = useState("");

  const handleSave = () => {
    if (!rawText.trim()) return;

    const matches = parseHistoricalData(rawText);
    if (matches.length === 0) {
      alert("No valid matches parsed. Please check the format.");
      return;
    }

    const newDataset: HistoricalDataset = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      rawText,
      matches,
      analysesCount: 0,
    };

    onSave(newDataset);
    setIsAdding(false);
    setRawText("");
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6 pb-24">
      <header className="mb-8 pt-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            Signal Lens
          </h1>
          <p className="text-zinc-400 text-sm">Historical Data System</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/20"
        >
          {isAdding ? <Activity size={20} /> : <Plus size={20} />}
        </button>
      </header>

      {isAdding ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-4"
        >
          <div className="flex items-center gap-2 text-blue-400 mb-2">
            <Database size={18} />
            <h2 className="font-semibold">Paste Google Lens Data</h2>
          </div>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            className="w-full h-64 bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm font-mono text-zinc-300 focus:outline-none focus:border-blue-500 resize-none"
            placeholder="Paste raw text here...&#10;Example:&#10;Arsenal 2-0 Chelsea&#10;Man City 100 Liverpool"
          />
          <button
            onClick={handleSave}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            Save Dataset
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {datasets.length === 0 ? (
            <div className="col-span-full text-center py-12 text-zinc-500">
              <Database size={48} className="mx-auto mb-4 opacity-20" />
              <p>No historical data found.</p>
              <p className="text-sm">Click the + button to add data.</p>
            </div>
          ) : (
            datasets.map((ds) => {
              const totalGoals = ds.matches.reduce(
                (sum, m) => sum + m.scoreA + m.scoreB,
                0,
              );
              const avgGoals =
                ds.matches.length > 0
                  ? (totalGoals / ds.matches.length).toFixed(2)
                  : "0";

              let homeWins = 0,
                draws = 0,
                awayWins = 0;
              ds.matches.forEach((m) => {
                if (m.scoreA > m.scoreB) homeWins++;
                else if (m.scoreA < m.scoreB) awayWins++;
                else draws++;
              });

              const total = ds.matches.length;
              const p1 = total ? Math.round((homeWins / total) * 100) : 0;
              const pX = total ? Math.round((draws / total) * 100) : 0;
              const p2 = total ? Math.round((awayWins / total) * 100) : 0;

              const isExhausted = ds.analysesCount >= 2;

              return (
                <motion.div
                  key={ds.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => !isExhausted && onSelect(ds)}
                  className={`relative overflow-hidden rounded-2xl p-5 border ${isExhausted ? "bg-zinc-900/50 border-zinc-800 cursor-not-allowed" : "bg-zinc-900 border-zinc-700 cursor-pointer hover:border-blue-500/50"}`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-white flex items-center gap-2">
                        Dataset {ds.id.slice(-4)}
                        {isExhausted && (
                          <AlertTriangle size={16} className="text-red-500" />
                        )}
                      </h3>
                      <p className="text-xs text-zinc-500">
                        {new Date(ds.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div
                      className={`px-2 py-1 rounded text-xs font-bold ${
                        isExhausted
                          ? "bg-red-500/20 text-red-400"
                          : "bg-blue-500/20 text-blue-400"
                      }`}
                    >
                      {ds.analysesCount}/2 Used
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-zinc-950 rounded-lg p-3">
                      <p className="text-xs text-zinc-500 mb-1">Matches</p>
                      <p className="font-mono text-lg">{ds.matches.length}</p>
                    </div>
                    <div className="bg-zinc-950 rounded-lg p-3">
                      <p className="text-xs text-zinc-500 mb-1">Avg Goals</p>
                      <p className="font-mono text-lg">{avgGoals}</p>
                    </div>
                  </div>

                  <div className="bg-zinc-950 rounded-lg p-3">
                    <p className="text-xs text-zinc-500 mb-2">
                      1X2 Distribution
                    </p>
                    <div className="flex h-2 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${p1}%` }}
                        className="bg-blue-500"
                      />
                      <div
                        style={{ width: `${pX}%` }}
                        className="bg-zinc-500"
                      />
                      <div
                        style={{ width: `${p2}%` }}
                        className="bg-emerald-500"
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-zinc-400 mt-1 font-mono">
                      <span>1: {p1}%</span>
                      <span>X: {pX}%</span>
                      <span>2: {p2}%</span>
                    </div>
                  </div>

                  {!isExhausted && (
                    <div className="absolute bottom-4 right-4 text-zinc-600">
                      <ChevronRight size={20} />
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
