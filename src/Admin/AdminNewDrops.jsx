import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { rtdb } from "../firebaseConfig";
import { ref, onValue, update } from "firebase/database";
import {
  Trash2,
  IndianRupee,
  Plus,
  PackageSearch,
  Pencil,
  AlertTriangle,
  Zap,
  LayoutGrid,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const AdminNewDrops = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    // NewDrop path tracking
    const productsRef = ref(rtdb, "products/NewDrop");
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data).map((id) => ({
          id,
          ...data[id],
        }));
        setProducts(list.reverse());
      } else {
        setProducts([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const confirmDelete = async () => {
    if (deleteTarget) {
      const productId = deleteTarget.id;
      const category = deleteTarget.category;

      // Logic for multi-path delete based on category
      let catFolder = "Menswear";
      if (category === "women") catFolder = "WomensWear";
      if (category === "tech") catFolder = "Tech";

      const updates = {};
      updates[`products/NewDrop/${productId}`] = null;
      updates[`products/${catFolder}/${productId}`] = null;

      try {
        await update(ref(rtdb), updates);
        setDeleteTarget(null);
      } catch (error) {
        console.error("NewDrop delete failed:", error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] pb-20  font-sans">
      {/* --- DELETE MODAL (Same as Tech) --- */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl text-center border border-slate-100"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={30} />
              </div>
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-900">
                Uda dein Drop?
              </h3>
              <p className="text-[11px] text-gray-500 mt-2 uppercase tracking-wider leading-relaxed">
                Item:{" "}
                <span className="text-black font-bold">
                  {deleteTarget.name}
                </span>
                <br /> will be removed from all nodes.
              </p>
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 py-4 bg-slate-100 rounded-2xl font-black text-[10px] uppercase text-slate-400"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-black text-[10px] uppercase shadow-lg shadow-red-100"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- HEADER (Tech Style) --- */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-orange-500 fill-orange-500" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                Fresh Inventory
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-[1000] uppercase italic tracking-tighter text-slate-900 leading-none">
              Active <span className="text-orange-500">Drops</span>
            </h2>
          </div>

          <button
            onClick={() => navigate("/admin/add-product?node=NewDrop")}
            className="flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-2xl font-black uppercase text-[11px] tracking-widest hover:bg-orange-600 transition-all active:scale-95 shadow-lg shadow-slate-200"
          >
            <Plus size={16} strokeWidth={3} />
            <span className="hidden sm:inline">Add Drop</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 md:p-8">
        {/* --- STATS (Tech Style) --- */}
        <div className="mb-8 flex items-center gap-4">
          <div className="bg-white px-4 py-2 rounded-2xl border border-slate-100 flex items-center gap-2 shadow-sm">
            <LayoutGrid size={14} className="text-slate-400" />
            <span className="text-[10px] font-black uppercase text-slate-500">
              Stock: {products.length} Units
            </span>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="aspect-[1/1.3] bg-slate-200 animate-pulse rounded-[2rem]"
              />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <AnimatePresence mode="popLayout">
              {products.map((item) => (
                <motion.div
                  layout
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="bg-white p-2 rounded-[2.2rem] border border-slate-100 group relative shadow-sm hover:shadow-2xl transition-all duration-500"
                >
                  <div className="aspect-[1/1.25] rounded-[1.8rem] overflow-hidden bg-slate-50 relative">
                    <img
                      src={item.img}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      alt={item.name}
                    />
                    {/* Orange Tint on Hover (Tech had Blue) */}
                    <div className="absolute inset-0 bg-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        onClick={() =>
                          navigate(`/admin/edit-product?path=${encodeURIComponent(`products/NewDrop/${item.id}`)}`)
                        }
                        className="p-3 bg-white text-black rounded-2xl shadow-xl hover:bg-orange-600 hover:text-white transition-all scale-90 group-hover:scale-100"
                      >
                        <Pencil size={16} strokeWidth={2.5} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(item)}
                        className="p-3 bg-white text-red-500 rounded-2xl shadow-xl hover:bg-red-500 hover:text-white transition-all scale-90 group-hover:scale-100"
                      >
                        <Trash2 size={16} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>

                  <div className="p-3">
                    <h3 className="text-[10px] font-black uppercase text-slate-800 leading-tight truncate">
                      {item.name}
                    </h3>
                    <div className="mt-2 flex items-center text-slate-900">
                      <IndianRupee
                        size={12}
                        strokeWidth={3}
                        className="text-orange-500"
                      />
                      <span className="text-sm font-black tracking-tighter italic">
                        {item.price}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-slate-300">
            <PackageSearch
              size={64}
              strokeWidth={1}
              className="mb-4 opacity-20"
            />
            <p className="font-black uppercase tracking-widest text-[10px]">
              No New Drops Found
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminNewDrops;
