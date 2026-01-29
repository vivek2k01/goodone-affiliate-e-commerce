import React from "react";
import { useNavigate } from "react-router-dom";
import { 
  IoArrowBack, 
  IoLogoAmazon, 
  IoAlertCircleOutline, 
  IoSyncOutline, 
  IoChatbubbleEllipsesOutline,
} from "react-icons/io5";
import { motion, useScroll, useSpring } from "framer-motion";

const Returns = () => {
  const navigate = useNavigate();

   // --- SCROLL PROGRESS LOGIC ---
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const guidelines = [
    {
      id: "01",
      title: "Amazon Returns Only",
      icon: <IoLogoAmazon className="text-orange-400" size={24} />,
      content: "As an affiliate site, all purchases are finalized on Amazon. All returns and exchanges are subject to the specific return policy of the product on Amazon's platform.",
      borderColor: "border-t-orange-400"
    },
    {
      id: "02",
      title: "Direct Support",
      icon: <IoChatbubbleEllipsesOutline className="text-teal-400" size={24} />,
      content: "For any issues regarding defects, sizing, or late delivery, please contact Amazon Customer Service directly through your 'Orders' section.",
      borderColor: "border-t-teal-400"
    },
    {
      id: "03",
      title: "Policy Window",
      icon: <IoSyncOutline className="text-purple-400" size={24} />,
      content: "Ensure the item is within Amazon's 7-10 days return window. Eligibility depends on the specific seller listed on the Amazon marketplace.",
      borderColor: "border-t-purple-400"
    },
    {
      id: "04",
      title: "Logistic Limits",
      icon: <IoAlertCircleOutline className="text-cyan-400" size={24} />,
      content: "We promote products but do not sell or ship them. Therefore, we cannot provide technical or logistics support for your packages.",
      borderColor: "border-t-cyan-400"
    }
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
          <button onClick={() => navigate(-1)} className="hover:bg-gray-100 p-2 rounded-full transition-all">
            <IoArrowBack size={24} />
          </button>
          <span className="font-black italic uppercase tracking-widest text-sm">Return Policy</span>
        </div>
        <div className="hidden md:flex gap-2">
           <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="relative bg-gradient-to-br from-black via-slate-900 to-black text-white py-16 px-6 md:px-12 lg:px-24 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/20 blur-[120px] rounded-full" />
        
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div className="relative z-10">
            <h1 className="text-5xl md:text-7xl font-[1000] uppercase italic leading-[0.85] tracking-tighter mb-4">
              AMAZON <br /> <span className="text-orange-500">FULFILLED.</span> <br /> RETURNS.
            </h1>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.4em] mb-8">
              Directly Managed by Amazon Marketplace
            </p>
            <div className="w-32 h-3 bg-orange-500" />
          </div>

          {/* Affiliate Role Disclosure */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-[2rem] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-orange-500" />
            <h3 className="text-orange-500 font-black uppercase italic tracking-widest mb-2 flex items-center gap-2 text-xs">
              Affiliate Role Clarification
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed font-medium italic">
              "We operate as an affiliate marketing platform. We promote products available on Amazon.in. Please note that we do not sell, stock, or ship any products directly."
            </p>
          </div>
        </div>
      </header>

      {/* --- GUIDELINE GRID --- */}
      <main className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 mt-10 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {guidelines.map((card, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ y: -5 }}
              className={`bg-white p-8 rounded-[2.5rem] shadow-sm border-t-4 ${card.borderColor} flex flex-col gap-4`}
            >
              <div className="flex justify-between items-start">
                <span className="text-xl font-black italic text-gray-200">{card.id}.</span>
                <div className="p-3 bg-gray-50 rounded-2xl">{card.icon}</div>
              </div>
              <h4 className="text-lg font-black uppercase italic tracking-tight">{card.title}</h4>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">
                {card.content}
              </p>
            </motion.div>
          ))}
        </div>

        {/* --- STEP BY STEP SECTION --- */}
        <section className="bg-white rounded-[3rem] p-8 md:p-12 shadow-sm border border-gray-100 mb-12">
          <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-10 border-b-4 border-black w-fit">
            How to Return?
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Visit Amazon", desc: "Go to your 'Your Orders' section." },
              { step: "02", title: "Check Date", desc: "Ensure it's within the return window." },
              { step: "03", title: "Start Request", desc: "Select 'Return or Replace' on Amazon." },
              { step: "04", title: "Pack & Ship", desc: "Amazon will handle the doorstep pick-up." }
            ].map((s, i) => (
              <div key={i} className="relative">
                <span className="text-4xl font-black text-gray-50 italic block mb-2">{s.step}</span>
                <h4 className="text-xs font-black uppercase mb-1 tracking-wider text-orange-500">{s.title}</h4>
                <p className="text-[11px] font-bold text-gray-400 uppercase leading-tight">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* --- CONTACT FOOTER CARD --- */}
        <div className="bg-black text-white p-10 rounded-[3rem] flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden text-center md:text-left">
          <div className="absolute top-0 left-0 w-2 h-full bg-orange-500" />
          <div>
             <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-2">Still Have Questions?</h3>
             <p className="text-gray-400 text-sm max-w-md font-medium">
               If you have questions about our role as curators, reach out to our support line.
             </p>
          </div>
          <a 
            href="https://wa.me/918770289281?text=Hi, I have a question regarding the affiliate return process." 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-full md:w-auto bg-orange-500 text-black px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-white transition-all active:scale-95 shadow-[0_10px_20px_rgba(249,115,22,0.3)]"
          >
            Contact Support
          </a>
        </div>

        {/* --- SUB FOOTER --- */}
        <footer className="mt-20 text-center opacity-30">
           <p className="text-[10px] font-black uppercase tracking-[0.6em] italic">
             Good One Cult • Amazon Associate
           </p>
        </footer>
      </main>
    </div>
  );
};

export default Returns;