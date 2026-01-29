import React from "react";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";
import {
  IoArrowBack,
  IoShieldCheckmarkOutline,
  IoShareSocialOutline,
  IoStatsChartOutline,
  IoCubeOutline,
  IoMailOutline,
} from "react-icons/io5";

const PrivacyPolicy = () => {
  const navigate = useNavigate();

   // --- SCROLL PROGRESS LOGIC ---
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const policyCards = [
    {
      id: "01",
      title: "Information We Collect",
      icon: <IoShieldCheckmarkOutline className="text-teal-400" size={24} />,
      content:
        "When you interact with our 'Unlock Drop' portal, we collect your Name, City, and WhatsApp Number. This is used solely to understand our audience demographics. We do NOT store financial data.",
      borderColor: "border-t-teal-400",
    },
    {
      id: "02",
      title: "Data Usage & Zero-Leak",
      icon: <IoStatsChartOutline className="text-purple-400" size={24} />,
      content:
        "Your privacy is our priority. We follow a strict Zero-Leak Policy. We will never sell, lease, or distribute your data to third-party marketing agencies or external companies.",
      borderColor: "border-t-purple-400",
    },
    {
      id: "03",
      title: "External Links (Amazon)",
      icon: <IoShareSocialOutline className="text-orange-400" size={24} />,
      content:
        "Our site contains affiliate links to Amazon. Once you leave our site, we do not have control over that external website's data protection policies. Proceed with their terms.",
      borderColor: "border-t-orange-400",
    },
    {
      id: "04",
      title: "Local Storage",
      icon: <IoCubeOutline className="text-cyan-400" size={24} />,
      content:
        "We use local browser storage to remember your verification status so you aren't interrupted by repetitive pop-ups during your shopping session.",
      borderColor: "border-t-cyan-400",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-slate-900 font-sans">
    {/* --- PROGRESS BAR --- */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[4px] bg-orange-500 origin-left z-[9999]"
        style={{ scaleX }}
      />
      {/* --- NAVBAR --- */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="hover:bg-gray-100 p-2 rounded-full transition-all"
          >
            <IoArrowBack size={24} />
          </button>
          <span className="font-black italic uppercase tracking-widest text-sm">
            Privacy Policy
          </span>
        </div>
        <div className="flex gap-4 text-gray-500">
          {/* Placeholder icons for UI matching */}
          <div className="w-8 h-8 rounded-full bg-gray-100" />
          <div className="w-8 h-8 rounded-full bg-gray-100" />
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="relative bg-gradient-to-br from-black via-slate-900 to-black text-white py-16 px-6 md:px-12 lg:px-24 overflow-hidden">
        {/* Decorative Orange Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/20 blur-[120px] rounded-full" />

        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div className="relative z-10">
            <h1 className="text-5xl md:text-7xl font-[1000] uppercase italic leading-[0.85] tracking-tighter mb-4">
              DATA <br /> DATA{" "}
              <span className="text-orange-500">INTEGRITY.</span> <br />{" "}
              INTEGRITY.
            </h1>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.4em] mb-8">
              Last Updated: January 2026
            </p>
            <div className="w-32 h-3 bg-orange-500" />
          </div>

          {/* Affiliate Disclosure Box */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-[2rem] relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-orange-500" />
            <h3 className="text-orange-500 font-black uppercase italic tracking-widest mb-2 flex items-center gap-2">
              Affiliate Disclosure
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed font-medium">
              "We are a participant in the Amazon Services LLC Associates
              Program, an affiliate advertising program designed to provide a
              means for us to earn fees by linking to Amazon.in and affiliated
              sites."
            </p>
          </div>
        </div>
      </header>

      {/* --- CONTENT GRID --- */}
      <main className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 mt-10 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {policyCards.map((card, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -5 }}
              className={`bg-white p-8 rounded-[2.5rem] shadow-sm border-t-4 ${card.borderColor} flex flex-col gap-4`}
            >
              <div className="flex justify-between items-start">
                <span className="text-xl font-black italic text-gray-200">
                  {card.id}.
                </span>
                <div className="p-3 bg-gray-50 rounded-2xl">{card.icon}</div>
              </div>
              <h4 className="text-lg font-black uppercase italic tracking-tight">
                {card.title}
              </h4>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">
                {card.content}
              </p>
            </motion.div>
          ))}

          {/* Contact & Removal Black Card */}
          <div className="md:col-span-2 bg-black text-white p-10 rounded-[3rem] flex flex-col md:flex-row justify-between items-center gap-8 mt-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-2 h-full bg-orange-500" />
            <div className="flex gap-6 items-start">
              <div className="p-4 bg-white/10 rounded-3xl text-orange-500">
                <IoMailOutline size={32} />
              </div>
              <div>
                <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-2">
                  Contact & Removal
                </h3>
                <p className="text-gray-400 text-sm max-w-md font-medium">
                  To remove your data from our internal records, contact us via
                  Instagram or WhatsApp. We will purge it within 24 hours.
                </p>
              </div>
            </div>
            <a
              href="https://wa.me/918770289281?text=Hi, I want to discuss my data removal or have a query regarding the drops."
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full md:w-auto"
            >
              <button className="bg-orange-500 text-black px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-white transition-all whitespace-nowrap active:scale-95 shadow-[0_10px_20px_rgba(249,115,22,0.3)] w-full md:w-auto">
                Contact Support
              </button>
            </a>
          </div>
        </div>

        {/* --- FOOTER --- */}
        <footer className="mt-20 pt-10 border-t border-gray-200 flex flex-col items-center gap-4 text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">
            GOOD ONE CULT <span className="text-orange-500">© 2026</span>
          </h2>
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.5em] text-gray-400">
            DESIGN POWERED BY{" "}
            <span className="text-orange-500 italic">VIVEK.2K01</span>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default PrivacyPolicy;
