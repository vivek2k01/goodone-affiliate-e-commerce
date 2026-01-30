import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Menu, X, ArrowRight, Zap ,ShoppingBag} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { rtdb } from "../firebaseConfig"; 
import { ref, onValue } from "firebase/database";
import Wishlist from "./Wishlist"; 

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  
  // --- SEARCH STATES ---
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [newDrops, setNewDrops] = useState([]); 
  const [suggestions, setSuggestions] = useState([]);
  const navigate = useNavigate();

  // ✅ SYNC LOGIC: Function to update count from localStorage
  const updateWishlistCount = () => {
    const saved = JSON.parse(localStorage.getItem("wishlist") || "[]");
    setWishlistCount(saved.length);
  };

  useEffect(() => {
    // Initial count set karo
    updateWishlistCount();

    // Listen for custom "wishlistUpdate" event
    window.addEventListener("wishlistUpdate", updateWishlistCount);
    
    // Cleanup listener
    return () => window.removeEventListener("wishlistUpdate", updateWishlistCount);
  }, []);

  // ✅ SCROLL LOCK: Jab search ya menu khula ho toh background scroll na ho
  useEffect(() => {
    if (searchOpen || open || isWishlistOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [searchOpen, open, isWishlistOpen]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ✅ Step 1: Firebase Fetch (Latest First)
  useEffect(() => {
    const dropRef = ref(rtdb, "products/NewDrop");
    onValue(dropRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, item]) => ({
          id, ...item,
        }));
        setNewDrops(list.reverse()); 
      }
    });
  }, []);

  // ✅ Step 2: Live Filter Logic
  useEffect(() => {
    if (query.trim().length > 0) {
      const filtered = newDrops.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase())
      );
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [query, newDrops]);

  const menuItems = [
    { name: "Home", href: "/" },
    { name: "New Drops", href: "/newdrops" },
    { name: "Menswear", href: "/mens" },
    { name: "Womenswear", href: "/womens" },
    { name: "Tech", href: "/tech" },
  ];

  return (
    <>
      {/* --- PREMIUM SEARCH OVERLAY --- */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-white/95 backdrop-blur-xl flex flex-col items-center"
          >
            <div className="w-full max-w-2xl px-6 pt-10">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-2 bg-slate-900 text-white px-4 py-1.5 rounded-full">
                  <Zap size={12} className="text-orange-500" fill="currentColor" />
                  <span className="text-[9px] font-black uppercase tracking-[0.2em]">Live Search Engine</span>
                </div>
                <button 
                  onClick={() => { setSearchOpen(false); setQuery(""); }} 
                  className="p-2 hover:rotate-90 transition-transform duration-300 bg-slate-100 rounded-full"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="relative mb-8">
                <input 
                  autoFocus
                  type="text"
                  placeholder="WHAT YOU WANT?"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-transparent border-b-2 placeholder:text-slate-300 border-slate-900 py-6 text-3xl md:text-5xl font-[1000] uppercase italic outline-none transition-all"
                />
              </div>

              {/* ✅ SUGGESTIONS WITH CUSTOM SCROLLBAR */}
              <div className="max-h-[55vh] overflow-y-auto pr-4 custom-scrollbar">
                <div className="grid grid-cols-1 gap-3 pb-10">
                  {suggestions.map((item, i) => (
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      key={item.id}
                      onClick={() => {
                        navigate(`/product/${item.id}`);
                        setSearchOpen(false);
                        setQuery("");
                      }}
                      className="flex items-center gap-5 p-4 bg-slate-50 rounded-[1.8rem] cursor-pointer hover:bg-orange-500 hover:text-white transition-all group"
                    >
                      <img src={item.img} alt="" className="w-20 h-20 object-cover rounded-2xl bg-white shadow-sm" />
                      <div className="flex-1">
                        <p className="text-[11px] font-black uppercase tracking-tight opacity-60">New Drop</p>
                        <p className="text-sm font-black uppercase leading-tight">{item.name}</p>
                        <p className="text-xl font-black italic mt-1 text-slate-900 group-hover:text-white">₹{item.price}</p>
                      </div>
                      <div className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center group-hover:border-white transition-colors">
                        <ArrowRight size={18} />
                      </div>
                    </motion.div>
                  ))}
                  
                  {query.length > 0 && suggestions.length === 0 && (
                    <div className="text-center py-10">
                      <p className="text-slate-300 font-black text-xl uppercase italic tracking-tighter">No gear matches your search.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav
        className={`fixed top-0 w-full z-[100] transition-all duration-500 bg-white ${
          scrolled ? "py-3 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.1)]" : "py-6"
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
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

          <div className="flex items-center space-x-5">
            <Search
              size={20}
              onClick={() => setSearchOpen(true)}
              className="text-slate-400 cursor-pointer hover:text-orange-500 transition-colors"
            />
            <div 
              onClick={() => setIsWishlistOpen(true)} 
              className="relative cursor-pointer group"
            >
              <ShoppingBag size={22} className="text-slate-900 group-hover:text-orange-500 transition-colors" />
              <AnimatePresence>
                {wishlistCount > 0 && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center shadow-lg shadow-orange-500/30"
                  >
                    {wishlistCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </nav>

      {/* --- MOBILE MENU --- */}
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

                <div className="mt-8 pt-8 border-t border-slate-100 flex gap-4">
                  <button 
                    onClick={() => { setOpen(false); setIsWishlistOpen(true); }}
                    className="w-16 h-14 flex items-center justify-center bg-white border border-slate-200 text-slate-900 rounded-2xl active:scale-95 transition-transform"
                  >
                    <ShoppingBag size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ✅ Wishlist drawer rendered outside Mobile Menu AnimatePresence for stability */}
      <Wishlist isOpen={isWishlistOpen} onClose={() => setIsWishlistOpen(false)} />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #F97316; }
      `}</style>
    </>
  );
};

export default Navbar;




// import { useState, useEffect } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { Search, ShoppingBag, Menu, X, Heart, ArrowRight, Zap } from "lucide-react";
// import { Link, useNavigate } from "react-router-dom";
// import { rtdb } from "../firebaseConfig"; 
// import { ref, onValue } from "firebase/database";

// const Navbar = () => {
//   const [open, setOpen] = useState(false);
//   const [scrolled, setScrolled] = useState(false);
//   const [searchOpen, setSearchOpen] = useState(false);
//   const [query, setQuery] = useState("");
//   const [newDrops, setNewDrops] = useState([]); // Database Data
//   const [suggestions, setSuggestions] = useState([]); // Filtered Data
//   const navigate = useNavigate();

//   useEffect(() => {
//     const handleScroll = () => setScrolled(window.scrollY > 50);
//     window.addEventListener("scroll", handleScroll);
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   // ✅ Step 1: Firebase se sirf 'newdrop' fetch karo aur reverse (sort) karo
//   useEffect(() => {
//     const dropRef = ref(rtdb, "products/NewDrop");
//     onValue(dropRef, (snapshot) => {
//       const data = snapshot.val();
//       if (data) {
//         const list = Object.entries(data).map(([id, item]) => ({
//           id, ...item,
//         }));
//         setNewDrops(list.reverse()); // Latest drops first
//       }
//     });
//   }, []);

//   // ✅ Step 2: Search Filter Logic
//   useEffect(() => {
//     if (query.trim().length > 0) {
//       const filtered = newDrops.filter(p =>
//         p.name.toLowerCase().includes(query.toLowerCase())
//       );
//       setSuggestions(filtered);
//     } else {
//       setSuggestions([]);
//     }
//   }, [query, newDrops]);

//   const menuItems = [
//     { name: "Home", href: "/" },
//     { name: "New Drops", href: "/newdrops" },
//     { name: "Menswear", href: "/mens" },
//     { name: "Womenswear", href: "/womens" },
//     { name: "Tech", href: "/tech" },
//   ];

//   return (
//     <>
//       {/* --- SEARCH OVERLAY --- */}
//       <AnimatePresence>
//         {searchOpen && (
//           <motion.div 
//             initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
//             className="fixed inset-0 z-[200] bg-white/95 backdrop-blur-xl flex flex-col items-center"
//           >
//             <div className="w-full max-w-2xl px-6 pt-20">
//               <div className="flex justify-between items-center mb-8">
//                 <div className="flex items-center gap-2 bg-slate-900 text-white px-4 py-1.5 rounded-full">
//                   <Zap size={12} className="text-orange-500" fill="currentColor" />
//                   <span className="text-[9px] font-black uppercase tracking-[0.2em]">New Drop Engine</span>
//                 </div>
//                 <button onClick={() => { setSearchOpen(false); setQuery(""); }} className="p-2 hover:rotate-90 transition-transform duration-300">
//                   <X size={28} />
//                 </button>
//               </div>

//               <div className="relative mb-10">
//                 <input 
//                   autoFocus
//                   type="text"
//                   placeholder="SEARCH RECENT DROPS..."
//                   value={query}
//                   onChange={(e) => setQuery(e.target.value)}
//                   className="w-full bg-transparent border-b-2 border-slate-900 py-6 text-3xl md:text-5xl font-black uppercase italic outline-none placeholder:text-slate-100 transition-all"
//                 />
//               </div>

//               {/* ✅ SUGGESTIONS WITH SCROLL */}
//               <div className="max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
//                 <div className="grid grid-cols-1 gap-3 pb-10">
//                   {suggestions.map((item, i) => (
//                     <motion.div 
//                       initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
//                       transition={{ delay: i * 0.05 }}
//                       key={item.id}
//                       onClick={() => {
//                         navigate(`/product/${item.id}`);
//                         setSearchOpen(false);
//                         setQuery("");
//                       }}
//                       className="flex items-center gap-5 p-4 bg-slate-50 rounded-[1.5rem] cursor-pointer hover:bg-orange-500 hover:text-white transition-all group"
//                     >
//                       <img src={item.img} alt="" className="w-20 h-20 object-cover rounded-2xl bg-white shadow-sm" />
//                       <div className="flex-1">
//                         <p className="text-xs font-black uppercase leading-tight">{item.name}</p>
//                         <p className="text-lg font-black italic mt-1 group-hover:text-white text-slate-900">₹{item.price}</p>
//                       </div>
//                       <div className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center group-hover:border-white transition-colors">
//                         <ArrowRight size={18} />
//                       </div>
//                     </motion.div>
//                   ))}
                  
//                   {query.length > 0 && suggestions.length === 0 && (
//                     <p className="text-center py-10 text-slate-300 font-black uppercase italic">No matches found in New Drops</p>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       <nav className={`fixed top-0 w-full z-[100] transition-all duration-500 bg-white ${scrolled ? "py-3 shadow-sm" : "py-6"}`}>
//         <div className="max-w-[1400px] mx-auto px-6 flex justify-between items-center">
//           <div className="flex items-center gap-4">
//             <button onClick={() => setOpen(true)} className="md:hidden p-2 bg-slate-900 rounded-lg text-white hover:bg-orange-500 transition-colors">
//               <Menu size={20} />
//             </button>
//             <Link to="/" className="group">
//               <h1 className="text-2xl font-[1000] tracking-tighter text-slate-900 uppercase italic leading-none">
//                 GOOD<span className="text-orange-500 not-italic">ONE</span>
//               </h1>
//             </Link>
//           </div>

//           <div className="hidden md:flex items-center space-x-10">
//             {menuItems.map((item) => (
//               <Link key={item.name} to={item.href} className="text-[11px] uppercase tracking-[0.2em] font-black text-slate-900 hover:text-orange-500 transition-all">
//                 {item.name}
//               </Link>
//             ))}
//           </div>

//           <div className="flex items-center space-x-5">
//             <Search 
//               size={20} 
//               onClick={() => setSearchOpen(true)}
//               className="text-slate-400 cursor-pointer hover:text-orange-500 transition-colors" 
//             />
//             <div className="relative cursor-pointer group">
//               <ShoppingBag size={22} className="text-slate-900 group-hover:text-orange-500 transition-colors" />
//               <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">2</span>
//             </div>
//           </div>
//         </div>
//       </nav>

//       {/* --- MOBILE MENU --- */}
//       <AnimatePresence>
//         {open && (
//           <>
//             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[110] md:hidden" />
//             <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className="fixed bottom-0 left-0 w-full bg-white z-[120] rounded-t-[2.5rem] border-t border-slate-100 md:hidden max-h-[80vh] shadow-2xl overflow-hidden flex flex-col">
//               <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto mt-4 mb-6 shrink-0" />
//               <div className="px-8 pb-10 overflow-y-auto">
//                 <div className="flex justify-between items-center mb-8">
//                   <h2 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Quick Menu</h2>
//                   <button onClick={() => setOpen(false)} className="text-orange-500"><X size={24} /></button>
//                 </div>
//                 <div className="flex flex-col gap-3">
//                   {menuItems.map((item, i) => (
//                     <motion.div key={item.name} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
//                       <Link to={item.href} onClick={() => setOpen(false)} className="flex items-center p-5 rounded-2xl bg-slate-50 border border-slate-100 transition-all text-xl font-black italic uppercase text-slate-900">
//                         {item.name}
//                       </Link>
//                     </motion.div>
//                   ))}
//                 </div>
//                 <div className="mt-8 pt-8 border-t border-slate-100 flex gap-4">
//                   <button className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 transition-transform">Account</button>
//                   <button className="w-16 h-14 flex items-center justify-center bg-white border border-slate-200 text-slate-900 rounded-2xl active:scale-95 transition-transform"><Heart size={20} /></button>
//                 </div>
//               </div>
//             </motion.div>
//           </>
//         )}
//       </AnimatePresence>

//       {/* --- CUSTOM CSS FOR SCROLLBAR --- */}
//       <style>{`
//         .custom-scrollbar::-webkit-scrollbar { width: 4px; }
//         .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
//         .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
//         .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #F97316; }
//       `}</style>
//     </>
//   );
// };

// export default Navbar;