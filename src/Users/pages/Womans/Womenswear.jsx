import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Zap,
  Star,
  ChevronDown,
  Sparkles,
  Loader2,
  PackageSearch,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { rtdb } from "../../../firebaseConfig";
import { ref, onValue } from "firebase/database";

const Womenswear = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  // ✅ Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const categories = [
    { name: "All", node: "All" },
    { name: "Pants", node: "pants" },
    { name: "Shirts", node: "shirts" },
    { name: "T-shirts", node: "tshirts" },
    { name: "Top", node: "tops" },
    { name: "Combo", node: "combos" },
    { name: "Inner wear", node: "innerwear" },
    { name: "Ethenic Wear", node: "ethnicwear" },
    { name: "Hand Bags", node: "handbags" },
    { name: "Sun Glasses", node: "glasses" },
    { name: "Footwear", node: "footwear" },
    { name: "Watch", node: "watches" },
    { name: "Perfume", node: "perfumes" },
    { name: "Jewellery", node: "jewellery" },
    { name: "Accessories", node: "accessories" },
  ];

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    setLoading(true);
    setCurrentPage(1); // Reset page on category change
    const dbPath =
      activeCategory === "All"
        ? "products/Womenswear"
        : `products/Womenswear/${activeCategory}`;
    const productsRef = ref(rtdb, dbPath);

    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      let combinedData = [];

      if (data) {
        if (activeCategory === "All") {
          Object.keys(data).forEach((catKey) => {
            const categoryItems = data[catKey];
            const formatted = Object.keys(categoryItems).map((prodKey) => ({
              id: prodKey,
              dbCategory: catKey,
              ...categoryItems[prodKey],
            }));
            combinedData = [...combinedData, ...formatted];
          });
        } else {
          combinedData = Object.keys(data).map((prodKey) => ({
            id: prodKey,
            dbCategory: activeCategory,
            ...data[prodKey],
          }));
        }
      }
      setProducts(combinedData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [activeCategory]);

  // ✅ Pagination, Sort & Filter Combined Logic
  const { currentItems, totalPages } = useMemo(() => {
    let result = [...products];

    // Sorting Logic
    if (sortBy === "price-low") {
      result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === "price-high") {
      result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sortBy === "rating") {
      result.sort(
        (a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0),
      );
    } else {
      result.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    // Pagination Logic
    const totalPages = Math.ceil(result.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = result.slice(indexOfFirstItem, indexOfLastItem);

    return { currentItems, totalPages };
  }, [products, sortBy, currentPage]);

  return (
    <div className="bg-white min-h-screen text-slate-900 pb-20 pt-24 md:pt-34 overflow-x-hidden">
      <motion.div
        className="fixed top-0 left-0 right-0 h-[4px] bg-rose-500 origin-left z-[9999]"
        style={{ scaleX }}
      />

      <section className="px-4 md:px-20 max-w-[1600px] mx-auto mb-3">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={12} className="text-rose-500 fill-rose-500" />
          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-rose-600 italic">
            The Femme Archive // 2026
          </span>
        </div>
        <div>
          <h1 className="text-4xl md:text-8xl font-[1000] uppercase tracking-tighter leading-none italic">
            Womans <span className="text-rose-500">LEGENDS.</span>
          </h1>
          <p className="text-[10px] md:text-xs font-black tracking-[0.4em] text-gray-400 mt-2 ml-1">
            ESSENTIAL WOMENSWEAR
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-4 border-b border-slate-50 pb-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1 w-full flex-nowrap scroll-smooth">
            {categories.map((cat) => (
              <button
                key={cat.node}
                onClick={() => setActiveCategory(cat.node)}
                className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border flex-shrink-0 whitespace-nowrap ${
                  activeCategory === cat.node
                    ? "bg-slate-900 text-white border-slate-900 shadow-lg scale-105"
                    : "bg-slate-50 text-slate-400 border-slate-100 hover:border-slate-300"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">
              Showing {currentItems.length} of {products.length} Items
            </span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className="appearance-none bg-white border border-slate-100 pl-3 pr-8 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer"
              >
                <option value="default">Sort: Newest</option>
                <option value="price-low">Price: Low</option>
                <option value="price-high">Price: High</option>
                <option value="rating">Top Rated</option>
              </select>
              <ChevronDown
                size={12}
                className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="px-3 md:px-20 max-w-[1600px] mx-auto min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-rose-500" size={32} />
          </div>
        ) : currentItems.length > 0 ? (
          <>
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6"
            >
              <AnimatePresence mode="popLayout">
                {currentItems.map((item) => (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col h-full group"
                  >
                    <div className="relative aspect-square rounded-2xl md:rounded-[2.5rem] overflow-hidden bg-[#FDF8F9] border border-rose-50 p-2">
                      <img
                        src={item.img}
                        alt={item.name}
                        className="w-full h-full object-contain mix-blend-multiply transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-1.5 py-0.5 rounded-lg flex items-center gap-0.5 border border-slate-100 shadow-sm z-10">
                        <Star
                          size={8}
                          className="fill-rose-500 text-rose-500"
                        />
                        <span className="text-[9px] font-black italic">
                          {item.rating || "5.0"}
                        </span>
                      </div>
                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                        <Link
                          to={`/product/${item.id}`}
                          className="bg-rose-500 text-white p-3.5 rounded-2xl shadow-2xl translate-y-2 group-hover:translate-y-0 transition-all duration-300"
                        >
                          <Zap size={16} fill="currentColor" />
                        </Link>
                      </div>
                    </div>
                    <div className="mt-3 px-1">
                      <span className="text-[8px] font-black text-rose-300 uppercase tracking-widest">
                        {item.dbCategory}
                      </span>
                      <h3 className="text-[11px] md:text-sm font-bold text-slate-900 leading-tight uppercase truncate">
                        {item.name}
                      </h3>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs md:text-lg font-[1000] text-slate-900 tracking-tighter italic">
                          ₹{Number(item.price || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>

            {/* ✅ PAGINATION CONTROLS (Bottom Right) */}
            {totalPages > 1 && (
              <div className="flex justify-end items-center mt-12 gap-2 pr-2 pb-10">
                <button
                  disabled={currentPage === 1}
                  onClick={() => {
                    setCurrentPage((p) => p - 1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="p-2.5 rounded-xl border border-slate-100 disabled:opacity-30 hover:bg-slate-50 transition-colors text-slate-600"
                >
                  <ChevronLeft size={18} />
                </button>

                <div className="flex items-center gap-1">
                  {[...Array(totalPages)].map((_, i) => {
                    const pageNum = i + 1;
                    if (
                      totalPages > 5 &&
                      Math.abs(currentPage - pageNum) > 2 &&
                      pageNum !== 1 &&
                      pageNum !== totalPages
                    )
                      return null;

                    return (
                      <button
                        key={pageNum}
                        onClick={() => {
                          setCurrentPage(pageNum);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={`w-10 h-10 rounded-xl text-[10px] font-black transition-all ${
                          currentPage === pageNum
                            ? "bg-rose-500 text-white shadow-lg shadow-rose-100"
                            : "bg-white border border-slate-100 text-slate-400 hover:border-rose-500"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => {
                    setCurrentPage((p) => p + 1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="p-2.5 rounded-xl border border-slate-100 disabled:opacity-30 hover:bg-slate-50 transition-colors text-slate-600"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-slate-300">
            <PackageSearch
              size={64}
              strokeWidth={1}
              className="mb-4 opacity-20"
            />
            <p className="font-black uppercase tracking-widest text-[10px] italic">
              The <span className="text-rose-500">Femme</span> Vault is Empty
            </p>
            <span className="text-[9px] font-bold text-slate-200 mt-1 uppercase tracking-tighter">
              Try checking another category
            </span>
          </div>
        )}
      </section>

      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
    </div>
  );
};

export default Womenswear;
