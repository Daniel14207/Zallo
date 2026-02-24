import { motion } from "motion/react";
import { useEffect } from "react";

export default function SplashScreen({
  onComplete,
}: {
  onComplete: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 5000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 bg-zinc-950 flex flex-col items-center justify-center overflow-hidden z-50"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1 } }}
    >
      <div className="relative flex flex-col items-center justify-center">
        {/* 3D Colorful blocks moving */}
        <motion.div
          className="absolute w-32 h-32 bg-blue-500 rounded-xl shadow-[0_0_40px_rgba(59,130,246,0.8)] mix-blend-screen"
          initial={{ x: 200, y: -200, rotate: 45, scale: 0 }}
          animate={{ x: 0, y: 0, rotate: 0, scale: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
        />
        <motion.div
          className="absolute w-32 h-32 bg-purple-500 rounded-xl shadow-[0_0_40px_rgba(168,85,247,0.8)] mix-blend-screen"
          initial={{ x: -200, y: 200, rotate: -45, scale: 0 }}
          animate={{ x: 0, y: 0, rotate: 0, scale: 1 }}
          transition={{ duration: 2, ease: "easeOut", delay: 0.2 }}
        />
        <motion.div
          className="absolute w-32 h-32 bg-emerald-500 rounded-xl shadow-[0_0_40px_rgba(16,185,129,0.8)] mix-blend-screen"
          initial={{ x: 200, y: 200, rotate: 90, scale: 0 }}
          animate={{ x: 0, y: 0, rotate: 0, scale: 1 }}
          transition={{ duration: 2, ease: "easeOut", delay: 0.4 }}
        />

        <motion.div
          className="z-10 flex flex-col items-center mt-8"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, delay: 1.5 }}
        >
          <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 drop-shadow-[0_0_15px_rgba(255,255,255,0.5)] tracking-tighter">
            VITAL
          </h1>
          <motion.h2
            className="text-2xl md:text-4xl font-bold text-blue-200 tracking-widest mt-2"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            PRONOSTIC
          </motion.h2>
        </motion.div>
      </div>
    </motion.div>
  );
}
