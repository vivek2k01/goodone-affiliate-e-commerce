import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ShoppingBag, Menu, X, Heart } from "lucide-react";
import { Link } from "react-router-dom";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const menuItems = [
    { name: "Home", href: "/" },
    { name: "New Drops", href: "/newdrops" },
    { name: "Menswear", href: "/mens" },
    { name: "Womenswear", href: "/womens" },
    { name: "Tech", href: "/tech" },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 w-full z-[100] transition-all duration-500 bg-white ${
          scrolled ? "py-3 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.1)]" : "py-6"
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            {/* MOBILE: Menu Toggle Button */}
            <button
              onClick={() => setOpen(true)}
              className="md:hidden p-2 bg-slate-900 rounded-lg text-white hover:bg-orange-500 transition-colors"
            >
              <Menu size={20} />
            </button>

            <Link to="/" className="group">
              <h1 className="text-2xl font-[1000] tracking-tighter text-slate-900 uppercase italic leading-none">
                GOOD<span className="text-orange-500 not-italic">ONE</span>
              </h1>
            </Link>
          </div>

          {/* --- DESKTOP NAV --- */}
          <div className="hidden md:flex items-center space-x-10">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="text-[11px] uppercase tracking-[0.2em] font-black text-slate-900 hover:text-orange-500 transition-all"
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* ICONS */}
          <div className="flex items-center space-x-5">
            <Search
              size={20}
              className="text-slate-400 cursor-pointer hover:text-orange-500 transition-colors"
            />
            <div className="relative cursor-pointer group">
              <ShoppingBag
                size={22}
                className="text-slate-900 group-hover:text-orange-500 transition-colors"
              />
              <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center shadow-lg shadow-orange-500/30">
                2
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* --- MOBILE MENU (Clean Direct Links) --- */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[110] md:hidden"
            />

            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 w-full bg-white z-[120] rounded-t-[2.5rem] border-t border-slate-100 overflow-hidden md:hidden max-h-[80vh] shadow-2xl"
            >
              <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto mt-4 mb-6" />

              <div className="px-8 pb-10">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">
                    Quick Menu
                  </h2>
                  <button
                    onClick={() => setOpen(false)}
                    className="text-orange-500 hover:scale-110 transition-transform"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="flex flex-col gap-3">
                  {menuItems.map((item, i) => (
                    <motion.div
                      key={item.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link
                        to={item.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center p-5 rounded-2xl bg-slate-50 border border-slate-100 active:bg-slate-100 transition-all text-xl font-black italic uppercase tracking-tight text-slate-900"
                      >
                        {item.name}
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {/* Bottom Profile/Actions */}
                <div className="mt-8 pt-8 border-t border-slate-100 flex gap-4">
                  <button className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-slate-900/10 active:scale-95 transition-transform">
                    Account
                  </button>
                  <button className="w-16 h-14 flex items-center justify-center bg-white border border-slate-200 text-slate-900 rounded-2xl active:scale-95 transition-transform">
                    <Heart size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
