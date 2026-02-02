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
import { rtdb } from "../../firebaseConfig";
import { ref, onValue } from "firebase/database";

const NewDrops = () => {
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  // ✅ Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const productsRef = ref(rtdb, "products/NewDrop");
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const productArray = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setAllProducts(productArray);
      } else {
        setAllProducts([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Category change hone par page 1 par reset karein
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, sortBy]);

  // ✅ Filter, Sort & Paginate Logic
  const { currentItems, totalPages } = useMemo(() => {
    let result = [...allProducts];

    // 1. Filtering
    if (activeCategory !== "All") {
      result = result.filter((p) => {
        const productVal = (
          p.selectedVeraity ||
          p.category ||
          p.variety ||
          ""
        ).toLowerCase();
        return productVal === activeCategory.toLowerCase();
      });
    }

    // 2. Sorting
    if (sortBy === "default") {
      // Newest First (Using createdAt if available, else id)
      result.sort((a, b) =>
        (b.createdAt || b.id)
          .toString()
          .localeCompare((a.createdAt || a.id).toString()),
      );
    } else if (sortBy === "price-low") {
      result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === "price-high") {
      result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sortBy === "rating") {
      result.sort(
        (a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0),
      );
    }

    // 3. Pagination Calculation
    const totalPages = Math.ceil(result.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = result.slice(indexOfFirstItem, indexOfLastItem);

    return { currentItems, totalPages };
  }, [allProducts, activeCategory, sortBy, currentPage]);

  const categories = [
    "All",
    "pants",
    "shirts",
    "tshirts",
    "tops",
    "combos",
    "ethnicwear",
    "handbags",
    "jewellery",
    "sunglasses",
    "footwear",
    "perfumes",
    "watches",
    "tech",
    "accessories",
  ];

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <Loader2 className="animate-spin text-orange-500" size={32} />
      </div>
    );

  return (
    <div className="bg-white min-h-screen text-slate-900 pb-10 pt-24 md:pt-34 overflow-x-hidden">
      <motion.div
        className="fixed top-0 left-0 right-0 h-[4px] bg-orange-500 origin-left z-[9999]"
        style={{ scaleX }}
      />

      <section className="px-4 md:px-20 max-w-[1600px] mx-auto mb-3">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={12} className="text-orange-500 fill-orange-500" />
          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-orange-600 italic">
            Latest Drops // 2026
          </span>
        </div>
        <h1 className="text-4xl md:text-8xl font-[1000] uppercase tracking-tighter leading-none italic">
          THE <span className="text-orange-500">MIX.</span>
        </h1>

        {/* Categories & Sort UI (Aapka existing UI) */}
        <div className="mt-4 flex flex-col gap-4 border-b border-slate-50 pb-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1 w-full flex-nowrap scroll-smooth">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border flex-shrink-0 whitespace-nowrap ${
                  activeCategory === cat
                    ? "bg-black text-white border-black shadow-lg scale-105"
                    : "bg-slate-50 text-slate-400 border-slate-100 hover:border-slate-300"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">
              Showing {currentItems.length} of{" "}
              {
                allProducts.filter(
                  (p) =>
                    activeCategory === "All" ||
                    (
                      p.selectedVeraity ||
                      p.category ||
                      p.variety ||
                      ""
                    ).toLowerCase() === activeCategory.toLowerCase(),
                ).length
              }{" "}
              Items
            </span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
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

      {/* Product Grid */}
      <section className="px-3 md:px-20 max-w-[1600px] mx-auto min-h-[400px]">
        {currentItems.length > 0 ? (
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
                    <div className="relative aspect-square rounded-2xl md:rounded-[2.5rem] overflow-hidden bg-[#F8F9FA] border border-slate-100 p-2">
                      <img
                        src={item.img || item.images?.[0]}
                        alt={item.name}
                        className="w-full h-full object-contain mix-blend-multiply transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-1.5 py-0.5 rounded-lg flex items-center gap-0.5 border border-slate-100 shadow-sm z-10">
                        <Star
                          size={8}
                          className="fill-orange-500 text-orange-500"
                        />
                        <span className="text-[9px] font-black italic">
                          {item.rating || "5.0"}
                        </span>
                      </div>
                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                        <Link
                          to={`/product/${item.id}`}
                          className="bg-orange-500 text-white p-3.5 rounded-2xl shadow-2xl translate-y-2 group-hover:translate-y-0 transition-all duration-300"
                        >
                          <Zap size={16} fill="currentColor" />
                        </Link>
                      </div>
                    </div>
                    <div className="mt-3 px-1">
                      <h3 className="text-[11px] md:text-sm font-bold text-slate-900 leading-tight uppercase truncate">
                        {item.name}
                      </h3>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs md:text-lg font-[1000] text-slate-900 tracking-tighter italic">
                          ₹{Number(item.price || 0).toLocaleString()}
                        </span>
                        {item.savePercent > 0 && (
                          <span className="text-[10px] font-black text-orange-500 italic">
                            -{item.savePercent}%
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>

            {/* ✅ PAGINATION CONTROLS (Bottom Right) */}
            {totalPages > 1 && (
              <div className="flex justify-end items-center mt-12 gap-2 pr-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => {
                    setCurrentPage((p) => p - 1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="p-2 rounded-xl border border-slate-100 disabled:opacity-30 hover:bg-slate-50 transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>

                <div className="flex items-center gap-1">
                  {[...Array(totalPages)].map((_, i) => {
                    const pageNum = i + 1;
                    // Logic to show only few pages if totalPages is large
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
                            ? "bg-orange-500 text-white shadow-lg shadow-orange-200"
                            : "bg-white border border-slate-100 text-slate-400 hover:border-orange-500"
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
                  className="p-2 rounded-xl border border-slate-100 disabled:opacity-30 hover:bg-slate-50 transition-colors"
                >
                  <ChevronRight size={16} />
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
              The <span className="text-orange-500">Drop</span> Vault is Empty
            </p>
          </div>
        )}
      </section>

      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
    </div>
  );
};

export default NewDrops;
