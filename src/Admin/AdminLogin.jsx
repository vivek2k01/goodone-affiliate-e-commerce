import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { auth } from "../firebaseConfig"; 
import { signInWithEmailAndPassword } from "firebase/auth";

import { 
  Lock, Mail, Eye, EyeOff, LayoutDashboard, 
  ShieldCheck, XCircle 
} from "lucide-react";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); 
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(""); // Purana error saaf karne ke liye

    try {
      await signInWithEmailAndPassword(auth, email, password);
      
      // ✅ Step 1: localStorage set karo Dashboard ko batane ke liye
      localStorage.setItem("showAdminSplash", "true");
      
      // ✅ Step 2: Turant Dashboard par bhejo (Splash wahan chalega)
      navigate("/admin/dashboard");
    } catch (err) {
      setLoading(false);
      // Friendly Error Messages
      if (err.code === "auth/invalid-credential") {
        setError("Invalid Identifier or Security Key.");
      } else {
        setError("Access Denied: Connection unstable.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-4 font-sans text-slate-900">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full"
      >
        {/* Logo Section */}
        <div className="text-center mb-6">
          <div className="inline-flex bg-black p-4 rounded-[2rem] shadow-2xl mb-4 border-4 border-white">
            <ShieldCheck className="text-orange-500" size={40} />
          </div>
          <h1 className="text-3xl font-[1000] uppercase italic tracking-tighter text-black">
            ADMIN<span className="text-orange-500">ACCESS</span>
          </h1>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">
            Dynamic Authentication Protocol Active
          </p>
        </div>

        {/* Error Alert */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-4 overflow-hidden"
            >
              <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600">
                <XCircle size={18} className="shrink-0" />
                <span className="text-[11px] font-black uppercase tracking-tight">{error}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form Card */}
        <div className="bg-white rounded-[3rem] p-8 md:p-10 shadow-sm border border-gray-100">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="text-[10px] font-black uppercase text-gray-400 ml-2 mb-2 block tracking-widest">
                Admin Identifier
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@store.com"
                  className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-orange-500 transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black uppercase text-gray-400 ml-2 mb-2 block tracking-widest">
                Security Key
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-12 text-sm font-bold focus:ring-2 focus:ring-orange-500 transition-all outline-none"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase italic tracking-wider shadow-xl hover:bg-orange-600 transition-all active:scale-95 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Authorize Session <LayoutDashboard size={18}/></>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-50 text-center">
            <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest leading-loose">
              Authorized Personnel Only <br/>
              Session Encryption: AES-256 BIT
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;