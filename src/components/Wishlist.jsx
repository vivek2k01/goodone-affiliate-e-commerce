import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, ArrowRight, Heart, Eye } from "lucide-react"; // Eye icon add kiya
import { Link } from "react-router-dom"; // Link import kiya
import { useNavigate } from "react-router-dom";

const Wishlist = ({ isOpen, onClose }) => {
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const savedItems = JSON.parse(localStorage.getItem("wishlist") || "[]");
    setItems(savedItems);
  }, [isOpen]);

  const removeItem = (id) => {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    localStorage.setItem("wishlist", JSON.stringify(updated));
    window.dispatchEvent(new Event("wishlistUpdate"));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200]"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[210] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-[1000] uppercase italic tracking-tighter">
                  YOU <span className="text-orange-500">LIKE</span>
                </h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                  {items.length} Items in Wishlist
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-full transition-all"
              >
                <X size={24} />
              </button>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              {items.length > 0 ? (
                <div className="space-y-6">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-4 group">
                      {/* Image linked to Product Page */}
                      <Link
                        to={`/product/${item.id}`}
                        onClick={onClose} // Drawer band karne ke liye
                        className="w-24 h-24 bg-slate-100 rounded-2xl overflow-hidden shrink-0 border border-slate-100 block hover:border-orange-200 transition-colors"
                      >
                        <img
                          src={item.img}
                          alt=""
                          className="w-full h-full object-contain p-2 mix-blend-multiply"
                        />
                      </Link>

                      <div className="flex-1 flex flex-col justify-between py-1">
                        <div>
                          {/* Title linked to Product Page */}
                          <Link to={`/product/${item.id}`} onClick={onClose}>
                            <h3 className="text-xs font-black uppercase leading-tight line-clamp-2 hover:text-orange-500 transition-colors">
                              {item.name}
                            </h3>
                          </Link>
                          <p className="text-lg font-[1000] italic text-slate-900 mt-1">
                            ₹{item.price}
                          </p>
                        </div>

                        <div className="flex gap-2">
                          {/* Get From Store Button */}
                          <a
                            href={item.productLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest py-3 rounded-xl text-center hover:bg-orange-500 transition-all active:scale-95"
                          >
                            SHOP
                          </a>

                          {/* New View Button (Optional Icon Style) */}
                          <Link
                            to={`/product/${item.id}`}
                            onClick={onClose}
                            className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:text-orange-500 rounded-xl transition-all active:scale-95 border border-transparent hover:border-orange-100"
                          >
                            <Eye size={16} />
                          </Link>

                          {/* Delete Button */}
                          <button
                            onClick={() => removeItem(item.id)}
                            className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:text-red-500 rounded-xl transition-all active:scale-95"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <Heart size={30} className="text-slate-200" />
                  </div>
                  <h3 className="font-black uppercase italic text-slate-900">
                    Wishlist Khali Hai
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
                    Apne favorite drops ko yahan save karein!
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-slate-100">
                <button
                  onClick={() => {
                    navigate("/newdrops");
                    onClose();
                  }}
                  className="w-full bg-orange-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 group shadow-xl shadow-orange-500/20 active:scale-95 transition-transform"
                >
                  Continue Shopping{" "}
                  <ArrowRight
                    size={18}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Wishlist;
