import React, { useState, useEffect } from "react";
import { rtdb } from "../firebaseConfig";
import { ref, onValue, query, limitToLast } from "firebase/database";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  ArrowUpRight,
  Loader2,
  Star,
  Sparkles,
} from "lucide-react";

const BigPromoBanner = () => {
  const [promos, setPromos] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch last 3 items for the slider
    const promoRef = query(ref(rtdb, "promotions"), limitToLast(3));
    const unsubscribe = onValue(promoRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        // Convert object to array and reverse to get newest first
        const promoArray = Object.values(data).reverse();
        setPromos(promoArray);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Auto Slide Logic (3 seconds)
  useEffect(() => {
    if (promos.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % promos.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [promos]);

  if (loading)
    return (
      <div className="w-full h-[250px] flex items-center justify-center bg-white">
        <Loader2 className="animate-spin text-orange-500" size={30} />
      </div>
    );

  if (promos.length === 0) return null;

  const currentPromo = promos[currentIndex];

  return (
    <section className="px-4 md:px-10 py-6 bg-white">
      <div className="relative w-full group">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5 }}
            className="relative w-full min-h-[380px] md:h-[450px] rounded-[2.5rem] overflow-hidden bg-slate-900 shadow-xl flex flex-col md:flex-row items-stretch"
          >
            {/* LEFT CONTENT */}
            <div className="relative z-20 w-full md:w-[55%] p-8 md:p-12 flex flex-col justify-center bg-slate-900">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 px-3 py-1 rounded-full w-fit mb-4"
              >
                <Sparkles
                  size={12}
                  className="text-orange-500 fill-orange-500"
                />
                <span className="text-orange-500 text-[9px] font-black uppercase tracking-widest">
                  {currentPromo.tag || "Exclusive Offer"}
                </span>
              </motion.div>

              <h2 className="text-4xl md:text-7xl font-[1000] text-white italic uppercase tracking-tighter leading-[0.9] mb-6">
                {currentPromo.title} <br />
                <span className="text-orange-500 drop-shadow-sm">
                  {currentPromo.subtitle}
                </span>
              </h2>

              <div className="flex items-center gap-4">
                <motion.a
                  href={currentPromo.link || "#"}
                  whileTap={{ scale: 0.95 }}
                  className="group flex items-center gap-3 bg-white text-slate-900 px-6 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all hover:bg-orange-500 hover:text-white shadow-lg"
                >
                  <ShoppingBag size={16} />
                  Shop Now
                  <ArrowUpRight
                    size={16}
                    className="group-hover:rotate-45 transition-transform"
                  />
                </motion.a>

                <div className="hidden sm:flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-700 overflow-hidden"
                      >
                        <img
                          src={`https://i.pravatar.cc/100?img=${i + 15}`}
                          alt="user"
                        />
                      </div>
                    ))}
                  </div>
                  <span className="text-slate-500 text-[8px] font-bold uppercase tracking-tighter leading-none">
                    Popular <br /> Choice
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT IMAGE */}
            <div className="relative w-full md:w-[45%] h-[200px] md:h-auto">
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-l from-transparent via-slate-900/40 to-slate-900 z-10" />
              <img
                src={currentPromo.imageUrl}
                className="w-full h-full object-cover"
                alt="Promo"
              />
              <div className="absolute bottom-4 right-4 z-20 bg-white/10 backdrop-blur-md border border-white/20 p-3 rounded-2xl hidden md:block">
                <div className="flex items-center gap-1">
                  <Star size={10} className="text-orange-400 fill-orange-400" />
                  <span className="text-white text-xs font-black italic">
                    4.9
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* NAVIGATION DOTS */}
        {promos.length > 1 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 md:left-12 md:translate-x-0 z-30 flex gap-2">
            {promos.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-1.5 transition-all duration-300 rounded-full ${
                  currentIndex === index
                    ? "w-8 bg-orange-500"
                    : "w-2 bg-white/30 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default BigPromoBanner;
