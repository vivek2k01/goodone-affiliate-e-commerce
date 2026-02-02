import { useState, useEffect } from "react";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import { Zap, Star, ArrowRight, Loader2, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { rtdb } from "../../firebaseConfig"; // Path sahi hai na?
import { ref, onValue } from "firebase/database";
import Testimonials from "../../components/Testimonials";
import BigPromoBanner from "../../components/BigPromoBanner";

const Home = () => {
  const [active, setActive] = useState(0);
  const [newDrops, setNewDrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroPanels, setHeroPanels] = useState([]);
  // --- SCROLL PROGRESS LOGIC ---
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });
  // --- COUNTDOWN STATES ---
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [showTimer, setShowTimer] = useState(false);

  // --- TIMER LOGIC (Wednesday 12AM to Sunday 6PM) ---
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const currentDay = now.getDay();
      const currentHour = now.getHours();

      // Logic: Show if Day is 3(Wed), 4(Thu), 5(Fri), 6(Sat)
      // OR Sunday before 6 PM (18:00)
      const isAfterWed12AM = currentDay >= 3;
      const isBeforeSun6PM = currentDay === 0 ? currentHour < 18 : true;

      // Dono variables ko use kar liya:
      if (isAfterWed12AM && isBeforeSun6PM) {
        setShowTimer(true);
      } else {
        setShowTimer(false);
      }

      // Calculate Target: Next Sunday 6:00 PM
      const target = new Date();
      target.setDate(now.getDate() + ((7 - now.getDay()) % 7));
      target.setHours(18, 0, 0, 0);

      const difference = target - now;
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // --- FETCH HERO PANELS FROM FIREBASE ---
  useEffect(() => {
    const heroRef = ref(rtdb, "heroPanels");
    const unsubscribe = onValue(heroRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Firebase object ko array mein convert kiya
        const panelArray = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setHeroPanels(panelArray);
      }
    });
    return () => unsubscribe();
  }, []);

  // --- AUTO-SLIDE LOGIC ---
  useEffect(() => {
    if (heroPanels.length > 0) {
      const interval = setInterval(() => {
        setActive((prev) => (prev + 1) % heroPanels.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [heroPanels.length]);

  // --- FETCH NEW DROPS ---
 useEffect(() => {
  const dropsRef = ref(rtdb, "products/NewDrop");
  const unsubscribe = onValue(dropsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const productArray = Object.keys(data).map((key) => ({
        id: key,
        ...data[key],
      }));

      // 🔥 Sort by createdAt: Bada timestamp (New) pehle aayega
      const sortedProducts = productArray.sort((a, b) => {
        return (b.createdAt || 0) - (a.createdAt || 0);
      });

      // Ab top 8 products naye waale honge
      setNewDrops(sortedProducts.slice(0, 8));
    }
    setLoading(false);
  });
  return () => unsubscribe();
}, []);

  // Full Screen Loader
  if (loading && heroPanels.length === 0) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white">
        <Loader2 className="animate-spin text-orange-500" size={40} />
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen mt-3 text-white overflow-x-hidden selection:bg-orange-500 selection:text-white">
      {/* --- PROGRESS BAR --- */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[4px] bg-orange-500 origin-left z-[9999]"
        style={{ scaleX }}
      />
      {/* --- HERO SECTION (UI & ANIMATION UNCHANGED) --- */}
      <section className="h-[70vh] lg:h-[95vh] w-full flex flex-row overflow-hidden bg-white pt-16">
        {heroPanels.map((panel, idx) => {
          const isActive = active === idx;
          return (
            <motion.div
              key={panel.id}
              onClick={() => setActive(idx)}
              animate={{ flex: isActive ? 4 : 1 }}
              transition={{ type: "spring", stiffness: 80, damping: 20 }}
              // Inline style for dynamic bg color from Firebase
              style={{ backgroundColor: panel.bgColor }}
              className={`relative h-full cursor-pointer overflow-hidden transition-colors duration-700`}
            >
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                <motion.h2
                  animate={{
                    opacity: isActive ? 0.15 : 0.05,
                    scale: isActive ? 1 : 0.8,
                  }}
                  style={{ color: panel.accent }} // Using accent color for text
                  className={`text-[30vw] lg:text-[25vw] font-black leading-none tracking-tighter uppercase`}
                >
                  {panel.title ? panel.title.split(" ")[0] : ""}
                </motion.h2>
              </div>

              <div className="relative z-10 h-full w-full p-4 lg:p-12 flex flex-col justify-between">
                <motion.div
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    x: isActive ? 0 : -20,
                    display: isActive ? "block" : "none",
                  }}
                  className="max-w-sm"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="h-[2px] w-8 bg-current"
                      style={{ backgroundColor: panel.accent }}
                    />
                    <span
                      className="font-black uppercase tracking-[0.3em] text-[8px] lg:text-[10px]"
                      style={{ color: panel.accent }}
                    >
                      Featured Drop
                    </span>
                  </div>
                  <h3 className="text-2xl lg:text-7xl font-black italic uppercase tracking-tighter leading-[0.85] mb-4">
                    {panel.title}
                  </h3>
                  <p
                    className="text-[10px] lg:text-sm font-bold leading-tight opacity-70"
                    style={{ color: panel.accent }}
                  >
                    {panel.sub} - Premium Quality.
                  </p>
                </motion.div>

                <motion.div
                  animate={{
                    scale: isActive ? 1.15 : 0.6,
                    rotate: isActive ? -5 : 0,
                    y: isActive ? 0 : 10,
                  }}
                  transition={{ type: "spring", stiffness: 100 }}
                  className="flex-1 flex items-center justify-center"
                >
                  <img
                    src={panel.img}
                    alt={panel.title}
                    className="w-full max-w-[150px] lg:max-w-[300px] object-contain drop-shadow-2xl"
                  />
                </motion.div>

                <div className="flex justify-between items-end">
                  <motion.div
                    animate={{ opacity: isActive ? 1 : 0 }}
                    className={isActive ? "block" : "hidden"}
                  >
                    <div className="text-xl lg:text-3xl font-black italic mb-2 lg:mb-4">
                      ₹{panel.price}
                    </div>
                    <a
                      href={panel.Link || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()} // Panel click prevent karne ke liye
                    >
                      <button className="bg-black text-white px-4 lg:px-8 py-2 lg:py-4 rounded-xl lg:rounded-2xl text-[8px] lg:text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-orange-500 transition-colors">
                        Check <Zap size={12} fill="currentColor" />
                      </button>
                    </a>
                  </motion.div>
                  {!isActive && (
                    <motion.div
                      animate={{ opacity: 1 }}
                      className="mb-2 lg:mb-4"
                    >
                      <ArrowRight size={20} style={{ color: panel.accent }} />
                    </motion.div>
                  )}
                </div>
              </div>
              {!isActive && <div className="absolute inset-0 bg-black/5" />}
            </motion.div>
          );
        })}
      </section>

      {/* 2. CONDITIONAL COUNTDOWN TIMER (Wednesday 12AM to Sunday 6PM) */}
      <AnimatePresence>
        {showTimer && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-black py-4 border-y border-white/10 relative overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-center gap-4 md:gap-12">
              <div className="flex items-center gap-3">
                <Clock className="text-orange-500 animate-pulse" size={18} />
                <span className="text-[10px] md:text-xs font-black uppercase tracking-[0.3em] text-white">
                  Next Drop Live In:
                </span>
              </div>
              <div className="flex items-center gap-6 md:gap-8">
                {[
                  { label: "D", value: timeLeft.days },
                  { label: "H", value: timeLeft.hours },
                  { label: "M", value: timeLeft.minutes },
                  { label: "S", value: timeLeft.seconds },
                ].map((unit, i) => (
                  <div key={i} className="flex items-baseline gap-1">
                    <span className="text-2xl md:text-3xl font-[1000] italic text-orange-500 tracking-tighter">
                      {unit.value < 10 ? `0${unit.value}` : unit.value}
                    </span>
                    <span className="text-[8px] font-bold text-white/40">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- ULTRA MINIMALIST MARQUEE --- */}
      <div className="py-8 bg-transparent overflow-hidden flex whitespace-nowrap">
        <motion.div
          animate={{ x: [0, -1500] }}
          transition={{
            repeat: Infinity,
            duration: 35,
            ease: "linear",
          }}
          className="flex items-center gap-16"
        >
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex items-center gap-16">
              {/* Subtle Text with Spacing */}
              <span className="text-slate-900 text-5xl md:text-8xl font-black uppercase tracking-tighter opacity-[0.03] absolute -z-10 select-none">
                DROPS
              </span>

              <div className="flex items-center gap-6">
                <span className="text-slate-800 text-sm md:text-lg font-bold uppercase tracking-[0.4em]">
                  Fast Shipping
                </span>
                <div className="h-1 w-1 rounded-full bg-orange-500" />
              </div>

              <div className="flex items-center gap-6">
                <span className="text-slate-800 text-sm md:text-lg font-bold uppercase tracking-[0.4em]">
                  Sunday Drop
                </span>
                <div className="h-1 w-1 rounded-full bg-orange-500" />
              </div>

              <div className="flex items-center gap-6">
                <span className="text-slate-800 text-sm md:text-lg font-bold uppercase tracking-[0.4em]">
                  Limited Stock
                </span>
                <div className="h-1 w-1 rounded-full bg-orange-500" />
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* --- NEW ARRIVALS SECTION --- */}
      <section className="px-6 lg:px-20 py-10 bg-[#fdfcf0] overflow-hidden">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex items-end justify-between mb-8">
            <h2 className="text-3xl md:text-6xl font-[1000] italic uppercase text-slate-900 tracking-tighter leading-none">
              NEW <span className="text-orange-500">ARRIVALS</span>
            </h2>
            <Link
              to="/newdrops"
              className="text-[10px] font-black uppercase tracking-widest border-b-2 text-slate-900 border-orange-500 pb-1 hover:text-orange-500 transition-colors flex items-center gap-2"
            >
              View All <ArrowRight size={14} />
            </Link>
          </div>

          <div className="flex overflow-x-auto lg:grid lg:grid-cols-4 gap-4 no-scrollbar pb-6 snap-x">
            {newDrops.map((product, i) => {
              const displayImage = product.images
                ? Array.isArray(product.images)
                  ? product.images[0]
                  : Object.values(product.images)[0]
                : product.mainImage ||
                  product.image ||
                  "https://via.placeholder.com/300";

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5 }}
                  className="group cursor-pointer min-w-[200px] sm:min-w-[240px] lg:min-w-full snap-start"
                >
                  <Link to={`/product/${product.id}`}>
                    <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 mb-3 transition-all group-hover:border-orange-500/40 group-hover:shadow-lg">
                      <div className="aspect-square overflow-hidden bg-white relative p-4 flex items-center justify-center">
                        <img
                          src={displayImage}
                          className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700"
                          alt={product.name}
                        />
                        <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded border border-slate-100 shadow-sm">
                          <Star
                            size={10}
                            className="fill-green-600 text-green-600"
                          />
                          <span className="text-[10px] font-bold text-slate-700">
                            4.8
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="px-1">
                      <h4 className="font-black uppercase italic text-sm md:text-base text-slate-900 leading-tight truncate group-hover:text-orange-500 transition-colors">
                        {product.name}
                      </h4>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 group/btn">
                          <span className="text-[12px] font-black text-slate-900">
                            ₹{product.price}
                          </span>
                          <div className="bg-orange-500 p-1.5 rounded-full text-white group-hover/btn:bg-slate-900 transition-colors shadow-sm">
                            <Zap size={12} fill="currentColor" />
                          </div>
                        </div>
                        <span className="text-[8px] font-black uppercase tracking-tighter text-slate-400">
                          {product.variety || "New Drop"}
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* --- COMMUNITY GRID (CORRECTED) --- */}
      <section className=" bg-white mt-10 pb-8 px-6 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8 px-4">
            <h2 className="text-3xl md:text-5xl font-[1000] uppercase italic tracking-tighter leading-none">
              <span className="text-slate-900">Follow the</span>{" "}
              <span className="text-orange-500">Vibe</span>
            </h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em] mt-3">
              @goodONE • Instagram
            </p>
          </div>

          {/* Yahan humne real aesthetic images use ki hain */}
          <div className="grid grid-cols-3 md:grid-cols-6 gap-1 md:gap-2">
            {[
              "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800", // Fashion 1
              "https://images.unsplash.com/photo-1581044777550-4cfa60707c03?w=800", // Fashion 2 (New Working Link)
              "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800", // Fashion 3 (New Working Link)
              "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800", // Fashion 4
              "https://images.unsplash.com/photo-1467043237213-65f2da53396f?w=800", // Fashion 5
              "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800", // Fashion 6
            ].map((imgUrl, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 0.98 }}
                className="aspect-square bg-gray-100 overflow-hidden relative group cursor-pointer"
              >
                <img
                  src={imgUrl}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                  alt={`Community Post ${i + 1}`}
                />
                {/* Overlay Effect */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="flex flex-col items-center gap-1">
                    <Zap
                      className="text-orange-500 fill-orange-500"
                      size={20}
                    />
                    <span className="text-[8px] text-white font-black uppercase tracking-widest">
                      View Post
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- BIG PROMO BANNER --- */}
      <BigPromoBanner />

      {/* --- LOOKBOOK (FIXED BUTTONS) --- */}
      <section className="py-10 px-6 lg:px-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-orange-500 font-black uppercase tracking-[0.3em] text-[10px]">
                Season 2026
              </span>
              <h2 className="text-4xl md:text-7xl font-[1000] uppercase italic tracking-tighter text-slate-900 mt-2">
                THE <span className="text-orange-500">LOOKBOOK</span>
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* 1. Large Card: Street Core */}
            <motion.div
              whileHover={{ y: -5 }}
              className="md:col-span-5 h-[400px] md:h-[600px] relative group overflow-hidden rounded-[2rem] cursor-pointer"
            >
              <img
                src="https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=800"
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                alt="Street Core"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-8 left-8 z-10">
                <h3 className="text-white text-3xl font-black uppercase italic mb-4">
                  Street Core
                </h3>
                <Link
                  to="/mens"
                  className="flex items-center gap-2 text-white text-[10px] font-black uppercase tracking-widest bg-orange-500 px-6 py-3 rounded-full w-fit hover:bg-white hover:text-orange-500 transition-colors"
                >
                  Explore <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>

            {/* Right Column Container */}
            <div className="md:col-span-7 flex flex-col gap-4">
              {/* 2. Wide Card: Vibe Check (Womens) */}
              <motion.div
                whileHover={{ y: -5 }}
                className="h-[250px] md:h-[300px] relative group overflow-hidden rounded-[2rem] cursor-pointer"
              >
                <img
                  src="https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800"
                  className="w-full h-full object-cover"
                  alt="Vibe Check"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all" />
                <div className="absolute top-8 left-8">
                  <h3 className="text-white text-4xl md:text-6xl font-black uppercase italic tracking-tighter">
                    Vibe Check
                  </h3>
                </div>
                {/* Button Always Show - Bottom Right */}
                <div className="absolute bottom-8 right-8">
                  <Link
                    to="/womens"
                    className="flex items-center gap-2 text-white text-[10px] font-black uppercase tracking-widest bg-orange-500 px-6 py-3 rounded-full shadow-lg hover:scale-105 transition-transform"
                  >
                    Explore <ArrowRight size={14} />
                  </Link>
                </div>
              </motion.div>

              {/* 3. Two Small Cards */}
              <div className="grid grid-cols-2 gap-4 flex-1">
                {/* Limited Drops Card */}
                <motion.div
                  whileHover={{ y: -5 }}
                  className="relative overflow-hidden rounded-[2rem] bg-orange-500 p-6 md:p-8 flex flex-col justify-between h-[220px] md:h-auto group"
                >
                  <Zap
                    size={40}
                    className="text-white opacity-30 group-hover:rotate-12 transition-transform"
                    fill="currentColor"
                  />
                  <div>
                    <h3 className="text-white text-xl font-black uppercase italic mb-4">
                      Limited Drops
                    </h3>
                    <Link
                      to="/newdrops"
                      className="flex items-center gap-2 text-orange-500 text-[9px] font-black uppercase tracking-widest bg-white px-4 py-2 rounded-full w-fit hover:bg-black hover:text-white transition-colors"
                    >
                      Explore <ArrowRight size={12} />
                    </Link>
                  </div>
                </motion.div>

                {/* Tech Card - Always Visible Button */}
                <motion.div
                  whileHover={{ y: -5 }}
                  className="relative overflow-hidden rounded-[2rem] h-[220px] md:h-auto group cursor-pointer"
                >
                  <img
                    src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    alt="Tech Gadgets"
                  />
                  {/* Subtle Gradient for better text visibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  <div className="absolute bottom-6 left-6 flex flex-col gap-2">
                    <h3 className="text-white text-sm md:text-lg font-black uppercase italic leading-none">
                      Tech Gadgets
                    </h3>
                    <Link
                      to="/tech"
                      className="flex items-center gap-2 text-white text-[8px] font-black uppercase tracking-widest bg-orange-500 px-4 py-2 rounded-full w-fit shadow-xl hover:bg-white hover:text-orange-500 transition-colors"
                    >
                      Explore <ArrowRight size={10} />
                    </Link>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- TRUST BAR --- */}
      <section className="py-8 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            {
              icon: <Zap size={20} />,
              title: "Fast Delivery",
              sub: "Under 3-5 Days",
            },
            {
              icon: <Star size={20} />,
              title: "Premium Quality",
              sub: "Handpicked Drops",
            },
            {
              icon: <ArrowRight size={20} />,
              title: "Easy Returns",
              sub: "Depends on products",
            },
            {
              icon: <Zap size={20} />,
              title: "Secure Pay",
              sub: "100% Protected",
            },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-4 group">
              <div className="bg-orange-50 p-3 rounded-2xl text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-all">
                {item.icon}
              </div>
              <div>
                <h4 className="text-[10px] md:text-[12px] font-black uppercase italic tracking-tighter text-slate-900 leading-none">
                  {item.title}
                </h4>
                <p className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase mt-1">
                  {item.sub}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- BRAND PHILOSOPHY (FIXED) --- */}
      <section className="py-10 bg-[#0a0a0a] text-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="relative order-2 md:order-1">
            <div className="w-full aspect-[4/5] rounded-[3rem] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800"
                className="w-full h-full object-cover opacity-80"
                alt="Brand"
              />
            </div>
            <div className="absolute -bottom-6 -right-6 bg-orange-500 p-6 md:p-8 rounded-full">
              <Star className="text-white fill-white" size={32} />
            </div>
          </div>
          <div className="order-1 md:order-2">
            <span className="text-orange-500 font-black uppercase tracking-[0.4em] text-xs">
              Est. 2026
            </span>
            <h2 className="text-5xl md:text-8xl font-[1000] uppercase italic tracking-tighter leading-none mt-4 mb-8">
              NOT JUST <br /> <span className="text-orange-500">CLOTHES.</span>
            </h2>
            <p className="text-gray-400 text-lg font-medium leading-relaxed mb-8">
              Hamara vision simple hai: Premium quality, limited drops, aur ek
              aisi community jo ordinary se hatkar hai.
            </p>
            <div className="flex gap-8">
              <div>
                <h4 className="text-3xl font-black italic">10k+</h4>
                <p className="text-orange-500 font-bold uppercase text-[10px]">
                  Members
                </p>
              </div>
              <div>
                <h4 className="text-3xl font-black italic">500+</h4>
                <p className="text-orange-500 font-bold uppercase text-[10px]">
                  Designs
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* <!-- Additional sections like Testimonials can be added here --> */}
      <Testimonials />

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default Home;
