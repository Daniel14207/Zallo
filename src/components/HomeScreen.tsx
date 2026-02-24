import { motion } from "motion/react";

export default function HomeScreen({
  onNavigate,
}: {
  onNavigate: (target: string) => void;
}) {
  return (
    <div className="min-h-screen bg-zinc-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/20 blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/20 blur-[100px]" />
      </div>

      <motion.div
        className="z-10 flex flex-col items-center mb-16"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, type: "spring" }}
      >
        <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 to-blue-500 drop-shadow-lg tracking-tight">
          VIRTUEL
        </h1>
        <h2 className="text-xl md:text-3xl font-semibold text-blue-300 tracking-widest mt-2 uppercase">
          Pronostic
        </h2>
      </motion.div>

      <div className="flex flex-col gap-6 w-full max-w-xs z-10">
        <motion.button
          whileHover={{
            scale: 1.05,
            boxShadow: "0 0 20px rgba(59, 130, 246, 0.5)",
          }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onNavigate("ACCESS_CONTROL")}
          className="relative overflow-hidden group bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold text-lg py-4 px-8 rounded-2xl shadow-xl border border-blue-400/30"
        >
          <span className="relative z-10">SIGNAL LENS</span>
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
        </motion.button>

        <motion.button
          whileHover={{
            scale: 1.05,
            boxShadow: "0 0 20px rgba(168, 85, 247, 0.5)",
          }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onNavigate("CALCUL_SIMPLE")}
          className="relative overflow-hidden group bg-gradient-to-r from-purple-600 to-purple-500 text-white font-bold text-lg py-4 px-8 rounded-2xl shadow-xl border border-purple-400/30"
        >
          <span className="relative z-10">CALCUL SIMPLE</span>
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
        </motion.button>
      </div>
    </div>
  );
}
