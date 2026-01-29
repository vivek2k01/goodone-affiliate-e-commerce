import React, { useState, useEffect } from "react";
import { rtdb } from "../firebaseConfig";
import { ref, onValue, push, set, serverTimestamp } from "firebase/database";
import emailjs from "@emailjs/browser";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Loader2,
  Mail,
  Image as ImageIcon,
  Link as LinkIcon,
  Tag,
  Type,
  CheckCircle2,
  X,
} from "lucide-react";

const SERVICE_ID = "service_2nmh1mp";
const TEMPLATE_ID = "template_jhehn6d";
const PUBLIC_KEY = "8iuSWxKFINiPhOBJO";

const BulkEmailSender = () => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ sent: 0, total: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false); // ✅ Modal State

  const [formData, setFormData] = useState({
    subject: "",
    offerTitle: "",
    imgUrl: "",
    buyLink: "",
    buttonText: "SHOP NOW",
    message: "",
  });

  useEffect(() => {
    const userRef = ref(rtdb, "userLeads");
    onValue(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const emailList = Object.values(data)
          .map((user) => user.email?.toString().trim())
          .filter(
            (email) => email && email.includes("@") && email.includes("."),
          );
        setEmails([...new Set(emailList)]);
      }
    });
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const sendBulkEmail = async (e) => {
    e.preventDefault();
    if (emails.length === 0) return;

    setLoading(true);
    let successCount = 0;

    for (const email of emails) {
      try {
        await emailjs.send(
          SERVICE_ID,
          TEMPLATE_ID,
          {
            to_email: email,
            subject: formData.subject,
            message: formData.message,
            img_url: formData.imgUrl,
            offer_title: formData.offerTitle,
            buy_link: formData.buyLink,
            button_text: formData.buttonText,
          },
          PUBLIC_KEY,
        );
        successCount++;
        setStatus({ sent: successCount, total: emails.length });
      } catch (err) {
        console.error("Failed to send to:", email);
      }
    }

    try {
      const historyRef = ref(rtdb, "campaignHistory");
      const newCampaignRef = push(historyRef);
      await set(newCampaignRef, {
        ...formData,
        totalSent: successCount,
        sentAt: serverTimestamp(),
        timestampLabel: new Date().toLocaleString(),
      });
    } catch (error) {
      console.error("Error saving history:", error);
    }

    setLoading(false);
    setIsModalOpen(true); // ✅ Success hone par Modal kholo
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData({
      subject: "",
      offerTitle: "",
      imgUrl: "",
      buyLink: "",
      buttonText: "SHOP NOW",
      message: "",
    });
    setStatus({ sent: 0, total: 0 });
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4">
      {/* --- SUCCESS MODAL --- */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-sm rounded-[2rem] p-8 text-center shadow-2xl relative overflow-hidden"
            >
              <button
                onClick={closeModal}
                className="absolute right-5 top-5 text-slate-300 hover:text-slate-900 transition-colors"
              >
                <X size={20} />
              </button>

              <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} strokeWidth={2.5} />
              </div>

              <h3 className="text-xl font-black text-slate-900 uppercase italic leading-tight">
                Campaign <br /> Launched!
              </h3>
              <p className="text-slate-400 text-[11px] font-bold uppercase tracking-widest mt-2">
                Transmission Successful
              </p>

              <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-4 rounded-2xl">
                  <p className="text-[10px] font-black text-slate-400 uppercase">
                    Emails Sent
                  </p>
                  <p className="text-2xl font-black text-slate-900 italic">
                    {status.sent}
                  </p>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl">
                  <p className="text-[10px] font-black text-slate-400 uppercase">
                    Leads Reach
                  </p>
                  <p className="text-2xl font-black text-slate-900 italic">
                    100%
                  </p>
                </div>
              </div>

              <button
                onClick={closeModal}
                className="w-full mt-8 bg-orange-500 text-white py-4 rounded-2xl font-black uppercase italic tracking-wider text-[11px] shadow-lg shadow-orange-500/30 hover:bg-orange-600 transition-all active:scale-95"
              >
                Continue Protocol
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-xl bg-white rounded-[1.5rem] md:rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden font-sans">
        {/* Header */}
        <div className="bg-slate-900 p-5 md:p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-500 rounded-lg shadow-lg shadow-orange-500/20">
              <Mail size={18} />
            </div>
            <div>
              <h2 className="font-black uppercase tracking-tighter text-base md:text-lg leading-none">
                Campaign Pro
              </h2>
              <p className="text-[9px] text-slate-400 font-bold uppercase mt-1 tracking-widest">
                {emails.length} Leads Active
              </p>
            </div>
          </div>
          {loading && (
            <div className="flex items-center gap-2 bg-orange-500/20 px-3 py-1 rounded-full border border-orange-500/30 text-orange-400 font-bold text-[10px]">
              <Loader2 size={12} className="animate-spin" />
              {status.sent}/{status.total}
            </div>
          )}
        </div>

        <form onSubmit={sendBulkEmail} className="p-5 md:p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase ml-1 tracking-wider">
              Subject Line
            </label>
            <input
              name="subject"
              type="text"
              placeholder="Campaign Subject"
              onChange={handleChange}
              value={formData.subject}
              className="w-full p-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-orange-500 font-bold text-sm text-slate-900"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase ml-1">
                Offer Label
              </label>
              <div className="relative">
                <Tag
                  className="absolute left-3 top-3 text-slate-300"
                  size={14}
                />
                <input
                  name="offerTitle"
                  type="text"
                  placeholder="FLASH SALE"
                  onChange={handleChange}
                  value={formData.offerTitle}
                  className="w-full p-2.5 pl-9 bg-slate-50 rounded-xl border-none text-xs text-slate-900"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase ml-1">
                Banner Image URL
              </label>
              <div className="relative">
                <ImageIcon
                  className="absolute left-3 top-3 text-slate-300"
                  size={14}
                />
                <input
                  name="imgUrl"
                  type="text"
                  placeholder="https://..."
                  onChange={handleChange}
                  value={formData.imgUrl}
                  className="w-full p-2.5 pl-9 bg-slate-50 rounded-xl border-none text-xs text-slate-900"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase ml-1">
                Buy/Redirect Link
              </label>
              <div className="relative">
                <LinkIcon
                  className="absolute left-3 top-3 text-slate-300"
                  size={14}
                />
                <input
                  name="buyLink"
                  type="text"
                  placeholder="Product Link"
                  onChange={handleChange}
                  value={formData.buyLink}
                  className="w-full p-2.5 pl-9 bg-slate-50 rounded-xl border-none text-xs text-blue-500 font-medium"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase ml-1">
                Button Text
              </label>
              <div className="relative">
                <Type
                  className="absolute left-3 top-3 text-slate-300"
                  size={14}
                />
                <input
                  name="buttonText"
                  type="text"
                  placeholder="SHOP NOW"
                  onChange={handleChange}
                  value={formData.buttonText}
                  className="w-full p-2.5 pl-9 bg-slate-50 rounded-xl border-none text-xs font-bold uppercase text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase ml-1">
              Message Body
            </label>
            <textarea
              name="message"
              rows="4"
              placeholder="Main email message..."
              onChange={handleChange}
              value={formData.message}
              className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-orange-500 text-sm text-slate-900"
              required
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 text-white p-4 rounded-xl font-black uppercase tracking-[0.25em] text-[10px] shadow-xl hover:bg-orange-500 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={14} />
            )}
            {loading ? "TRANSMITTING..." : "LAUNCH CAMPAIGN"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BulkEmailSender;
