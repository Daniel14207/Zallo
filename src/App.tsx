import { useState, useEffect } from "react";
import SplashScreen from "./components/SplashScreen";
import HomeScreen from "./components/HomeScreen";
import AccessControl from "./components/AccessControl";
import HistoricalSystem from "./components/HistoricalSystem";
import HistoricalDetail from "./components/HistoricalDetail";
import AnalysisPhase from "./components/AnalysisPhase";
import ResultEngine from "./components/ResultEngine";
import { AppState, HistoricalDataset } from "./store/types";
import { TargetMatch } from "./engine/parser";
import {
  generatePrediction,
  PredictionResult,
} from "./engine/probabilisticEngine";
import { motion } from "motion/react";

export default function App() {
  const [appState, setAppState] = useState<AppState>("SPLASH");
  const [datasets, setDatasets] = useState<HistoricalDataset[]>([]);
  const [selectedDataset, setSelectedDataset] =
    useState<HistoricalDataset | null>(null);
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [targetMatches, setTargetMatches] = useState<TargetMatch[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("vital_datasets");
    if (stored) {
      try {
        setDatasets(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse datasets", e);
      }
    }
  }, []);

  const saveDatasets = (newDatasets: HistoricalDataset[]) => {
    setDatasets(newDatasets);
    localStorage.setItem("vital_datasets", JSON.stringify(newDatasets));
  };

  const handleSaveDataset = (ds: HistoricalDataset) => {
    saveDatasets([ds, ...datasets]);
    setSelectedDataset(ds);
    setAppState("HISTORICAL_DETAIL");
  };

  const handleSelectDataset = (ds: HistoricalDataset) => {
    setSelectedDataset(ds);
    setAppState("HISTORICAL_DETAIL");
  };

  const handleAnalyze = (targets: TargetMatch[]) => {
    setTargetMatches(targets);
    setAppState("ANALYZING");

    setTimeout(() => {
      if (!selectedDataset) return;

      const results = targets.map((t) =>
        generatePrediction(t, selectedDataset.matches),
      );
      setPredictions(results);

      const updatedDatasets = datasets.map((d) =>
        d.id === selectedDataset.id
          ? { ...d, analysesCount: d.analysesCount + 1 }
          : d,
      );
      saveDatasets(updatedDatasets);

      setAppState("RESULTS");
    }, 10000);
  };

  return (
    <div className="font-sans antialiased text-zinc-100 selection:bg-blue-500/30">
      {appState === "SPLASH" && (
        <SplashScreen onComplete={() => setAppState("HOME")} />
      )}

      {appState === "HOME" && (
        <HomeScreen
          onNavigate={(target) => {
            if (target === "ACCESS_CONTROL") setAppState("ACCESS_CONTROL");
            if (target === "CALCUL_SIMPLE")
              alert("Calcul Simple module not implemented in this version.");
          }}
        />
      )}

      {appState === "ACCESS_CONTROL" && (
        <AccessControl
          onSuccess={() => setAppState("HISTORICAL_SYSTEM")}
          onCancel={() => setAppState("HOME")}
        />
      )}

      {appState === "HISTORICAL_SYSTEM" && (
        <HistoricalSystem
          datasets={datasets}
          onSave={handleSaveDataset}
          onSelect={handleSelectDataset}
        />
      )}

      {appState === "HISTORICAL_DETAIL" && selectedDataset && (
        <HistoricalDetail
          dataset={selectedDataset}
          onBack={() => setAppState("HISTORICAL_SYSTEM")}
          onProceed={() => setAppState("ANALYSIS_PHASE")}
        />
      )}

      {appState === "ANALYSIS_PHASE" && selectedDataset && (
        <AnalysisPhase dataset={selectedDataset} onAnalyze={handleAnalyze} />
      )}

      {appState === "ANALYZING" && (
        <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full mb-8"
          />
          <motion.h2 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-2xl font-bold text-white tracking-widest text-center"
          >
            AI is preparing probabilistic analysis...
          </motion.h2>
          <p className="text-zinc-500 mt-4 text-sm">Please wait, analyzing {targetMatches.length} matches.</p>
        </div>
      )}

      {appState === "RESULTS" && (
        <ResultEngine
          predictions={predictions}
          onBack={() => setAppState("HISTORICAL_SYSTEM")}
        />
      )}
    </div>
  );
}
