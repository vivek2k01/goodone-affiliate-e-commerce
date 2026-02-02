import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  IoArrowBack,
  IoHeartOutline,
  IoHeart,
  IoStar,
  IoShieldCheckmarkOutline,
  IoChevronBack,
  IoChevronForward,
  IoBagHandleOutline,
  IoWalletOutline,
  IoShareOutline,
  IoStarHalf,
  IoStarOutline,
} from "react-icons/io5";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { rtdb } from "../firebaseConfig";
import LeadModal from "../components/LeadModal";
import {
  ref,
  onValue,
  query,
  orderByChild,
  equalTo,
} from "firebase/database";

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [isInWishlist, setIsInWishlist] = useState(false);

  // --- SCROLL PROGRESS LOGIC ---
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // ✅ WISHLIST TOGGLE WITH LEAD CHECK
  const toggleWishlist = () => {
    const isCaptured = localStorage.getItem("v2_captured");

    if (isCaptured !== "true") {
      setShowModal(true);
      setPendingAction("wishlist");
      return;
    }

    if (!product) return;

    const saved = JSON.parse(localStorage.getItem("wishlist") || "[]");
    const isExist = saved.find((item) => item.id === product.id);

    let updatedWishlist;
    if (isExist) {
      updatedWishlist = saved.filter((item) => item.id !== product.id);
      setIsInWishlist(false);
    } else {
      updatedWishlist = [
        {
          id: product.id,
          name: product.name,
          price: product.price,
          img: images[0],
          productLink: product.productLink,
        },
        ...saved,
      ];
      setIsInWishlist(true);
    }

    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));
    window.dispatchEvent(new Event("wishlistUpdate"));
  };

  // --- BUY LOGIC ---
  const handleBuyClick = () => {
    const isCaptured = localStorage.getItem("v2_captured");
    if (isCaptured === "true") {
      window.open(product?.productLink, "_blank");
    } else {
      setShowModal(true);
      setPendingAction("buy");
    }
  };

  // ✅ EFFECT: Fetching Product and initializing suggestions
  useEffect(() => {
    const productRef = ref(rtdb, `products/NewDrop/${id}`);
    const unsubscribe = onValue(productRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        setProduct({ id, ...data });

        // Initial check for heart icon
        const saved = JSON.parse(localStorage.getItem("wishlist") || "[]");
        setIsInWishlist(saved.some((item) => item.id === id));

        // ✅ Extract category and veraity for targeted suggestions
        const veraityToSearch = data.sub || data.selectedVeraity;
        const parentCategory = data.parent;

        if (veraityToSearch) {
          fetchSimilar(veraityToSearch, parentCategory);
        }
      }
      setLoading(false);
    });

    const syncWishlist = () => {
      const saved = JSON.parse(localStorage.getItem("wishlist") || "[]");
      setIsInWishlist(saved.some((item) => item.id === id));
    };

    window.addEventListener("wishlistUpdate", syncWishlist);
    window.addEventListener("storage", syncWishlist);

    return () => {
      unsubscribe();
      window.removeEventListener("wishlistUpdate", syncWishlist);
      window.removeEventListener("storage", syncWishlist);
    };
  }, [id]);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.name,
          text: `Bhai, ye drop check kar: ${product?.name} 🔥`,
          url: window.location.href,
        });
      } catch (err) {
        console.log("Error sharing:", err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link Copied to Clipboard! 🚀");
    }
  };

 // ✅ PURE DATABASE MEIN SE RANDOM SUGGESTIONS
  const fetchSimilar = (veraityType, parentNode) => {
    // 1. Query limited nahi rakhenge (ya fir badi limit rakhenge taaki sab cover ho)
    const similarRef = query(
      ref(rtdb, `products/NewDrop`),
      orderByChild("sub"),
      equalTo(veraityType)
      // limitToLast(100) // Aap chahen toh limit hata dein ya badha dein
    );

    onValue(similarRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Poore data ko array mein convert karo
        let fullList = Object.entries(data)
          .map(([key, val]) => ({ id: key, ...val }))
          .filter((p) => {
            // Same product filter
            if (p.id === id) return false;
            // Tech exception
            if (veraityType === "tech") return true;
            // Gender/Category match
            return p.parent === parentNode;
          });

        // 🔥 SHUFFLE FIRST: Pehle poori list ko random karo
        // Isse har bar naye products upar aane ke chance badh jayenge
        for (let i = fullList.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [fullList[i], fullList[j]] = [fullList[j], fullList[i]];
        }

        // 2. SHUFFLE KE BAAD SLICE: Ab random 12 products uthao
        setSimilarProducts(fullList.slice(0, 12));
      }
    });
  };

  const images = product?.images || [product?.img];
  const nextImg = () =>
    setActiveImg((p) => (p === images.length - 1 ? 0 : p + 1));
  const prevImg = () =>
    setActiveImg((p) => (p === 0 ? images.length - 1 : p - 1));

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-orange-100 border-t-orange-500 rounded-full animate-spin"></div>
      </div>
    );

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans pb-10">
      <motion.div
        className="fixed top-0 left-0 right-0 h-[4px] bg-orange-500 origin-left z-[9999]"
        style={{ scaleX }}
      />

      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md px-5 mt-20 py-3 flex justify-between items-center border-b border-gray-50">
        <button onClick={() => navigate(-1)} className="p-1">
          <IoArrowBack size={24} />
        </button>
        <div className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 italic">
          Product Detail
        </div>
        <div className="flex gap-4">
          <IoShareOutline
            size={22}
            className="text-gray-400 cursor-pointer"
            onClick={handleShare}
          />
          <button onClick={toggleWishlist}>
            {isInWishlist ? (
              <IoHeart size={24} className="text-orange-500" />
            ) : (
              <IoHeartOutline size={24} className="text-orange-500" />
            )}
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start">
        <div className="w-full md:w-[55%] md:sticky md:top-20">
          <div className="relative w-full aspect-square bg-gray-50 md:bg-white overflow-hidden rounded-[2.5rem]">
            <button
              onClick={handleShare}
              className="absolute top-8 right-6 z-10 w-10 h-10 rounded-full flex items-center justify-center bg-black/80 backdrop-blur-md border border-white/50 text-slate-900 shadow-lg hover:bg-orange-500 hover:text-white transition-all active:scale-90"
            >
              <IoShareOutline size={16} className="text-white" />
            </button>

            <AnimatePresence mode="wait">
              <motion.img
                key={activeImg}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                src={images[activeImg]}
                className="w-full h-full object-contain p-4 md:p-10 mix-blend-multiply"
              />
            </AnimatePresence>

            {images.length > 1 && (
              <div className="absolute inset-0 flex items-center justify-between px-4 pointer-events-none">
                <button
                  onClick={prevImg}
                  className="pointer-events-auto w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center active:scale-90 transition-transform"
                >
                  <IoChevronBack size={20} />
                </button>
                <button
                  onClick={nextImg}
                  className="pointer-events-auto w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center active:scale-90 transition-transform"
                >
                  <IoChevronForward size={20} />
                </button>
              </div>
            )}

            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2">
              {images.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${activeImg === i ? "w-6 bg-orange-500" : "w-2 bg-gray-300"}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="w-full md:w-[45%] p-6 md:p-12 space-y-6">
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-orange-500 bg-orange-50 px-2 py-0.5 rounded">
              {product?.choice || "Trending Now"}
            </span>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tighter uppercase italic leading-[0.9] pt-1">
              {product?.name}
            </h1>
            <div className="flex items-center gap-2 pt-1">
              <div className="flex text-orange-400">
                {[...Array(5)].map((_, index) => {
                  const starValue = index + 1;
                  const rating = product?.rating || 0;
                  if (starValue <= Math.floor(rating))
                    return <IoStar key={index} />;
                  else if (starValue === Math.ceil(rating) && rating % 1 !== 0)
                    return <IoStarHalf key={index} />;
                  else
                    return (
                      <IoStarOutline key={index} className="text-gray-300" />
                    );
                })}
              </div>
              <span className="text-xs font-bold text-gray-400 tracking-tighter uppercase">
                {product?.rating} Rating
              </span>
            </div>
          </div>

          <div className="py-6 border-y border-gray-100 space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-black text-gray-900 italic">
                ₹{product?.price}
              </span>
              <span className="text-xl text-gray-300 line-through font-bold italic tracking-tighter">
                ₹{product?.cutPrice}
              </span>
              <span className="text-green-600 text-xs font-black uppercase">
                -{product?.savePercent}% OFF
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-orange-500">
                <IoWalletOutline size={20} />
              </div>
              <div>
                <p className="text-[9px] font-black text-gray-400 uppercase leading-none">
                  Payment
                </p>
                <p className="text-[11px] font-bold uppercase">
                  {product?.paymentMethod}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-orange-500">
                <IoShieldCheckmarkOutline size={20} />
              </div>
              <div>
                <p className="text-[9px] font-black text-gray-400 uppercase leading-none">
                  Policy
                </p>
                <p className="text-[11px] font-bold uppercase">
                  {product?.returnPolicy === "Yes"
                    ? "7 Days Return"
                    : "No Return"}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 w-full max-w-full overflow-hidden">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-900 border-b-2 border-orange-500 w-fit pb-1">
              Description
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed font-medium italic break-words">
              {product?.description}
            </p>
          </div>

          <div className="pt-4 space-y-3">
            <div className="flex flex-col md:flex-row gap-3">
              <button
                onClick={handleBuyClick}
                className="w-full md:flex-1 h-16 bg-black text-white rounded-2xl flex items-center justify-center gap-3 font-black uppercase tracking-widest text-sm hover:bg-orange-600 transition-all shadow-2xl active:scale-95"
              >
                Get it Now <IoBagHandleOutline size={20} />
              </button>

              <div className="flex gap-3 w-full md:w-auto">
                <button
                  onClick={handleShare}
                  className="flex-1 md:w-16 h-16 rounded-2xl flex items-center justify-center bg-slate-50 border-2 border-slate-100 text-slate-900 hover:border-orange-500 hover:text-orange-500 transition-all active:scale-90"
                >
                  <IoShareOutline size={24} />
                </button>

                <button
                  onClick={toggleWishlist}
                  className={`flex-1 md:w-16 h-16 rounded-2xl flex items-center justify-center transition-all border-2 ${
                    isInWishlist
                      ? "bg-orange-50 border-orange-500 text-orange-500"
                      : "bg-white border-gray-100 text-gray-400 hover:border-orange-500 hover:text-orange-500"
                  }`}
                >
                  {isInWishlist ? (
                    <IoHeart size={28} />
                  ) : (
                    <IoHeartOutline size={28} />
                  )}
                </button>
              </div>
            </div>

            <LeadModal
              isOpen={showModal}
              onClose={() => {
                setShowModal(false);
                setPendingAction(null);
              }}
              onShowProduct={() => {
                if (pendingAction === "buy") {
                  window.open(product?.productLink, "_blank");
                } else if (pendingAction === "wishlist") {
                  toggleWishlist();
                }
                setShowModal(false);
                setPendingAction(null);
              }}
            />
            <div className="flex justify-center items-center gap-4 py-6">
              <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-gray-300">
                <IoShieldCheckmarkOutline
                  size={14}
                  className="text-green-500"
                />{" "}
                Verified Drop
              </div>
              <div className="w-1 h-1 bg-gray-200 rounded-full"></div>
              <div className="text-[9px] font-black uppercase tracking-widest text-gray-300">
                Fast Shipping
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SUGGESTIONS SECTION: Filtered by Category AND Veraity */}
      <div className="mt-0 pt-5 border-t border-gray-50">
        <div className="max-w-7xl mx-auto px-6 text-center md:text-left">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-3xl font-black uppercase italic tracking-tighter">
              You May Also Like
            </h2>
            <span
              className="text-[10px] font-black text-orange-500 uppercase tracking-widest border-b-2 border-orange-500 pb-1 cursor-pointer"
              onClick={() => navigate("/newdrops")}
            >
              View Collection
            </span>
          </div>

          <div className="flex gap-5 overflow-x-auto no-scrollbar pb-10">
            {similarProducts.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.id}`}
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="min-w-[180px] md:min-w-[240px] group"
              >
                <div className="aspect-[4/5] bg-gray-50 rounded-[2rem] overflow-hidden mb-3 border border-gray-50 relative">
                  <img
                    src={item.img}
                    alt="img"
                    className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-700 mix-blend-multiply"
                  />
                </div>
                <h3 className="text-[10px] font-black truncate uppercase text-gray-400 tracking-tighter">
                  {item.name}
                </h3>
                <p className="text-sm font-black italic mt-0.5">
                  ₹{item.price}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
