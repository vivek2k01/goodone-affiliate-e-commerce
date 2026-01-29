import React from "react";
import { useNavigate } from "react-router-dom";
import {
  IoArrowBack,
  IoLogoInstagram,
  IoLogoWhatsapp,
  IoMailOutline,
  IoLocationOutline,
  IoRocketOutline,
} from "react-icons/io5";
import { motion, useScroll, useSpring } from "framer-motion";

const Contact = () => {
  const navigate = useNavigate();

   // --- SCROLL PROGRESS LOGIC ---
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const contactOptions = [
    {
      id: "01",
      icon: <IoLogoWhatsapp className="text-green-400" size={24} />,
      label: "WhatsApp",
      value: "+91 8770289281",
      link: "https://wa.me/918770289281",
      borderColor: "border-t-green-400",
    },
    {
      id: "02",
      icon: <IoLogoInstagram className="text-pink-400" size={24} />,
      label: "Instagram",
      value: "@goodone_official",
      link: "https://instagram.com/yourbrand",
      borderColor: "border-t-pink-400",
    },
    {
      id: "03",
      icon: <IoMailOutline className="text-orange-400" size={24} />,
      label: "Email Support",
      value: "hello@goodone.com",
      link: "mailto:support@yourbrand.com",
      borderColor: "border-t-orange-400",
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
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button
          onClick={() => navigate(-1)}
          className="hover:bg-gray-100 p-2 rounded-full transition-all mr-4"
        >
          <IoArrowBack size={24} />
        </button>
        <span className="font-black italic uppercase tracking-widest text-sm">
          Contact Support
        </span>
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="relative bg-gradient-to-br from-black via-slate-900 to-black text-white py-16 px-6 md:px-12 lg:px-24 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/20 blur-[120px] rounded-full" />

        <div className="max-w-7xl mx-auto">
          <div className="relative z-10">
            <h1 className="text-5xl md:text-8xl font-[1000] uppercase italic leading-[0.85] tracking-tighter mb-6">
              GET IN <br /> <span className="text-orange-500">TOUCH.</span>
            </h1>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.4em] mb-8 ml-1">
              We are here to help you 24/7
            </p>
            <div className="w-32 h-3 bg-orange-500" />
          </div>
        </div>
      </header>

      {/* --- CONTENT SECTION --- */}
      <main className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 mt-10 pb-20">
        {/* CONTACT CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {contactOptions.map((option, idx) => (
            <motion.a
              key={idx}
              href={option.link}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -5 }}
              className={`bg-white p-8 rounded-[2.5rem] shadow-sm border-t-4 ${option.borderColor} flex flex-col items-center text-center gap-4 transition-all`}
            >
              <div className="flex justify-between w-full items-start">
                <span className="text-xl font-black italic text-gray-100">
                  {option.id}.
                </span>
                <div className="p-3 bg-gray-50 rounded-2xl">{option.icon}</div>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">
                  {option.label}
                </p>
                <p className="text-sm font-black uppercase tracking-tight">
                  {option.value}
                </p>
              </div>
            </motion.a>
          ))}
        </div>

        {/* BOTTOM SECTION: COLLAB & ADDRESS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Main Office Card */}
          <div className="bg-white p-10 rounded-[3rem] border border-gray-100 flex flex-col justify-center">
            <h3 className="text-xl font-[1000] uppercase italic tracking-tighter mb-6 flex items-center gap-3">
              <IoLocationOutline className="text-orange-500" size={28} />
              Main Office
            </h3>
            <p className="text-sm font-bold uppercase leading-relaxed text-gray-500">
              Plot No. 4025, Medanta Road, <br />
              Vijay Nagar, Indore - 452010 <br />
              Madhya Pradesh, India
            </p>
          </div>

          {/* Work With Us Black Card */}
          <div className="bg-black text-white p-10 rounded-[3rem] relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-2 h-full bg-orange-500" />
            <div className="relative z-10">
              <h3 className="text-sm font-black uppercase tracking-[0.3em] text-orange-500 mb-4 flex items-center gap-2">
                <IoRocketOutline /> Work with us
              </h3>
              <p className="text-xs text-gray-400 uppercase leading-relaxed font-bold mb-8 max-w-sm">
                Content creators aur influencers ke liye special collaboration
                opportunities available hain.
              </p>

              {/* WHATSAPP LINKED BUTTON */}
              <a
                href="https://wa.me/918770289281?text=Hi Good One Team, I am an influencer/creator and I want to collaborate with your brand."
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full"
              >
                <button className="w-full bg-white text-black py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-orange-500 hover:text-white transition-all active:scale-95 shadow-xl">
                  Apply Now
                </button>
              </a>
            </div>
          </div>
        </div>

        {/* --- SUB FOOTER --- */}
        <footer className="mt-24 text-center">
          <p className="text-[9px] font-black uppercase tracking-[1em] text-gray-300 italic">
            Part of the cult • Good One
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Contact;
