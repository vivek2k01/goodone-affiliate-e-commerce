import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { rtdb } from "../firebaseConfig";
import { ref, get, update, remove } from "firebase/database";
import {
  ArrowLeft,
  UploadCloud,
  ImageIcon,
  Loader2,
  Tag,
  IndianRupee,
  AlignLeft,
  CheckCircle2,
  AlertCircle,
  Star,
  MessageSquare,
  RotateCcw,
  Scissors,
  Percent,
  Layers,
  Zap,
  Wallet,
  Link2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const EditProduct = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const productPath = searchParams.get("path");

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [status, setStatus] = useState({ type: null, msg: "" });
  const [showModal, setShowModal] = useState(false);

  const [images, setImages] = useState([null, null, null]);
  const [previews, setPreviews] = useState([null, null, null]);

  const veraity = [
    "pants",
    "shirts",
    "tshirts",
    "tops",
    "combos",
    "innerwear",
    "ethnicwear",
    "jackets",
    "sportswear",
    "handbags",
    "jewellery",
    "glasses",
    "footwear",
    "perfumes",
    "watches",
    "tech",
    "accessories",
  ];

  const choices = [
    "Trending",
    "Fast Selling",
    "Limited Stock",
    "New Addition",
    "Amazon Choice",
    "Best Seller",
  ];

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    cutPrice: "",
    savePercent: 0,
    rating: "5.0",
    reviewCount: "",
    returnPolicy: "Yes",
    category: "",
    productLink: "",
    description: "",
    selectedVeraity: "",
    choice: "New Addition",
    paymentMethod: "COD Available",
  });

  const CLOUD_NAME = "dsza25jhn";
  const UPLOAD_PRESET = "drops_preset";

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productPath) {
        setStatus({ type: "error", msg: "Invalid Path!" });
        setFetching(false);
        return;
      }

      try {
        const productRef = ref(rtdb, productPath);
        const snapshot = await get(productRef);

        if (snapshot.exists()) {
          const data = snapshot.val();
          const pathSegments = productPath.split("/");
          const parentCat = pathSegments[1] || "";
          const subCat = pathSegments[2] || "";

          setFormData({
            ...data,
            category: parentCat,
            selectedVeraity: data.selectedVeraity || subCat,
            choice: data.choice || "New Addition",
            paymentMethod: data.paymentMethod || "COD Available",
          });

          if (data.images && Array.isArray(data.images)) {
            setPreviews([
              data.images[0] || null,
              data.images[1] || null,
              data.images[2] || null,
            ]);
          } else if (data.img) {
            setPreviews([data.img, null, null]);
          }
        }
      } catch (error) {
        setStatus({ type: "error", msg: "Fetch Error!" });
      } finally {
        setFetching(false);
      }
    };
    fetchProduct();
  }, [productPath]);

  useEffect(() => {
    const p = parseFloat(formData.price);
    const cp = parseFloat(formData.cutPrice);
    if (p && cp && cp > p) {
      const saved = Math.round(((cp - p) / cp) * 100);
      setFormData((prev) => ({ ...prev, savePercent: saved }));
    } else {
      setFormData((prev) => ({ ...prev, savePercent: 0 }));
    }
  }, [formData.price, formData.cutPrice]);

  const handleFileChange = (e, index) => {
    const file = e.target.files[0];
    if (file) {
      const newImages = [...images];
      newImages[index] = file;
      setImages(newImages);
      const newPreviews = [...previews];
      newPreviews[index] = URL.createObjectURL(file);
      setPreviews(newPreviews);
    }
  };

  const uploadToCloudinary = async (file) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", UPLOAD_PRESET);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      { method: "POST", body: data },
    );
    const result = await res.json();
    return result.secure_url;
  };

  const handleUpdate = async () => {
    setShowModal(false);
    setLoading(true);
    setStatus({ type: "loading", msg: "Syncing Changes..." });

    try {
      let finalUrls = [...previews];
      for (let i = 0; i < images.length; i++) {
        if (images[i]) {
          finalUrls[i] = await uploadToCloudinary(images[i]);
        }
      }

      const cleanUrls = finalUrls.filter((url) => url !== null);
      const productId = productPath.split("/").pop();
      const pathSegments = productPath.split("/");
      const oldSubCat = pathSegments[2];
      const currentParent = pathSegments[1];
      const newSubCat = formData.selectedVeraity;

      const updatedData = {
        ...formData,
        price: Number(formData.price),
        cutPrice: Number(formData.cutPrice),
        reviewCount: Math.max(0, Number(formData.reviewCount)),
        images: cleanUrls,
        img: cleanUrls[0],
        updatedAt: Date.now(),
      };

      const updates = {};

      if (oldSubCat !== newSubCat) {
        await remove(ref(rtdb, productPath));
        updates[`products/${currentParent}/${newSubCat}/${productId}`] =
          updatedData;
      } else {
        updates[productPath] = updatedData;
      }

      updates[`products/NewDrop/${productId}`] = updatedData;

      await update(ref(rtdb), updates);

      setStatus({ type: "success", msg: "Inventory Updated!" });
      setTimeout(() => navigate(-1), 1500);
    } catch (error) {
      setLoading(false);
      setStatus({ type: "error", msg: "Update Failed!" });
      setTimeout(() => setStatus({ type: null, msg: "" }), 3000);
    }
  };

  const inputStyle =
    "w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-black focus:ring-1 focus:ring-black text-[12px] font-bold transition-all";
  const labelStyle =
    "text-[9px] font-black uppercase text-gray-400 mb-1 flex items-center gap-1.5 ml-1 tracking-wider";

  if (fetching)
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <Loader2 className="animate-spin text-orange-500" size={40} />
      </div>
    );

  return (
    <div className="h-screen bg-[#F3F4F6] flex items-center justify-center p-2 md:p-4 font-sans overflow-hidden">
      {/* Toast Notifications */}
      <AnimatePresence>
        {status.type && (
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 20, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="fixed top-0 z-[110] flex items-center gap-3 px-5 py-2.5 rounded-2xl shadow-2xl bg-white border border-gray-100"
          >
            {status.type === "loading" ? (
              <Loader2 className="animate-spin text-orange-500" size={18} />
            ) : status.type === "success" ? (
              <CheckCircle2 className="text-green-500" size={18} />
            ) : (
              <AlertCircle className="text-red-500" size={18} />
            )}
            <span className="text-[12px] font-bold uppercase tracking-tight">
              {status.msg}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-[2.5rem] p-8 max-w-xs w-full shadow-2xl text-center"
            >
              <div className="w-14 h-14 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <UploadCloud size={28} />
              </div>
              <h3 className="text-xl font-black uppercase italic tracking-tighter">
                Save Changes?
              </h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 italic">
                Updating: {formData.name}
              </p>
              <div className="flex gap-2 mt-8">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-4 bg-gray-100 rounded-2xl font-black text-[10px] uppercase text-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpdate}
                  className="flex-1 py-4 bg-black text-white rounded-2xl font-black text-[10px] uppercase shadow-lg shadow-black/20"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <motion.div className="w-full max-w-[950px] bg-white rounded-[2.5rem] shadow-2xl flex flex-col md:flex-row overflow-hidden max-h-[95vh] md:max-h-[90vh]">
        {/* Sidebar */}
        <div className="md:w-[220px] bg-black p-6 md:p-10 text-white flex flex-row md:flex-col justify-between items-center md:items-start shrink-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-500 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all"
          >
            <ArrowLeft size={16} /> Back
          </button>
          <div className="text-right md:text-left">
            <h2 className="text-2xl md:text-3xl font-black italic uppercase leading-none">
              {formData.category}
            </h2>
            <span className="text-orange-500 text-xl md:text-4xl font-black italic uppercase leading-none block">
              Editor
            </span>
          </div>
        </div>

        {/* Form Area */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setShowModal(true);
          }}
          className="flex-1 p-5 md:p-8 flex flex-col gap-5 overflow-y-auto bg-white"
        >
          {/* Image Grid */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            {[0, 1, 2].map((i) => (
              <label
                key={i}
                className="relative aspect-square rounded-[1.8rem] border-2 border-dashed border-gray-100 bg-gray-50 flex items-center justify-center cursor-pointer overflow-hidden hover:border-orange-500 transition-all group"
              >
                {previews[i] ? (
                  <img
                    src={previews[i]}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon
                    size={20}
                    className="text-gray-200 group-hover:text-orange-200"
                  />
                )}
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, i)}
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-4">
            {/* Product Name */}
            <div className="relative md:col-span-3">
              <label className={labelStyle}>
                <Tag size={11} /> Product Name
              </label>
              <Tag
                className="absolute left-3 bottom-[11px] text-gray-400"
                size={14}
              />
              <input
                className={inputStyle}
                required
                placeholder="Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>

            {/* Price Row */}
            <div className="relative">
              <label className={labelStyle}>
                <IndianRupee size={11} /> Sale Price
              </label>
              <IndianRupee
                className="absolute left-3 bottom-[11px] text-gray-400"
                size={14}
              />
              <input
                className={inputStyle}
                type="number"
                required
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
              />
            </div>

            <div className="relative">
              <label className={labelStyle}>
                <Scissors size={11} /> MRP
              </label>
              <Scissors
                className="absolute left-3 bottom-[11px] text-gray-400"
                size={14}
              />
              <input
                className={inputStyle}
                type="number"
                value={formData.cutPrice}
                onChange={(e) =>
                  setFormData({ ...formData, cutPrice: e.target.value })
                }
              />
            </div>

            <div className="relative">
              <label className={labelStyle}>
                <Percent size={11} /> Discount
              </label>
              <Percent
                className="absolute left-3 bottom-[11px] text-orange-500"
                size={14}
              />
              <div className="w-full pl-9 pr-4 py-2 bg-orange-50/50 border border-orange-100 rounded-xl text-[12px] font-black text-orange-600 h-[38px] flex items-center italic">
                {formData.savePercent}% OFF
              </div>
            </div>

            {/* Selectors */}
            <div className="relative">
              <label className={labelStyle}>
                <Layers size={11} /> Variety
              </label>
              <Layers
                className="absolute left-3 bottom-[11px] text-gray-400"
                size={14}
              />
              <select
                className={`${inputStyle} appearance-none`}
                value={formData.selectedVeraity}
                onChange={(e) =>
                  setFormData({ ...formData, selectedVeraity: e.target.value })
                }
              >
                {veraity.map((v) => (
                  <option key={v} value={v}>
                    {v.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <label className={labelStyle}>
                <Zap size={11} /> Choice Tag
              </label>
              <Zap
                className="absolute left-3 bottom-[11px] text-gray-400"
                size={14}
              />
              <select
                className={`${inputStyle} appearance-none`}
                value={formData.choice}
                onChange={(e) =>
                  setFormData({ ...formData, choice: e.target.value })
                }
              >
                {choices.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <label className={labelStyle}>
                <Wallet size={11} /> Payment
              </label>
              <Wallet
                className="absolute left-3 bottom-[11px] text-gray-400"
                size={14}
              />
              <select
                className={`${inputStyle} appearance-none`}
                value={formData.paymentMethod}
                onChange={(e) =>
                  setFormData({ ...formData, paymentMethod: e.target.value })
                }
              >
                <option value="COD Available">COD Available</option>
                <option value="COD Not Available">COD Not Available</option>
              </select>
            </div>

            {/* Ratings & Metadata */}
            <div className="relative">
              <label className={labelStyle}>
                <Star size={11} /> Rating
              </label>
              <Star
                className="absolute left-3 bottom-[11px] text-gray-400"
                size={14}
              />
              <input
                className={inputStyle}
                type="text"
                value={formData.rating}
                onChange={(e) =>
                  setFormData({ ...formData, rating: e.target.value })
                }
              />
            </div>

            <div className="relative">
              <label className={labelStyle}>
                <MessageSquare size={11} /> Reviews
              </label>
              <MessageSquare
                className="absolute left-3 bottom-[11px] text-gray-400"
                size={14}
              />
              <input
                className={inputStyle}
                type="number"
                value={formData.reviewCount}
                onChange={(e) =>
                  setFormData({ ...formData, reviewCount: e.target.value })
                }
              />
            </div>

            <div className="relative">
              <label className={labelStyle}>
                <RotateCcw size={11} /> Return
              </label>
              <RotateCcw
                className="absolute left-3 bottom-[11px] text-gray-400"
                size={14}
              />
              <select
                className={`${inputStyle} appearance-none`}
                value={formData.returnPolicy}
                onChange={(e) =>
                  setFormData({ ...formData, returnPolicy: e.target.value })
                }
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>

            {/* Link & Info */}
            <div className="relative md:col-span-3">
              <label className={labelStyle}>
                <Link2 size={11} /> Product Link
              </label>
              <Link2
                className="absolute left-3 bottom-[11px] text-gray-400"
                size={14}
              />
              <input
                className={inputStyle}
                type="url"
                value={formData.productLink}
                onChange={(e) =>
                  setFormData({ ...formData, productLink: e.target.value })
                }
              />
            </div>

            <div className="relative md:col-span-3">
              <label className={labelStyle}>
                <AlignLeft size={11} /> Info
              </label>
              <AlignLeft
                className="absolute left-3 top-9 text-gray-400"
                size={14}
              />
              <textarea
                className={`${inputStyle} h-16 pt-2 pl-9 resize-none`}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-4 rounded-[1.5rem] font-black uppercase text-[12px] flex items-center justify-center gap-3 hover:bg-orange-600 transition-all shadow-xl active:scale-[0.98] disabled:bg-gray-200 mt-2"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                Update Assets <UploadCloud size={18} />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default EditProduct;
