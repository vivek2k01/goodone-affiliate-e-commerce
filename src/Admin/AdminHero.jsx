import { useState, useEffect } from "react";
import { rtdb } from "../firebaseConfig";
import { ref, onValue, push, remove } from "firebase/database";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trash2,
  Plus,
  Save,
  Loader2,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

const HeroAdmin = () => {
  const [panels, setPanels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const [modal, setModal] = useState({ show: false, type: "", message: "" });
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, id: null });

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  // Default color is now a simple Hex instead of Tailwind class
  const [formData, setFormData] = useState({
    title: "",
    sub: "",
    price: "",
    bgColor: "#7c97b0", // Pure Hex Code
    accent: "#1e293b",
    path: "",
    Link: "",
  });

  const CLOUD_NAME = "dsza25jhn";
  const UPLOAD_PRESET = "drops_preset";

  useEffect(() => {
    const heroRef = ref(rtdb, "heroPanels");
    const unsubscribe = onValue(heroRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setPanels(list);
      } else {
        setPanels([]);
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

    // 1. Validation check (Yahan reload nahi hona chahiye)
    if (!imageFile) {
      showStatus("error", "KINDLY SELECT AN IMAGE!");
      setTimeout(() => setModal({ show: false, type: "", message: "" }), 3000);
      return; // Stop here so user can pick an image
    }

    try {
      setUploading(true);

      // 2. Cloudinary Upload
      const data = new FormData();
      data.append("file", imageFile);
      data.append("upload_preset", UPLOAD_PRESET);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: data,
        },
      );

      if (!res.ok) throw new Error("Cloudinary Upload Failed");

      const fileData = await res.json();

      // 3. Save to Firebase
      // Tip: Title ko trim aur uppercase yahan finalize kar rahe hain
      const finalData = {
        ...formData,
        img: fileData.secure_url,
        title: formData.title.toUpperCase().trim(),
        sub: formData.sub.toUpperCase().trim(), 
        Link: formData.Link.trim(),
      };

      await push(ref(rtdb, "heroPanels"), finalData);

      // 4. Success Handling
      showStatus("success", "BANNER IS NOW LIVE! 🔥");

      // UI Reset (Bina reload ke)
      setIsAdding(false);
      setPreviewUrl(null);
      setImageFile(null);
      setFormData({
        title: "",
        sub: "",
        price: "",
        bgColor: "#7c97b0",
        accent: "#1e293b",
        path: "",
      });
    } catch (error) {
      console.error(error);
      showStatus("error", "SOMETHING WENT WRONG!");
    } finally {
      setUploading(false);
    }
  };
  const confirmDelete = async () => {
    await remove(ref(rtdb, `heroPanels/${deleteConfirm.id}`));
    setDeleteConfirm({ show: false, id: null });
    showStatus("success", "Deleted!");
  };

  return (
    <div className="p-4 lg:p-8 bg-[#f8fafc] min-h-screen pb-24 font-sans">
      {/* SUCCESS/ERROR MODAL */}
      <AnimatePresence>
        {modal.show && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl bg-white border border-slate-100"
          >
            {modal.type === "success" ? (
              <CheckCircle2 className="text-green-500" size={20} />
            ) : (
              <AlertTriangle className="text-red-500" size={20} />
            )}
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-700">
              {modal.message}
            </span>
          </motion.div>
        )}

        {/* DELETE MODAL */}
        {deleteConfirm.show && (
          <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white p-8 rounded-[2.5rem] max-w-xs w-full text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 font-bold italic">
                !
              </div>
              <h3 className="text-lg font-black uppercase italic tracking-tighter">
                Are You Sure?
              </h3>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setDeleteConfirm({ show: false, id: null })}
                  className="flex-1 py-3 rounded-xl bg-slate-100 text-[10px] font-black uppercase"
                >
                  Wait
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 py-3 rounded-xl bg-red-500 text-white text-[10px] font-black uppercase shadow-lg shadow-red-200"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="max-w-5xl mx-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-2xl font-[1000] italic uppercase tracking-tighter text-slate-900 leading-none">
              HERO<span className="text-orange-500">STUDIO</span>
            </h1>
            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">
              Admin Control Panel
            </p>
          </div>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="bg-slate-900 text-white px-5 py-3 rounded-2xl flex items-center gap-2 transition-all active:scale-95 shadow-xl shadow-slate-200"
          >
            <Plus
              className={`${isAdding ? "rotate-45" : ""} transition-transform`}
              size={18}
            />
            <span className="text-[10px] font-black uppercase tracking-widest leading-none">
              {isAdding ? "Close" : "New Slide"}
            </span>
          </button>
        </header>

        <AnimatePresence>
          {isAdding && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-10"
            >
              <form
                onSubmit={handleSubmit}
                className="bg-white border border-slate-100 rounded-[2.5rem] p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8 shadow-2xl shadow-slate-200/50"
              >
                {/* DYNAMIC BG PREVIEW BOX */}
                <div className="space-y-4">
                  <div
                    style={{ backgroundColor: formData.bgColor }} // DYNAMIC BG
                    className="relative aspect-square w-full rounded-[2rem] border-4 border-dashed border-white/40 flex items-center justify-center overflow-hidden transition-all duration-700 ease-in-out shadow-inner"
                  >
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="preview"
                        className="h-[80%] object-contain drop-shadow-2xl"
                      />
                    ) : (
                      <div className="text-white flex flex-col items-center opacity-50">
                        <UploadCloud size={40} strokeWidth={1.5} />
                        <span className="text-[8px] font-black uppercase mt-2">
                          Upload PNG
                        </span>
                      </div>
                    )}
                    <input
                      type="file"
                      onChange={handleImageChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      accept="image/*"
                    />
                  </div>
                  <div className="flex gap-2">
                    <div
                      className="flex-1 h-2 rounded-full"
                      style={{ backgroundColor: formData.bgColor }}
                    ></div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                      Active Theme Color
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <InputField
                    label="Slide Title"
                    placeholder="AIR JORDAN 4 "
                    value={formData.title}
                    onChange={(val) =>
                      setFormData({ ...formData, title: val.toUpperCase() })
                    }
                  />
                  <InputField
                    label="Category/Sub"
                    placeholder="Retro Edition"
                    value={formData.sub}
                    onChange={(val) => setFormData({ ...formData, sub: val })}
                  />
                  <InputField
                    label="Price Tag"
                    placeholder="₹18,999"
                    value={formData.price}
                    onChange={(val) => setFormData({ ...formData, price: val })}
                  />
                  <InputField
                    label="Background HEX"
                    placeholder="#FF5733"
                    value={formData.bgColor}
                    onChange={(val) =>
                      setFormData({ ...formData, bgColor: val })
                    }
                  />

                   <InputField
                    label="Buy Now Link"
                    placeholder="https://example.com/product"
                    value={formData.Link}
                    onChange={(val) =>
                      setFormData({ ...formData, Link: val })
                    }
                  />

                  <button
                    type="submit"
                    disabled={uploading}
                    className="md:col-span-2 bg-orange-500 text-white h-16 rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 shadow-xl shadow-orange-100 transition-all hover:bg-slate-900 disabled:bg-slate-200"
                  >
                    {uploading ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <>
                        <Save size={18} /> Publish Banner
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LIST OF CARDS */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-orange-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {panels.map((panel) => (
              <motion.div
                layout
                key={panel.id}
                style={{ backgroundColor: panel.bgColor }} // DYNAMIC BG IN LIST
                className="p-5 rounded-[2.2rem] shadow-xl relative flex items-center gap-4 border border-white/10"
              >
                <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-2xl p-2 shrink-0 border border-white/20">
                  <img
                    src={panel.img}
                    alt=""
                    className="w-full h-full object-contain drop-shadow-lg"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-[12px] font-black italic uppercase text-white truncate leading-tight">
                    {panel.title}
                  </h3>
                  <p className="text-[8px] text-white/60 font-bold uppercase tracking-widest truncate">
                    {panel.sub}
                  </p>
                  <p className="text-[10px] text-white font-black mt-1">
                    {panel.price}
                  </p>
                </div>
                <button
                  onClick={() => setDeleteConfirm({ show: true, id: panel.id })}
                  className="bg-white/10 hover:bg-red-500 text-white p-3 rounded-xl transition-all border border-white/10"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const InputField = ({ label, placeholder, value, onChange }) => (
  <div className="space-y-1.5">
    <label className="text-[9px] font-black uppercase ml-1 text-slate-400 tracking-[0.1em]">
      {label}
    </label>
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-orange-500 focus:bg-white text-[12px] font-bold transition-all outline-none"
      required
    />
  </div>
);

export default HeroAdmin;
