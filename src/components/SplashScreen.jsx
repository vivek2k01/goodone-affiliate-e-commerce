import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import logo from "../../src/assets/logos/logo.png"

const SplashScreen = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Fake loading progress logic
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onFinish, 500); // Screen finish hone ke baad thoda delay
          return 100;
        }
        return prev + 2;
      });
    }, 30); // Speed control

    return () => clearInterval(interval);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-[9999]">
      {/* Logo Animation */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col items-center"
      >
        <div className="w-32 h-32">
          <img 
            src={logo} // Apna logo path yahan daalein
            alt="Good One Logo" 
            className="w-full h-full object-contain"
          />
        </div>

        <h1 className="text-2xl font-black text-slate-800 tracking-tight">
          Good <span className="text-orange-500">One</span>
        </h1>
      </motion.div>

      {/* Realistic Loading Bar */}
      <div className="mt-10 w-48 h-1.5 bg-slate-100 rounded-full overflow-hidden relative">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full"
        />
      </div>
      
      <p className="mt-3 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] animate-pulse">
        {progress < 100 ? "Loading Experience..." : "Ready to Shop"}
      </p>
    </div>
  );
};

export default SplashScreen;