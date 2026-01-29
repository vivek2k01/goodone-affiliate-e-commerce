import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { rtdb } from "../firebaseConfig";
import { ref, onValue } from "firebase/database";
import {
  LayoutDashboard,
  PlusCircle,
  Smartphone,
  Shirt,
  Zap,
  Package,
  ChevronRight,
  TrendingUp,
  MoreVertical,
  ExternalLink,
} from "lucide-react";
import { motion } from "framer-motion";
import SplashScreen from "../components/SplashScreen";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ newdrop: 0, tech: 0, man: 0, women: 0 });
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const paths = {
      // newdrop: "products/NewDrop",
      tech: "products/Tech",
      man: "products/Menswear",
      women: "products/Womenswear",
    };

    const fetchAll = () => {
      setLoading(true);
      let productCollector = [];
      let categoriesProcessed = 0;

      Object.entries(paths).forEach(([key, path]) => {
        const categoryRef = ref(rtdb, path);

        onValue(categoryRef, (snapshot) => {
          const data = snapshot.val();
          let count = 0;

          if (data) {
            const deepScan = (obj, currentPath, parentKey) => {
              Object.entries(obj).forEach(([id, value]) => {
                if (value && typeof value === "object") {
                  if (value.name) {
                    // Product found
                    count++;
                    // Logic to create path like WOMEN-TOP
                    const subCat = currentPath.split("/").pop();
                    const displayPath =
                      parentKey === "man" || parentKey === "women"
                        ? `${parentKey.toUpperCase()}-${subCat.toUpperCase()}`
                        : parentKey.toUpperCase();

                    productCollector.push({
                      id,
                      ...value,
                      categoryNode: key,
                      categoryDisplayName: displayPath,
                    });
                  } else {
                    // Sub-folder found
                    deepScan(value, `${currentPath}/${id}`, parentKey);
                  }
                }
              });
            };
            deepScan(data, path, key);
          }

          setStats((prev) => ({ ...prev, [key]: count }));
          categoriesProcessed++;

          if (categoriesProcessed === Object.keys(paths).length) {
            const sorted = [...productCollector].sort(
              (a, b) => (b.createdAt || 0) - (a.createdAt || 0),
            );
            setAllProducts(sorted.slice(0, 5));
            setLoading(false);
          }
        });
      });
    };

    fetchAll();
  }, []);

  const categories = [
    {
      title: "New Drops",
      icon: <Zap size={22} />,
      path: "/admin/new-drops",
      node: "newdrop",
      color: "bg-orange-500",
      active: true,
    },
    {
      title: "Tech Zone",
      icon: <Smartphone size={22} />,
      path: "/admin/tech",
      node: "tech",
      color: "bg-blue-600",
      active: true,
    },
    {
      title: "Menswear",
      icon: <Shirt size={22} />,
      node: "man",
      color: "bg-neutral-900",
      active: false,
    },
    {
      title: "Womenswear",
      icon: <Shirt size={22} />,
      node: "women",
      color: "bg-pink-500",
      active: false,
    },
  ];

  const QuickInsights = [
    { name: "Customers", path: "/admin/leads" },
    { name: "Analytics", path: "/admin/analytics" },
    { name: "Campaign History", path: "/admin/campaign-history" },
  ];

  const [showSplash, setShowSplash] = useState(() => {
    return localStorage.getItem("showAdminSplash") === "true";
  });

  const handleSplashFinish = () => {
    setShowSplash(false);
    localStorage.removeItem("showAdminSplash"); 
  };

  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  return (
    <div className="min-h-screen bg-[#F3F4F6] font-sans pb-10">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-black p-2 rounded-xl">
              <LayoutDashboard className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-black uppercase italic tracking-tighter">
              Admin<span className="text-orange-500">Panel</span>
            </h1>
          </div>

          <button
            onClick={() => navigate("/admin/add-product?node=newdrop")}
            className="w-full md:w-auto flex justify-center items-center gap-2 bg-black text-white px-5 py-2.5 rounded-xl text-[11px] font-black uppercase hover:bg-orange-500 transition-all shadow-lg active:scale-95"
          >
            <PlusCircle size={16} /> Quick Drop
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8">
        {/* Category Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-10">
          {categories.map((cat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm transition-all"
            >
              <div className="flex justify-between items-start mb-6">
                <div
                  className={`${cat.color} p-3 rounded-2xl text-white shadow-lg`}
                >
                  {cat.icon}
                </div>
                {cat.active && (
                  <button
                    onClick={() => navigate(cat.path)}
                    className="text-gray-300 hover:text-black transition-colors"
                  >
                    <ExternalLink size={18} />
                  </button>
                )}
              </div>
              <h3 className="text-sm font-black uppercase text-gray-400 mb-1">
                {cat.title}
              </h3>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-black italic">
                  {stats[cat.node]}
                </span>
                <span className="text-[10px] font-bold text-gray-400 uppercase mb-1.5">
                  Products
                </span>
              </div>
              <div className="mt-6 flex gap-2 h-10">
                {cat.active ? (
                  <button
                    onClick={() =>
                      navigate(`/admin/add-product?node=${cat.node}`)
                    }
                    className="flex-1 bg-gray-50 hover:bg-black hover:text-white py-3 rounded-xl text-[9px] font-black uppercase transition-all"
                  >
                    Add Item
                  </button>
                ) : (
                  <div className="flex-1 bg-transparent border border-dashed border-gray-100 rounded-xl flex items-center justify-center">
                    <span className="text-[8px] font-bold text-gray-300 uppercase tracking-widest">
                      View Only Mode
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center">
              <h3 className="font-black uppercase italic flex items-center gap-2">
                <Package className="text-orange-500" size={18} /> Recent Drops
              </h3>
            </div>
            <div className="overflow-x-auto text-sm">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50/50">
                    <th className="p-4 text-[10px] font-black uppercase text-gray-400">
                      Product
                    </th>
                    <th className="p-4 text-[10px] font-black uppercase text-gray-400">
                      Node
                    </th>
                    <th className="p-4 text-[10px] font-black uppercase text-gray-400">
                      Price
                    </th>
                    <th className="p-4 text-[10px] font-black uppercase text-gray-400">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="p-10 text-center text-[10px] font-black text-gray-400 uppercase"
                      >
                        Fetching...
                      </td>
                    </tr>
                  ) : (
                    allProducts.map((prod, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="p-4 flex items-center gap-3">
                          <img
                            src={prod.img}
                            className="w-9 h-9 rounded-lg object-cover bg-gray-100"
                            alt=""
                          />
                          <span className="font-black uppercase text-[11px] truncate w-32">
                            {prod.name}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="text-[9px] font-bold uppercase text-orange-600 bg-orange-50 px-2 py-1 rounded-md border border-orange-100">
                            {prod.categoryDisplayName}
                          </span>
                        </td>
                        <td className="p-4 font-black italic">₹{prod.price}</td>
                        <td className="p-4 text-right">
                          <MoreVertical
                            size={14}
                            className="text-gray-300 cursor-pointer"
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-black rounded-[2.5rem] p-8 text-white relative overflow-hidden">
              <TrendingUp className="absolute -right-2 -top-2 text-white/5 w-24 h-24" />
              <p className="text-[10px] font-black uppercase text-gray-500 mb-2">
                Total Stock
              </p>
              <h4 className="text-5xl font-black italic leading-none">
                {Object.values(stats).reduce((a, b) => a + b, 0)}
              </h4>
            </div>
            <div className="bg-white rounded-[2.5rem] p-6 border border-gray-100 shadow-sm">
              <h4 className="font-black uppercase italic text-xs mb-4">
                Quick Insights
              </h4>
              <div className="space-y-2">
                {QuickInsights.map((link) => (
                  <Link
                    key={link.name} // Link name unique hona chahiye
                    to={link.path || "#"}
                    className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl cursor-pointer hover:bg-black hover:text-white transition-all group no-underline text-slate-900"
                  >
                    <span className="text-[10px] font-black uppercase">
                      {link.name}
                    </span>
                    <ChevronRight
                      size={14}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
