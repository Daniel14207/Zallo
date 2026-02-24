import { motion } from "motion/react";
import { useState, FormEvent } from "react";
import { Lock, ArrowRight, X } from "lucide-react";

export default function AccessControl({
  onSuccess,
  onCancel,
}: {
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (code === "600V12") {
      onSuccess();
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
      setCode("");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950/90 backdrop-blur-sm flex items-center justify-center p-4 absolute inset-0 z-40">
      <motion.div
        className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 w-full max-w-md shadow-2xl relative"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={
          error ? { x: [-10, 10, -10, 10, 0] } : { scale: 1, opacity: 1 }
        }
        transition={error ? { duration: 0.4 } : { duration: 0.3 }}
      >
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mb-4 text-blue-400">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-bold text-white">Access Control</h2>
          <p className="text-zinc-400 text-sm mt-2 text-center">
            Enter authorization code to access Signal Lens
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="password"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white text-center tracking-widest focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            placeholder="••••••"
            autoFocus
          />
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            Verify <ArrowRight size={18} />
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
