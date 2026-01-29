import React, { useState, useEffect } from "react";
import { rtdb } from "../firebaseConfig"; // Aapka existing config
import { ref, onValue, push, remove } from "firebase/database";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trash2,
  Plus,
  Send,
  Loader2,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Tag as TagIcon
} from "lucide-react";

const AddPromotion = () => {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const [modal, setModal] = useState({ show: false, type: "", message: "" });
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, id: null });

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    link: "",
    tag: "Trending",
  });

  const CLOUD_NAME = "dsza25jhn";
  const UPLOAD_PRESET = "drops_preset";
  const tags = ["Trending", "New Arrival", "Limited Offer", "Best Seller"];

  // Fetch Existing Promos
  useEffect(() => {
    const promoRef = ref(rtdb, "promotions");
    const unsubscribe = onValue(promoRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setPromos(list);
      } else {
        setPromos([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const showStatus = (type, message) => {
    setModal({ show: true, type, message });
    if (type === "success") {
      setTimeout(() => setModal({ show: false, type: "", message: "" }), 3000);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) return showStatus("error", "KINDLY SELECT A BANNER IMAGE!");

    try {
      setUploading(true);
      const data = new FormData();
      data.append("file", imageFile);
      data.append("upload_preset", UPLOAD_PRESET);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: "POST",
        body: data,
      });

      if (!res.ok) throw new Error("Upload Failed");
      const fileData = await res.json();

      const finalData = {
        ...formData,
        imageUrl: fileData.secure_url,
        timestamp: Date.now(),
      };

      await push(ref(rtdb, "promotions"), finalData);
      showStatus("success", "PROMOTION IS NOW LIVE! 🔥");

      setIsAdding(false);
      setPreviewUrl(null);
      setImageFile(null);
      setFormData({ title: "", subtitle: "", link: "", tag: "Trending" });
    } catch (error) {
      showStatus("error", "SOMETHING WENT WRONG!");
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = async () => {
    await remove(ref(rtdb, `promotions/${deleteConfirm.id}`));
    setDeleteConfirm({ show: false, id: null });
    showStatus("success", "Deleted!");
  };

  return (
    <div className="p-4 lg:p-8 bg-[#f8fafc] min-h-screen pb-24 font-sans">
      {/* MODALS */}
      <AnimatePresence>
        {modal.show && (
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl bg-white border border-slate-100">
            {modal.type === "success" ? <CheckCircle2 className="text-green-500" size={20} /> : <AlertTriangle className="text-red-500" size={20} />}
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-700">{modal.message}</span>
          </motion.div>
        )}

        {deleteConfirm.show && (
          <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white p-8 rounded-[2.5rem] max-w-xs w-full text-center shadow-2xl">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 font-bold italic">!</div>
              <h3 className="text-lg font-black uppercase italic tracking-tighter">Remove Promo?</h3>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setDeleteConfirm({ show: false, id: null })} className="flex-1 py-3 rounded-xl bg-slate-100 text-[10px] font-black uppercase">Wait</button>
                <button onClick={confirmDelete} className="flex-1 py-3 rounded-xl bg-red-500 text-white text-[10px] font-black uppercase shadow-lg shadow-red-200">Delete</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="max-w-5xl mx-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-2xl font-[1000] italic uppercase tracking-tighter text-slate-900 leading-none">
              PROMO<span className="text-orange-500">STUDIO</span>
            </h1>
            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Banner & Deals Control</p>
          </div>
          <button onClick={() => setIsAdding(!isAdding)} className="bg-slate-900 text-white px-5 py-3 rounded-2xl flex items-center gap-2 transition-all active:scale-95 shadow-xl shadow-slate-200">
            <Plus className={`${isAdding ? "rotate-45" : ""} transition-transform`} size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest leading-none">{isAdding ? "Close" : "New Promo"}</span>
          </button>
        </header>

        <AnimatePresence>
          {isAdding && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mb-10 overflow-hidden">
              <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-[2.5rem] p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8 shadow-2xl shadow-slate-200/50">
                
                {/* IMAGE UPLOAD BOX */}
                <div className="space-y-4">
                  <div className="relative aspect-video lg:aspect-square w-full rounded-[2rem] border-4 border-dashed border-slate-100 bg-slate-50 flex items-center justify-center overflow-hidden transition-all shadow-inner">
                    {previewUrl ? (
                      <img src={previewUrl} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-slate-300 flex flex-col items-center">
                        <UploadCloud size={40} strokeWidth={1.5} />
                        <span className="text-[8px] font-black uppercase mt-2 text-slate-400">Upload Banner PNG/JPG</span>
                      </div>
                    )}
                    <input type="file" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                  </div>
                </div>

                {/* FORM FIELDS */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <InputField label="Main Title" placeholder="SUMMER DROP 24" value={formData.title} onChange={(val) => setFormData({ ...formData, title: val.toUpperCase() })} />
                  <InputField label="Subtitle" placeholder="Up to 50% Off" value={formData.subtitle} onChange={(val) => setFormData({ ...formData, subtitle: val })} />
                  
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase ml-1 text-slate-400 flex items-center gap-1"><TagIcon size={10}/> Select Tag</label>
                    <select value={formData.tag} onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                      className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-orange-500 text-[12px] font-bold outline-none appearance-none">
                      {tags.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  <InputField label="Target URL / Link" placeholder="https//" value={formData.link} onChange={(val) => setFormData({ ...formData, link: val })} />

                  <button type="submit" disabled={uploading}
                    className="md:col-span-2 bg-orange-500 text-white h-16 rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 shadow-xl shadow-orange-100 transition-all hover:bg-slate-900 disabled:bg-slate-200">
                    {uploading ? <Loader2 className="animate-spin" /> : <><Send size={18} /> UPLOAD</>}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* PROMO CARDS LIST */}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange-500" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {promos.map((promo) => (
              <motion.div layout key={promo.id} className="group bg-white border border-slate-100 p-4 rounded-[2.2rem] shadow-lg hover:shadow-2xl transition-all flex flex-col gap-4">
                <div className="relative aspect-video w-full rounded-[1.8rem] overflow-hidden bg-slate-100">
                  <img src={promo.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter text-slate-900 shadow-sm flex items-center gap-1">
                    <Sparkles size={10} className="text-orange-500"/> {promo.tag}
                  </div>
                </div>
                <div className="flex justify-between items-center px-2 pb-2">
                  <div className="min-w-0">
                    <h3 className="text-[14px] font-[1000] italic uppercase text-slate-900 truncate tracking-tighter leading-none">{promo.title}</h3>
                    <p className="text-[9px] text-slate-400 font-bold uppercase mt-1 truncate tracking-wider">{promo.subtitle}</p>
                  </div>
                  <button onClick={() => setDeleteConfirm({ show: true, id: promo.id })} className="bg-slate-50 hover:bg-red-500 text-slate-300 hover:text-white p-3 rounded-2xl transition-all">
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Reusable Input Component (Same as your HeroAdmin)
const InputField = ({ label, placeholder, value, onChange }) => (
  <div className="space-y-1.5">
    <label className="text-[9px] font-black uppercase ml-1 text-slate-400 tracking-[0.1em]">{label}</label>
    <input type="text" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}
      className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-orange-500 focus:bg-white text-[12px] font-bold transition-all outline-none" required />
  </div>
);

export default AddPromotion;