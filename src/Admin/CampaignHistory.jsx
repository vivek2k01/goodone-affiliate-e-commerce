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
} from "lucide-react";

const CampaignHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });

  useEffect(() => {
    const historyRef = ref(rtdb, "campaignHistory");
    const unsubscribe = onValue(historyRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const list = Object.entries(data)
          .map(([id, values]) => ({
            id,
            ...values,
          }))
          .reverse();
        setHistory(list);
      } else {
        setHistory([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const grandTotalDelivered = history.reduce(
    (sum, item) => sum + (Number(item.totalSent) || 0),
    0,
  );

  const confirmDelete = async () => {
    if (deleteModal.id) {
      try {
        await remove(ref(rtdb, `campaignHistory/${deleteModal.id}`));
        setDeleteModal({ show: false, id: null });
      } catch (err) {
        console.error("Error deleting:", err);
      }
    }
  };

  if (loading)
    return (
      <div className="flex flex-col items-center justify-center p-20 gap-3">
        <div className="w-6 h-6 border-2 border-orange-500/20 border-t-orange-500 rounded-full animate-spin"></div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Loading Logs...
        </span>
      </div>
    );

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-4 pb-24 font-sans antialiased">
      {/* --- Mobile Optimized Stats --- */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-white border border-slate-100 p-4 rounded-[1.5rem] shadow-sm flex flex-col gap-1">
          <div className="w-8 h-8 bg-orange-50 text-orange-600 rounded-lg flex items-center justify-center">
            <Hash size={18} />
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase mt-2">
            Campaigns
          </p>
          <p className="text-2xl font-black text-slate-900 tracking-tighter">
            {history.length}
          </p>
        </div>
        <div className="bg-slate-900 p-4 rounded-[1.5rem] shadow-lg flex flex-col gap-1">
          <div className="w-8 h-8 bg-white/10 text-orange-400 rounded-lg flex items-center justify-center">
            <Users size={18} />
          </div>
          <p className="text-[10px] font-black text-slate-500 uppercase mt-2">
            Delivered
          </p>
          <p className="text-2xl font-black text-white tracking-tighter">
            {grandTotalDelivered}
          </p>
        </div>
      </div>

      {/* --- History List --- */}
      <div className="space-y-3">
        {history.length === 0 ? (
          <div className="bg-slate-50/50 p-12 rounded-[2rem] border-2 border-dashed border-slate-100 text-center">
            <PackageOpen className="mx-auto text-slate-200 mb-2" size={32} />
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              History is Clear
            </p>
          </div>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-100 p-4 rounded-[1.5rem] shadow-sm active:scale-[0.98] transition-transform"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex gap-3 min-w-0">
                  <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center shrink-0">
                    <Inbox size={20} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[14px] font-black text-slate-800 truncate leading-tight">
                      {item.subject}
                    </h4>
                    <p className="text-[10px] font-bold text-slate-400 mt-0.5 flex items-center gap-1 uppercase tracking-tighter">
                      <Calendar size={10} />{" "}
                      {item.timestampLabel?.split(",")[0]}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  {item.buyLink && (
                    <a
                      href={item.buyLink}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 text-blue-500 bg-blue-50 rounded-lg"
                    >
                      <ExternalLink size={16} />
                    </a>
                  )}
                  <button
                    onClick={() => setDeleteModal({ show: true, id: item.id })}
                    className="p-2 text-red-500 bg-red-50 rounded-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="bg-slate-50/50 rounded-xl p-3 border border-slate-100/50">
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed italic">
                  "{item.message}"
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] font-black text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full uppercase italic">
                    {item.totalSent} Sent
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[9px] font-black text-green-500 uppercase tracking-widest">
                  <CheckCircle2 size={10} /> Delivered
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* --- Custom Modal --- */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300"></div>
          <div className="relative bg-white w-full max-w-xs rounded-[2rem] p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-center text-lg font-black text-slate-900 leading-tight">
              Are you sure?
            </h3>
            <p className="text-center text-xs text-slate-500 mt-2">
              Data will be permanently deleted.
            </p>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setDeleteModal({ show: false, id: null })}
                className="flex-1 py-3 text-sm font-bold text-slate-500 bg-slate-100 rounded-2xl"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-3 text-sm font-bold text-white bg-red-500 rounded-2xl shadow-lg shadow-red-200"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CampaignHistory;
