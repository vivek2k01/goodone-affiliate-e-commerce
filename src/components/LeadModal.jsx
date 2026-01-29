import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { rtdb } from "../firebaseConfig";
import { ref, push } from "firebase/database";

const LeadModal = ({ isOpen, onClose, onShowProduct }) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: "", contact: "", city: "" });
  const [error, setError] = useState(""); // Error message state

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); // Reset error

    // --- WHATSAPP NUMBER VALIDATION ---
    // Ye check karega ki number 10 digit ka ho aur 6, 7, 8, ya 9 se shuru ho
    const phoneRegex = /^[6-9]\d{9}$/;
    
    if (!phoneRegex.test(formData.contact)) {
      setError("Please enter a valid 10-digit WhatsApp number.");
      return;
    }

    try {
      await push(ref(rtdb, "userLeads"), { ...formData, timestamp: Date.now() });
      localStorage.setItem("v2_captured", "true");
      setSubmitted(true);
      setTimeout(() => {
        onClose();
        onShowProduct();
      }, 1200);
    } catch (err) { console.error(err); }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose} className="absolute inset-0 bg-black/50 backdrop-blur-sm" 
        />

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="relative bg-white w-full max-w-[360px] rounded-3xl p-8 shadow-2xl"
        >
          <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-black transition-colors">
            <X size={20} />
          </button>

          {!submitted ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 tracking-tight">Enter Details</h2>
                <p className="text-sm text-gray-500 mt-1">Fill this to get the purchase link</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <input 
                  required type="text" placeholder="Your Name" 
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl p-4 text-sm outline-none focus:bg-white focus:border-orange-500 transition-all font-semibold"
                  onChange={(e)=>setFormData({...formData, name:e.target.value})} 
                />
                <input 
                  required type="text" placeholder="City" 
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl p-4 text-sm outline-none focus:bg-white focus:border-orange-500 transition-all font-semibold"
                  onChange={(e)=>setFormData({...formData, city:e.target.value})} 
                />

                <input 
                  required type="email" placeholder="Email" 
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl p-4 text-sm outline-none focus:bg-white focus:border-orange-500 transition-all font-semibold"
                  onChange={(e)=>setFormData({...formData, email:e.target.value})} 
                />
                
                <div className="space-y-1">
                  <input 
                    required 
                    type="tel" 
                    maxLength="10"
                    placeholder="Number " 
                    className={`w-full bg-gray-50 border ${error ? 'border-red-500' : 'border-gray-100'} rounded-xl p-4 text-sm outline-none focus:bg-white focus:border-orange-500 transition-all font-semibold`}
                    onChange={(e)=>setFormData({...formData, contact:e.target.value})} 
                  />
                  {error && <p className="text-[10px] text-red-500 font-bold ml-2 uppercase tracking-wider">{error}</p>}
                </div>

                <button 
                  type="submit"
                  className="w-full bg-black text-white py-4 rounded-xl font-bold text-sm hover:bg-orange-600 shadow-lg shadow-black/10 active:scale-95 transition-transform"
                >
                  Shop Now
                </button>
              </form>
            </div>
          ) : (
            <div className="py-10 text-center space-y-3">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">✓</div>
              <h3 className="text-lg font-bold text-gray-900">Thank You!</h3>
              <p className="text-sm text-gray-500 italic">Redirecting to product store...</p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default LeadModal;