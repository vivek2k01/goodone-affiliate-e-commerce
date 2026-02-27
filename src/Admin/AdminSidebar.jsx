import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";
import {
  LayoutDashboard,
  ChevronDown,
  Sparkles,
  LogOut,
  Layers,
  Watch,
  GlassWater,
  ShoppingBag,
  Footprints,
  Shirt,
  Venus,
  Wind,
  Mars,
  TrendingUp,
  X,
  ChevronRight,
  AlertCircle,
  Icon,
  Image as ImageIcon, // Hero banners ke liye icon
  Users,
  Mail,
} from "lucide-react";
import { trousers } from "@lucide/lab";
import { motion, AnimatePresence } from "framer-motion";
const AdminSidebar = () => {
  const { pathname, search } = useLocation();
  const currentPath = pathname + search;
  const [openDropdown, setOpenDropdown] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname, search]);

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: <LayoutDashboard size={20} />,
    },
    { name: "Bill", path: "/admin/bill", icon: <LayoutDashboard size={20} /> },
    {
      name: "Mens Wear",
      icon: <Mars size={20} />,
      isDropdown: true,
      subItems: [
        {
          name: "Pants",
          path: "/admin/category?parent=Menswear&sub=pants",
          icon: <Icon iconNode={trousers} size={14} />,
        },
        {
          name: "Shirts",
          path: "/admin/category?parent=Menswear&sub=shirts",
          icon: <Shirt size={14} />,
        },
        {
          name: "T-shirts",
          path: "/admin/category?parent=Menswear&sub=tshirts",
          icon: <Shirt size={14} />,
        },
        {
          name: "Combo",
          path: "/admin/category?parent=Menswear&sub=combos",
          icon: <Shirt size={14} />,
        },
        {
          name: "Inner wear",
          path: "/admin/category?parent=Menswear&sub=innerwear",
          icon: <Shirt size={14} />,
        },
        {
          name: "Jackets",
          path: "/admin/category?parent=Menswear&sub=jackets",
          icon: <Shirt size={14} />,
        },
        {
          name: "Sports wear",
          path: "/admin/category?parent=Menswear&sub=sportswear",
          icon: <Shirt size={14} />,
        },
        {
          name: "Sun Glasses",
          path: "/admin/category?parent=Menswear&sub=glasses",
          icon: <GlassWater size={14} />,
        },
        {
          name: "Footwear",
          path: "/admin/category?parent=Menswear&sub=footwear",
          icon: <Footprints size={14} />,
        },
        {
          name: "Watch",
          path: "/admin/category?parent=Menswear&sub=watches",
          icon: <Watch size={14} />,
        },
        {
          name: "Perfume",
          path: "/admin/category?parent=Menswear&sub=perfumes",
          icon: <Wind size={14} />,
        },
        {
          name: "Accessories",
          path: "/admin/category?parent=Menswear&sub=accessories",
          icon: <Wind size={14} />,
        },
      ],
    },
    {
      name: "Womens Wear",
      icon: <Venus size={20} />,
      isDropdown: true,
      subItems: [
        {
          name: "Pants",
          path: "/admin/category?parent=Womenswear&sub=pants",
          icon: <ShoppingBag size={14} />,
        },
        {
          name: "Shirts",
          path: "/admin/category?parent=Womenswear&sub=shirts",
          icon: <Shirt size={14} />,
        },
        {
          name: "T-shirts",
          path: "/admin/category?parent=Womenswear&sub=tshirts",
          icon: <Shirt size={14} />,
        },
        {
          name: "Top",
          path: "/admin/category?parent=Womenswear&sub=tops",
          icon: <Shirt size={14} />,
        },
        {
          name: "Combo",
          path: "/admin/category?parent=Womenswear&sub=combos",
          icon: <Shirt size={14} />,
        },
        {
          name: "Inner wear",
          path: "/admin/category?parent=Womenswear&sub=innerwear",
          icon: <Shirt size={14} />,
        },
        {
          name: "Ethenic Wear",
          path: "/admin/category?parent=Womenswear&sub=ethnicwear",
          icon: <Shirt size={14} />,
        },
        {
          name: "Hand Bags",
          path: "/admin/category?parent=Womenswear&sub=handbags",
          icon: <Shirt size={14} />,
        },
        {
          name: "Sun Glasses",
          path: "/admin/category?parent=Womenswear&sub=glasses",
          icon: <GlassWater size={14} />,
        },
        {
          name: "Footwear",
          path: "/admin/category?parent=Womenswear&sub=footwear",
          icon: <Footprints size={14} />,
        },
        {
          name: "Watch",
          path: "/admin/category?parent=Womenswear&sub=watches",
          icon: <Watch size={14} />,
        },
        {
          name: "Perfume",
          path: "/admin/category?parent=Womenswear&sub=perfumes",
          icon: <Wind size={14} />,
        },
        {
          name: "Jewellery",
          path: "/admin/category?parent=Womenswear&sub=jewellery",
          icon: <Wind size={14} />,
        },
        {
          name: "Accessories",
          path: "/admin/category?parent=Womenswear&sub=accessories",
          icon: <Wind size={14} />,
        },
      ],
    },
    { name: "Tech", path: "/admin/tech", icon: <Layers size={20} /> },
    {
      name: "New Drops",
      path: "/admin/new-drops",
      icon: <TrendingUp size={20} />,
    },
    // FIX: Hero Section Path Updated
    {
      name: "Hero Section",
      path: "/admin/hero",
      icon: <ImageIcon size={20} />,
    },
    {
      name: "Add Promotions",
      path: "/admin/add-promotions",
      icon: <ShoppingBag size={20} />,
    },
    {
      name: "User Leads",
      path: "/admin/leads", // Naya route path
      icon: <Users size={20} />, // Aap koi bhi icon select kar sakte hain
    },
    {
      name: "Bulk Email",
      path: "/admin/bulk-email",
      icon: <Mail size={20} />,
    },
    {
      name: "Campaign History",
      path: "/admin/campaign-history",
      icon: <Watch size={20} />,
    },
  ];

  const handleLogout = async () => {
    await signOut(auth);
    setShowLogoutModal(false);
  };

  return (
    <>
      <style>
        {`
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}
      </style>

      {/* LOGOUT CONFIRMATION MODAL (UNCHANGED UI) */}
      <AnimatePresence>
        {showLogoutModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-[2rem] p-8 shadow-2xl border border-slate-100"
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle size={32} />
                </div>
                <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-900">
                  Ready to <span className="text-red-500">Leave?</span>
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2 mb-8">
                  Clicking terminate will end your current session.
                </p>
                <div className="grid grid-cols-2 gap-3 w-full">
                  <button
                    onClick={() => setShowLogoutModal(false)}
                    className="py-4 rounded-2xl bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleLogout}
                    className="py-4 rounded-2xl bg-red-500 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-200 hover:bg-red-600 transition-all active:scale-95"
                  >
                    Terminate
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MOBILE TOGGLE (UNCHANGED) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-8 left-0 z-[100] bg-slate-900 text-white p-2 rounded-r-xl shadow-lg border-y border-r border-slate-700 active:scale-90"
      >
        {isOpen ? (
          <X size={20} />
        ) : (
          <ChevronRight size={20} className="animate-pulse" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[80] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* SIDEBAR (UNCHANGED UI) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-[90] w-72 h-screen bg-[#fcfcfd] border-r border-slate-200/60 flex flex-col p-6 transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="mb-10 px-2 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="text-xl font-[1000] uppercase tracking-tighter italic text-slate-900 leading-none">
              GOOD<span className="text-orange-500">ONE</span>
            </h1>
          </div>
          <div className="bg-orange-50 p-2 rounded-xl text-orange-500">
            <Sparkles size={16} />
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto overflow-x-hidden ">
          {menuItems.map((item) => {
            const isDropdownOpen = openDropdown === item.name;
            const isActive = currentPath === item.path;

            return (
              <div key={item.name} className="overflow-hidden">
                {item.isDropdown ? (
                  <>
                    <button
                      onClick={() =>
                        setOpenDropdown(isDropdownOpen ? "" : item.name)
                      }
                      className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all ${isDropdownOpen ? "bg-white shadow-sm border border-slate-100" : "text-slate-500 hover:bg-slate-50"}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={
                            isDropdownOpen
                              ? "text-orange-500"
                              : "text-slate-400"
                          }
                        >
                          {item.icon}
                        </span>
                        <span
                          className={`text-[11px] font-black uppercase tracking-widest ${isDropdownOpen ? "text-slate-900" : "text-slate-500"}`}
                        >
                          {item.name}
                        </span>
                      </div>
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${isDropdownOpen ? "rotate-180 text-orange-500" : "text-slate-300"}`}
                      />
                    </button>
                    <AnimatePresence>
                      {isDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-2 ml-4 mr-2 bg-white/50 border border-slate-100 rounded-2xl overflow-hidden p-2 space-y-1"
                        >
                          {item.subItems.map((sub) => (
                            <Link
                              key={sub.name}
                              to={sub.path}
                              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${currentPath === sub.path ? "bg-slate-900 text-white" : "text-slate-400 hover:text-slate-900 hover:bg-white"}`}
                            >
                              {sub.icon} {sub.name}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all ${isActive ? "bg-slate-900 text-white shadow-lg scale-[1.02]" : "text-slate-500 hover:bg-slate-50"}`}
                  >
                    <span
                      className={
                        isActive ? "text-orange-500" : "text-slate-400"
                      }
                    >
                      {item.icon}
                    </span>
                    <span className="text-[11px] font-black uppercase tracking-widest">
                      {item.name}
                    </span>
                  </Link>
                )}
              </div>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-slate-100 pt-6 space-y-4 flex-shrink-0">
          <div className="bg-slate-50 p-3 rounded-2xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-black italic text-xs">
              V
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-900 uppercase tracking-tighter leading-none">
                Admin
              </p>
              <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">
                Vivek Yadav
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-500 transition-colors"
          >
            <LogOut size={18} />
            <span className="text-[11px] font-black uppercase tracking-widest italic">
              Logout
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
