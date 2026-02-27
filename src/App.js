import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebaseConfig";

// Components
import SplashScreen from "./components/SplashScreen"; // Import your Splash Screen
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import LeadModal from "./components/LeadModal";

// Pages & Admin Imports (Shortened for brevity)
import Home from "./Users/pages/Home";
import Menswear from "./Users/pages/Mans/Menswear";
import Womenswear from "./Users/pages/Womans/Womenswear";
import NewDrops from "./Users/pages/NewDrops";
import ProductDetails from "./components/ProductPage";
import AdminLayout from "./Admin/AdminLayout";
import AddProduct from "./Admin/AddProduct";
import AdminNewDrops from "./Admin/AdminNewDrops";
import EditProduct from "./Admin/EditProduct";
import AdminTech from "./Admin/AdminTech";
import AdminDynamicCategory from "./Admin/AdminDynamicCategory";
import AdminDashboard from "./Admin/AdminDashboard";
import AdminLogin from "./Admin/AdminLogin";
import Tech from "./Users/pages/Tech";
import AdminHero from "./Admin/AdminHero";
import PrivacyPolicy from "./components/PrivacyPolicy";
import Returns from "./components/Returns";
import Contact from "./components/Contact";
import UserLeads from "./Admin/UserLeads";
import AddPromotion from "./Admin/AddPromotion";
import BulkEmailSender from "./Admin/BulkEmailSender";
import CampaignHistory from "./Admin/CampaignHistory";
import AdminBill from "./Admin/AdminBill";

const ProtectedRoute = ({ children, user }) => {
  if (!user) return <Navigate to="/adminlogin" replace />;
  return children;
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true); 
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false); 
    });
    return () => unsubscribe();
  }, []);

  // --- HIDE NAVBAR/FOOTER LOGIC ---
  const isAdminPath = location.pathname.startsWith("/admin");
  const isLoginPage = location.pathname === "/adminlogin";
  const hideLayout = isAdminPath || isLoginPage;

  // Jab tak Splash screen khatam nahi hoti, kuch aur mat dikhao
  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  // Splash khatam hone ke baad agar Firebase loading hai, toh chota loader dikhao
  if (loading)
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 font-black italic uppercase tracking-tighter text-slate-400">Verifying Admin...</p>
      </div>
    );

  return (
    <>
      <ScrollToTop />

      {!hideLayout && <Navbar />}

      <LeadModal />

      <Routes>
        {/* User Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/mens" element={<Menswear />} />
        <Route path="/womens" element={<Womenswear />} />
        <Route path="/newdrops" element={<NewDrops />} />
        <Route path="/tech" element={<Tech />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/returns" element={<Returns />} />
        <Route path="/contact-us" element={<Contact />} />

        {/* Login Page */}
        <Route
          path="/adminlogin"
          element={!user ? <AdminLogin /> : <Navigate to="/admin/dashboard" />}
        />

        {/* Admin Routes with Protected Wrapper */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute user={user}>
              <AdminLayout>
                <Routes>
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="add-product" element={<AddProduct />} />
                  <Route path="new-drops" element={<AdminNewDrops />} />
                  <Route path="tech" element={<AdminTech />} />
                  <Route path="category" element={<AdminDynamicCategory />} />
                  <Route path="edit-product" element={<EditProduct />} />
                  <Route path="hero" element={<AdminHero />} />
                  <Route path="leads" element={<UserLeads />} />
                  <Route path="add-promotions" element={<AddPromotion />} />
                  <Route path="bulk-email" element={<BulkEmailSender />} />
                  <Route path="campaign-history" element={<CampaignHistory />} />
                  <Route path="bill" element={<AdminBill/>}/>
                </Routes>
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* 404 Page */}
        <Route
          path="*"
          element={
            <div className="h-screen flex items-center justify-center bg-[#050505] text-white">
              <h1 className="text-3xl font-black italic uppercase tracking-widest text-center px-4">
                404 // Page Not Found
              </h1>
            </div>
          }
        />
      </Routes>

      {!hideLayout && <Footer />}
    </>
  );
}

export default App;