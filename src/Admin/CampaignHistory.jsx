import React, { useState, useEffect } from "react";
import { rtdb } from "../firebaseConfig";
import { ref, onValue, remove } from "firebase/database";
import {
  Calendar,
  CheckCircle2,
  Trash2,
  Users,
  ExternalLink,
  PackageOpen,
  Inbox,
  Hash,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  RefreshCw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CampaignHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });
  const [customerCount, setCustomerCount] = useState(0);
  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  useEffect(() => {
    const historyRef = ref(rtdb, "campaignHistory");
    const unsubscribe = onValue(historyRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const list = Object.entries(data)
          .map(([id, values]) => ({ id, ...values }))
          .reverse();
        setHistory(list);
      } else {
        setHistory([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Pehle wale useEffect ke andar ya ek naya useEffect
  useEffect(() => {
    const customersRef = ref(rtdb, "userLeads"); // Aapke customer node ka path
    const unsubscribe = onValue(customersRef, (snapshot) => {
      if (snapshot.exists()) {
        const count = Object.keys(snapshot.val()).length;
        setCustomerCount(count);
      } else {
        setCustomerCount(0);
      }
    });
    return () => unsubscribe();
  }, []);

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = history.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(history.length / itemsPerPage);

  const confirmDelete = async () => {
    if (deleteModal.id) {
      try {
        await remove(ref(rtdb, `campaignHistory/${deleteModal.id}`));
        setDeleteModal({ show: false, id: null });
        if (currentItems.length === 1 && currentPage > 1)
          setCurrentPage(currentPage - 1);
      } catch (err) {
        console.error("Error:", err);
      }
    }
  };

  // Animation Variants for Refresh Effect
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0, scale: 0.95 },
    visible: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: { type: "spring", stiffness: 300, damping: 24 },
    },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
  };

  if (loading)
    return (
      <div className="flex flex-col items-center justify-center p-20 gap-3">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="text-orange-500"
        >
          <RefreshCw size={32} />
        </motion.div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
          Syncing Logs...
        </span>
      </div>
    );

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-4 pb-10 font-sans antialiased">
      {/* Stats Section */}
      <div className="grid grid-cols-2 gap-2 mb-6">
        {/* Total Campaigns Card */}
        <motion.div
          initial={{ x: -10, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-white border border-slate-100 p-3 rounded-2xl shadow-sm flex items-center gap-3"
        >
          <div className="w-8 h-8 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center shrink-0">
            <Hash size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight leading-none">
              Campaigns
            </p>
            <p className="text-lg font-black text-slate-900 tracking-tighter mt-0.5 leading-none">
              {history.length}
            </p>
          </div>
        </motion.div>

        {/* Total Users Card */}
        <motion.div
          initial={{ x: 10, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-slate-900 p-3 rounded-2xl shadow-md flex items-center gap-3"
        >
          <div className="w-8 h-8 bg-white/10 text-orange-400 rounded-xl flex items-center justify-center shrink-0">
            <Users size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tight leading-none">
              Total Users
            </p>
            <p className="text-lg font-black text-white tracking-tighter mt-0.5 leading-none">
              {customerCount}
            </p>
          </div>
        </motion.div>
      </div>

      {/* History List */}
      <div className="space-y-4 min-h-[500px]">
        <AnimatePresence mode="wait">
          {history.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-slate-50/50 p-12 rounded-[2rem] border-2 border-dashed border-slate-100 text-center"
            >
              <PackageOpen className="mx-auto text-slate-200 mb-2" size={40} />
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Database is empty
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={currentPage}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="space-y-4"
            >
              {currentItems.map((item) => (
                <motion.div
                  key={item.id}
                  variants={cardVariants}
                  className="bg-white border border-slate-100 p-5 rounded-[2rem] shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex gap-4 items-start">
                    {/* Image Placeholder/Thumbnail */}
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl overflow-hidden shrink-0 border border-slate-50">
                      {item.imgUrl || item.image ? (
                        <img
                          src={item.imgUrl || item.image}
                          alt="drop"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <Inbox size={24} />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div className="min-w-0">
                          <h4 className="text-[15px] font-black text-slate-800 truncate uppercase italic">
                            {item.offerTitle || item.subject}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1 uppercase bg-slate-50 px-2 py-0.5 rounded-md">
                              <Calendar size={10} />{" "}
                              {item.timestampLabel?.split(",")[0]}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          {item.buyLink && (
                            <a
                              href={item.buyLink}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 text-blue-500 hover:bg-blue-50 rounded-xl transition-colors"
                            >
                              <ExternalLink size={18} />
                            </a>
                          )}
                          <button
                            onClick={() =>
                              setDeleteModal({ show: true, id: item.id })
                            }
                            className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>

                      <p className="mt-3 text-[12px] text-slate-500 leading-relaxed line-clamp-2 italic font-medium">
                        "{item.message}"
                      </p>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></span>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                            {item.totalSent || 0} Delivered
                          </span>
                        </div>
                        <CheckCircle2 size={14} className="text-green-500" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* PAGINATION - Bottom Right */}
        {history.length > itemsPerPage && (
          <div className="flex justify-end items-center gap-2 mt-10">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-slate-100 text-slate-400 disabled:opacity-20 hover:border-orange-500 transition-all shadow-sm"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="flex gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-xl text-[12px] font-black transition-all ${
                      currentPage === page
                        ? "bg-orange-500 text-white shadow-lg shadow-orange-200 scale-110"
                        : "bg-white border border-slate-100 text-slate-400 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}
            </div>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-slate-100 text-slate-400 disabled:opacity-20 hover:border-orange-500 transition-all shadow-sm"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      {/* Delete Modal Logic Same... */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-sm bg-slate-900/40">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-xs rounded-[2.5rem] p-8 shadow-2xl text-center"
          >
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-black text-slate-900">Remove Log?</h3>
            <p className="text-sm text-slate-500 mt-2 font-medium">
              This action cannot be undone.
            </p>
            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setDeleteModal({ show: false, id: null })}
                className="flex-1 py-4 text-sm font-bold text-slate-400 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors"
              >
                Back
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-4 text-sm font-bold text-white bg-red-500 rounded-2xl shadow-lg shadow-red-200 hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default CampaignHistory;
