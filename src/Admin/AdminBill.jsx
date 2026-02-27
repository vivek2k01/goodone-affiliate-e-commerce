import { useState, useEffect, useMemo } from "react";
import {
  IndianRupee,
  Plus,
  Search,
  PackageSearch,
  Zap,
  FileText,
  Calendar,
  TrendingUp,
  SearchX,
  X,
  Trash2,
  User,
  Phone,
  MapPin,
  Mail,
  Eye,
  Edit3,
  Loader2,
  Tag,
  Download,
  Filter,
  Settings,
  Send,
  CreditCard,
  MessageCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { rtdb } from "../firebaseConfig";
import {
  ref,
  onValue,
  push,
  set,
  update,
  remove,
  get,
} from "firebase/database";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { QRCodeCanvas } from "qrcode.react";

const AdminBill = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingBillId, setEditingBillId] = useState(null);
  const [paymentMode, setPaymentMode] = useState("CASH");
  const [activeTab, setActiveTab] = useState("offers");
  const [upiInput, setUpiInput] = useState("");
  const [dbUpiId, setDbUpiId] = useState("");

  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });
  const [confirmModal, setConfirmModal] = useState({ show: false, id: null });
  const isValidUpi = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(upiInput);

  // Ek simple function notification dikhane ke liye
  const showToast = (msg, type = "success") => {
    setNotification({ show: true, message: msg, type });
    setTimeout(
      () => setNotification({ show: false, message: "", type: "" }),
      3000,
    );
  };

  const [dbOffers, setDbOffers] = useState([]);
  const [newOfferInput, setNewOfferInput] = useState({
    label: "",
    type: "percent",
    value: 0,
  });

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  const [filterMonth, setFilterMonth] = useState(
    currentMonth.toString().padStart(2, "0"),
  );
  const [filterYear, setFilterYear] = useState(currentYear.toString());

  const [customerData, setCustomerData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });
  const [items, setItems] = useState([
    { id: Date.now(), name: "", price: "", qty: 1 },
  ]);
  const [billMeta, setBillMeta] = useState({ number: "", date: "", time: "" });
  const [offer, setOffer] = useState({ type: "none", value: 0 });

  useEffect(() => {
    const upiRef = ref(rtdb, "settings/upiId");

    // onValue listener data fetch karta hai
    const unsubscribe = onValue(upiRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setDbUpiId(data);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchUpi = async () => {
      try {
        const upiRef = ref(rtdb, "settings/upiId");
        const snapshot = await get(upiRef);

        if (snapshot.exists()) {
          const upi = snapshot.val();
          setUpiInput(upi);
          setDbUpiId(upi);
        }
      } catch (error) {
        console.error("Error fetching UPI:", error);
      }
    };

    fetchUpi();
  }, []);


  useEffect(() => {
    const billsRef = ref(rtdb, "invoices");

    const unsubscribe = onValue(billsRef, (snapshot) => {
      const data = snapshot.val();

      if (data) {
        const list = Object.keys(data).map((id) => ({
          id,
          ...data[id],
        }));

        // 🔥 DUPLICATE REMOVE FIXF
        const uniqueList = Array.from(
          new Map(list.map((item) => [item.id, item])).values(),
        );

        setBills([...uniqueList].reverse());
      } else {
        setBills([]);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const offersRef = ref(rtdb, "offers");

    const unsubscribe = onValue(offersRef, (snapshot) => {
      const data = snapshot.val();

      if (data) {
        const list = Object.keys(data).map((id) => ({
          id,
          ...data[id],
        }));

        // 🔥 Duplicate protection (optional but safe)
        const unique = Array.from(
          new Map(list.map((item) => [item.id, item])).values(),
        );

        setDbOffers(unique);
      } else {
        setDbOffers([]);
      }
    });

    // 🔥 Cleanup important
    return () => unsubscribe();
  }, []);

  const updateUpiId = async () => {
    if (!isValidUpi) return;

    try {
      await set(ref(rtdb, "settings/upiId"), upiInput);

      setDbUpiId(upiInput); 
      showToast("UPI ID Updated Successfully!", "success");
    } catch (error) {
      console.error(error);
    }
  };

  const addNewOffer = async () => {
    if (!newOfferInput.label || !newOfferInput.value) {
      showToast("Kindly fill offer details!", "error");
      return;
    }

    try {
      await push(ref(rtdb, "offers"), newOfferInput);
      showToast("Offer successfully added! ✨", "success");
      setNewOfferInput({ label: "", type: "percent", value: 0 });
    } catch (error) {
      showToast("Something went wrong: " + error.message, "error");
    }
  };

  const deleteOffer = (id) => {
    setConfirmModal({ show: true, id: id });
  };

  const confirmDelete = async () => {
    if (confirmModal.id) {
      try {
        await remove(ref(rtdb, `offers/${confirmModal.id}`));
        showToast("Offer deleted successfully! 🗑️", "success");
      } catch (error) {
        showToast("Failed to delete offer: " + error.message, "error");
      } finally {
        // Modal band karo aur ID clear karo
        setConfirmModal({ show: false, id: null });
      }
    }
  };

  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      const [day, month, year] = b.date.split("/");
      const matchesDate = month === filterMonth && year === filterYear;
      const matchesSearch =
        b.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.phone?.includes(searchTerm);
      return matchesDate && matchesSearch;
    });
  }, [bills, filterMonth, filterYear, searchTerm]);

  const totalRevenue = useMemo(() => {
    return filteredBills.reduce((acc, b) => acc + Number(b.amount || 0), 0);
  }, [filteredBills]);

  // --- COMPLETE PDF GENERATION LOGIC ---
  const generatePDF = (bill) => {
    if (!bill) return showToast("Bill data is missing!", "error");

    try {
      const doc = new jsPDF("p", "mm", "a4");
      const primaryColor = [31, 41, 55];
      const accentColor = [249, 115, 22];
      const successColor = [34, 197, 94];

      // --- 1. PREMIUM HEADER BAR ---
      doc.setFillColor(...primaryColor);
      doc.rect(0, 0, 210, 45, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(28);
      doc.setTextColor(255, 255, 255);
      doc.text("INVOICE", 15, 25);
      doc.setFontSize(12);
      doc.setTextColor(255, 255, 255);
      doc.text("Tikapur Tahbarpur Azamgarh", 15, 30);

      doc.setFontSize(10);
      doc.setTextColor(200, 200, 200);
      doc.setFont("helvetica", "normal");
      doc.text("GOOD ONE RETAIL STORE", 195, 20, { align: "right" });
      doc.text("Premium Clothing & Footwear Hub", 195, 25, { align: "right" });
      doc.text("+91 8770289281 | yadavranjana845@gmail.com", 195, 30, {
        align: "right",
      });

      // --- 2. FLOATING INFO CARD ---
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(230, 230, 230);
      doc.roundedRect(15, 35, 180, 35, 3, 3, "FD");

      // Left Side: Customer
      doc.setTextColor(100);
      doc.setFontSize(8);
      doc.text("BILLED TO", 25, 45);
      doc.setTextColor(...primaryColor);
      doc.setFontSize(11);
      doc.setFont(undefined, "bold");
      doc.text(
        `Name: ${bill.customerName?.toUpperCase() || "CASH CUSTOMER"}`,
        25,
        52,
      );
      doc.setFontSize(9);
      doc.setFont(undefined, "normal");
      doc.text(`Contact: ${bill.phone || "N/A"}`, 25, 58);
      const titleCaseAddress = bill.address
        ? bill.address
            .split(" ")
            .map(
              (word) =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
            )
            .join(" ")
        : "N/A";

      doc.text(`Add: ${titleCaseAddress}`, 25, 63, { maxWidth: 60 });

      // Right Side: Bill Details
      doc.setTextColor(100);
      doc.setFontSize(8);
      doc.text("INVOICE DETAILS", 130, 45);
      doc.setTextColor(...primaryColor);
      doc.setFontSize(9);
      doc.text(`Number: #${bill.billNumber || "000"}`, 130, 52);
      doc.text(`Date: ${bill.date || "N/A"}`, 130, 58);
      doc.text(`Time: ${bill.time || ""}`, 130, 63);

      // --- 3. ITEMS TABLE (Clean Modern Style) ---
      const itemsArray = Array.isArray(bill.items)
        ? bill.items
        : Object.values(bill.items || {});
      const tableRows = itemsArray.map((item, index) => [
        index + 1,
        (item.name || "Item").toUpperCase(),
        item.qty || 0,
        `Rs. ${Number(item.price || 0).toFixed(2)}`,
        `Rs. ${(Number(item.price || 0) * Number(item.qty || 0)).toFixed(2)}`,
      ]);

      autoTable(doc, {
        startY: 80,
        head: [["SNO", "ITEM DESCRIPTION", "QTY", "PRICE", "TOTAL"]],
        body: tableRows,
        margin: { left: 15, right: 15 },
        theme: "grid",
        headStyles: {
          fillColor: primaryColor,
          textColor: [255, 255, 255],
          fontStyle: "bold",
          halign: "center",
          cellPadding: 4,
        },
        styles: { fontSize: 9, cellPadding: 4 },
        columnStyles: {
          0: { halign: "center", cellWidth: 15 },
          1: { cellWidth: 80 },
          2: { halign: "center" },
          3: { halign: "right" },
          4: { halign: "right", fontStyle: "bold" },
        },
      });

      // --- 4. SUMMARY & PAID STAMP ---
      let finalY = doc.lastAutoTable.finalY + 15;

      // "PAID" Stamp Design
      doc.setDrawColor(...successColor);
      doc.setLineWidth(1);
      doc.roundedRect(20, finalY, 40, 15, 2, 2, "D");

      // Stamp Text
      doc.setFontSize(14);
      doc.setTextColor(...successColor);
      doc.setFont(undefined, "bold");
      doc.text("PAID", 40, finalY + 10, { align: "center", angle: 5 });

      // --- SUMMARY SECTION CONFIG ---
      const summaryX = 130;
      const valueX = 195;
      const rowHeight = 7;
      doc.setFontSize(10);

      // 1. Subtotal
      doc.setFont(undefined, "normal");
      doc.setTextColor(100);
      doc.text("Subtotal", summaryX, finalY + 5);
      doc.setTextColor(...primaryColor);
      doc.text(
        `Rs. ${(Number(bill.subTotal) || 0).toFixed(2)}`,
        valueX,
        finalY + 5,
        { align: "right" },
      );

      // Discount Section (Title Case Label + Value)
      if (bill.offer && bill.offer.type !== "none") {
        finalY += rowHeight;

        // 1. Suffix taiyar karein
        const valText =
          bill.offer.type === "percent"
            ? `${bill.offer.value}%`
            : `Rs.${bill.offer.value}`;

        // 2. Title Case Helper: Har word ka pehla letter Capital karega
        const formatLabel = (str) => {
          if (!str) return "";
          return str
            .toLowerCase()
            .split(" ")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
        };

        // 3. Display Name taiyar karein
        const offerDisplay = bill.offer.label
          ? `${formatLabel(bill.offer.label)} (${valText})`
          : `Discount (${valText})`;

        doc.setFont(undefined, "normal");
        doc.setTextColor(...accentColor);

        // Font size ko standard (10) rakhein taaki baaki rows se match kare
        doc.setFontSize(10);
        doc.text(offerDisplay, summaryX, finalY + 5);

        const discAmt =
          bill.offer.type === "percent"
            ? (Number(bill.subTotal) * Number(bill.offer.value)) / 100
            : Number(bill.offer.value);

        doc.text(`- Rs. ${discAmt.toFixed(2)}`, valueX, finalY + 5, {
          align: "right",
        });
      }

      // 3. Payment Mode
      finalY += rowHeight;
      doc.setFont(undefined, "normal");
      doc.setTextColor(100);
      doc.text("Payment Mode", summaryX, finalY + 5);
      doc.setTextColor(...primaryColor);
      doc.text(`${bill.paymentMode || "CASH"}`, valueX, finalY + 5, {
        align: "right",
      });

      // --- GRAND TOTAL BOX ---
      finalY += 12;
      doc.setFillColor(...accentColor);
      doc.roundedRect(125, finalY, 75, 12, 2, 2, "F");

      doc.setTextColor(255);
      doc.setFontSize(12);
      doc.setFont(undefined, "bold");
      doc.text("GRAND TOTAL", 130, finalY + 8);
      // Decimal fix to 2 digits
      doc.text(
        `Rs. ${(Number(bill.amount) || 0).toFixed(2)}`,
        190,
        finalY + 8,
        { align: "right" },
      );

      // --- 5. MODERN FOOTER ---
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.setFont(undefined, "normal");
      doc.text("Thank you for your purchase!", 105, 280, { align: "center" });
      doc.text(
        "This is a computer-generated invoice and does not require a signature.",
        105,
        285,
        { align: "center" },
      );

      // Bottom Accent Line
      doc.setFillColor(...accentColor);
      doc.rect(0, 292, 210, 5, "F");

      doc.save(`Invoice_${bill.billNumber}.pdf`);
    } catch (error) {
      console.error("PDF UI Error:", error);
      alert("Error: " + error.message);
    }
  };

  // --- WHATSAPP SEND LOGIC ---
  const sendWhatsApp = (bill) => {
    if (!bill) return showToast("Bill data is missing!", "error");

    // 1. Items ki list taiyar karna
    const itemsList = Array.isArray(bill.items)
      ? bill.items
      : Object.values(bill.items || {});

    const formattedItems = itemsList
      .map(
        (item) =>
          `▪️ ${item.name.toUpperCase()} (x${item.qty}) - ₹${Number(item.price * item.qty).toFixed(2)}`,
      )
      .join("\n");

    // 2. Offer/Discount text (agar ho toh)
    const discountText =
      bill.offer && bill.offer.type !== "none"
        ? `\n🎁 *Discount:* -₹${(Number(bill.subTotal) - Number(bill.amount)).toFixed(2)}`
        : "";

    // 3. Message Template (Detailed)
    const message = `*✨ GOOD ONE RETAIL STORE ✨*
_______________________________

Hello *${bill.customerName.toUpperCase()}*,
Thank you for shopping with us! 🙏

📄 *Invoice No:* #${bill.billNumber}
📅 *Date:* ${bill.date}
📦 *Items Detail:*
${formattedItems}

-------------------------------
💰 *Subtotal:* ₹${Number(bill.subTotal).toFixed(2)}${discountText}
💳 *Payment Mode:* ${bill.paymentMode || "CASH"}
🔥 *GRAND TOTAL: ₹${Number(bill.amount).toFixed(2)}*
-------------------------------

👟 *Clothing & Shoes - Premium Collection*
📍 Visit again for new arrivals!

_This is an automated invoice summary._`;

    // 4. URL generate karke open karna
    const url = `https://wa.me/91${bill.phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  const openNewBill = () => {
    const now = new Date();
    setEditingBillId(null);
    setBillMeta({
      number: `BILL-${Date.now().toString().slice(-6)}`,
      date: now.toLocaleDateString("en-GB"),
      time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    });
    setCustomerData({ name: "", phone: "", email: "", address: "" });
    setItems([{ id: Date.now(), name: "", price: "", qty: 1 }]);
    setOffer({ type: "none", value: 0 });
    setPaymentMode("CASH");
    setIsFormOpen(true);
  };

  const handleEdit = (bill) => {
    if (!bill) return;
    console.log("Editing Bill Data:", bill);

    // 1. ID aur Basic Meta
    setEditingBillId(bill.id);
    setBillMeta({
      number: bill.billNumber || "",
      date: bill.date || "",
      time: bill.time || "",
    });

    // 2. Customer Data (DB fields 'customerName', 'phone', etc. se match)
    setCustomerData({
      name: bill.customerName || "",
      phone: bill.phone || "",
      email: bill.email || "",
      address: bill.address || "",
    });

    // 3. Items (Firebase Object ko Array mein convert karna zaroori hai)
    const itemsList = Array.isArray(bill.items)
      ? bill.items
      : Object.values(bill.items || {});

    setItems(
      itemsList.length > 0
        ? [...itemsList]
        : [{ id: Date.now(), name: "", price: "", qty: 1 }],
    );

 if (bill.upiId) {
  setUpiInput(bill.upiId);
} else {
  setUpiInput(dbUpiId);
}

setSelectedBill(bill);
    // 4. Payment & Offer
    setPaymentMode(bill.paymentMode || "CASH");
    if (bill.offer && bill.offer.type !== "none") {
      // Agar bill mein ID hai toh wo lein, nahi toh type/value se match karein
      const offerId =
        bill.offer.id ||
        dbOffers.find(
          (o) => o.type === bill.offer.type && o.value === bill.offer.value,
        )?.id ||
        "none";

      setOffer({
        id: offerId,
        type: bill.offer.type,
        value: bill.offer.value,
        label: bill.offer.label || "Discount",
      });
    } else {
      setOffer({ id: "none", type: "none", value: 0, label: "NO DISCOUNT" });
    }

    setUpiInput(dbUpiId);
    // 5. Finally Modal Kholna
    setIsFormOpen(true);
  };

  const addItem = () =>
    setItems([...items, { id: Date.now(), name: "", price: "", qty: 1 }]);
  const removeItem = (id) =>
    items.length > 1 && setItems(items.filter((i) => i.id !== id));
  const updateItem = (id, field, value) =>
    setItems(items.map((i) => (i.id === id ? { ...i, [field]: value } : i)));

  const subTotal = useMemo(
    () =>
      items.reduce(
        (acc, item) => acc + Number(item.price) * Number(item.qty),
        0,
      ),
    [items],
  );
  const discountAmount = useMemo(() => {
    if (offer.type === "percent") return (subTotal * offer.value) / 100;
    if (offer.type === "flat") return offer.value;
    return 0;
  }, [subTotal, offer]);
  const finalTotal = subTotal - discountAmount;

  const saveBill = async () => {
    // Validation
    if (!customerData.name || !customerData.phone)
      return showToast("Please fill all required details!", "error");

    // Payload structure
    const payload = {
      billNumber: billMeta.number,
      customerName: customerData.name,
      phone: customerData.phone,
      email: customerData.email || "",
      address: customerData.address || "",
      date: billMeta.date,
      time: billMeta.time,
      paymentMode: paymentMode,
      items: items,
      subTotal: Number(subTotal),
      offer: {
        id: offer.id || "none",
        type: offer.type,
        value: Number(offer.value),
        label: offer.label || "NO DISCOUNT",
      },
      amount: Number(finalTotal),
      updatedAt: Date.now(),
      upiId: dbUpiId, 
    };

    try {
      const billRef = ref(rtdb, `invoices/${editingBillId}`);

// Pehle existing bill data lao
const snapshot = await get(billRef);

if (snapshot.exists()) {
  const existingData = snapshot.val();

  const currentEditCount = existingData.editCount || 0;
  const newEditCount = currentEditCount + 1;

  await update(billRef, {
    ...payload,
    editCount: newEditCount,
    billStatus: `Bill Edited ${newEditCount} Time${newEditCount > 1 ? "s" : ""}`,
  });

  showToast("Bill Updated Successfully!", "success");
} else {
        // ✅ NEW BILL MODE
        const newBillRef = push(ref(rtdb, "invoices"));
        await set(newBillRef, {
          ...payload,
          createdAt: Date.now(),
          billStatus: "New Bill",
          editCount: 0,
        });
        showToast("New Bill Generated Successfully!", "success");
      }

      // Modal band karein aur ID reset karein
      setIsFormOpen(false);
      setEditingBillId(null);
    } catch (error) {
      console.error("Firebase Error:", error);
      showToast("Error: " + error.message, "error");
    }
  };

  const downloadExcel = () => {
    if (filteredBills.length === 0) {
      showToast("No Bill!", "error");
      return ;
    }

    // 1. Data ko format karein (Wahi fields jo aapne maange hain)
    const excelData = filteredBills.map((bill, index) => {
      // Items ko comma separated string mein badle
      const itemsList = Array.isArray(bill.items)
        ? bill.items.map((it) => `${it.name}(x${it.qty})`).join(", ")
        : "N/A";

      const offerNames =
        bill.offer && bill.offer.type !== "none"
          ? (() => {
              const valText =
                bill.offer.type === "percent"
                  ? `${bill.offer.value}% OFF`
                  : `₹${bill.offer.value} OFF`;
              return bill.offer.label
                ? `${bill.offer.label} (${valText})`
                : valText;
            })()
          : "NO OFFER";

      return {
        "S.NO": index + 1,
        "BILL NO": bill.billNumber || "N/A",
        DATE: bill.date || "N/A",
        "STATUS": bill.billStatus || "N/A",
        "CUSTOMER NAME": (bill.customerName || "CASH CUSTOMER").toUpperCase(),
        "CONTACT NO": bill.phone || "N/A",
        MAIL: bill.email || "N/A",
        ADDRESS: bill.address || "N/A",
        "PAYMENT MODE": bill.paymentMode || "CASH",
        "UPI ID": bill.upiId || "N/A",
        ITEMS: itemsList,
        "OFFER NAME": offerNames,
        "SUB TOTAL": Number(bill.subTotal || 0).toFixed(2),
        "GRAND TOTAL": Number(bill.amount || 0).toFixed(2),
        
      };
    });

    // 2. Worksheet banayein
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    // 3. Columns ki width thodi set kar dein taaki Excel sundar dikhe
    const wscols = [
      { wch: 6 },
      { wch: 12 },
      { wch: 12 },
      { wch: 15 },
      { wch: 25 },
      { wch: 15 },
      { wch: 25 },
      { wch: 30 },
      { wch: 15 },
      { wch: 15 },
      { wch: 50 },
      { wch: 25 },
      { wch: 15 },
      { wch: 20 },
    ];
    worksheet["!cols"] = wscols;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sales Report");

    // 4. File save karein
    XLSX.writeFile(workbook, `Sales_Report_${filterMonth}.xlsx`);
    showToast("Bill file Downloaded!", "success");
  };

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-slate-900 pb-10">
      {/* HEADER */}
      <div className="bg-white border-b p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <FileText className="text-orange-500" size={24} />
            <h2 className="text-xl font-black uppercase italic">
              Bill <span className="text-orange-500">Panel.</span>
            </h2>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2.5 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all"
            >
              <Settings size={20} className="text-slate-600" />
            </button>
            <button
              onClick={openNewBill}
              className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 hover:bg-orange-500 transition-all"
            >
              <Plus size={16} /> New Bill
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 space-y-6">
        {/* STATS & DATE FILTERS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                Revenue ({filterMonth}/{filterYear})
              </p>
              <h3 className="text-2xl font-[1000] italic">
                ₹{totalRevenue.toLocaleString()}
              </h3>
            </div>
            <div className="p-3 bg-orange-50 text-orange-500 rounded-2xl">
              <TrendingUp size={24} />
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col md:flex-row gap-3">
            <div className="flex bg-white border border-slate-100 rounded-2xl p-2 gap-2 shadow-sm items-center px-4">
              <Filter size={16} className="text-slate-400" />
              <select
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className="bg-transparent text-[10px] font-black uppercase outline-none cursor-pointer"
              >
                {[
                  "01",
                  "02",
                  "03",
                  "04",
                  "05",
                  "06",
                  "07",
                  "08",
                  "09",
                  "10",
                  "11",
                  "12",
                ].map((m) => (
                  <option key={m} value={m}>
                    {new Date(0, m - 1).toLocaleString("default", {
                      month: "long",
                    })}
                  </option>
                ))}
              </select>
              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="bg-transparent text-[10px] font-black uppercase outline-none cursor-pointer"
              >
                {["2024", "2025", "2026"].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 bg-white p-3 rounded-2xl border border-slate-100 flex items-center gap-3 shadow-sm">
              <Search size={18} className="text-slate-300" />
              <input
                type="text"
                placeholder="SEARCH BY NAME OR PHONE..."
                className="bg-transparent outline-none w-full text-[10px] font-black uppercase"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button
              onClick={() => {
                downloadExcel();
                // showToast("Excel File Downloaded!", "success");
              }}
              className="bg-white border border-slate-100 px-6 py-3 rounded-2xl text-[10px] font-black uppercase flex items-center gap-2 hover:bg-green-50 transition-all"
            >
              <Download size={16} /> Export Excel
            </button>
          </div>
        </div>

        {/* TABLE SECTION */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-20 flex flex-col items-center justify-center gap-4 text-slate-400 font-black uppercase text-xs">
              <Loader2 className="animate-spin text-orange-500" size={40} />
              Fetching Database...
            </div>
          ) : (
            <div className="max-h-[450px] overflow-y-auto no-scrollbar">
              <table className="w-full text-left min-w-[800px] border-collapse">
                <thead className="bg-slate-50 border-b text-[10px] font-black uppercase text-slate-400 tracking-widest sticky top-0 z-10">
                  <tr>
                    <th className="p-6 bg-slate-50">S.No.</th>
                    <th className="p-6 bg-slate-50">Bill No.</th>
                    <th className="p-6 bg-slate-50">Date</th>
                    <th className="p-6 bg-slate-50">Status</th>
                    <th className="p-6 bg-slate-50">Customer</th>
                    <th className="p-6 bg-slate-50">Amount</th>
                    <th className="p-6 bg-slate-50">Payment</th>
                    <th className="p-6 text-center bg-slate-50">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-[11px] font-bold uppercase">
                  {filteredBills.length > 0 ? (
                    filteredBills.map((bill, index) => (
                      <tr
                        key={bill.id}
                        className="border-b last:border-0 hover:bg-slate-50/50 transition-all group"
                      >
                        <td className="p-6">{index + 1}</td>
                        <td className="p-6 text-orange-500 italic">
                          #{bill.billNumber}
                        </td>
                        <td className="p-6 text-slate-500">{bill.date}</td>
                        <td className="p-6 text-xs text-slate-500">
  {bill.billStatus || "New Bill"}
</td>
                        <td className="p-6 font-black">
                          {bill.customerName}
                          <br />
                          <span className="text-[9px] text-slate-400">
                            {bill.phone}
                          </span>
                        </td>
                        <td className="p-6 italic text-slate-900">
                          ₹{parseFloat(bill.amount).toFixed(2)}
                        </td>
                        <td className="p-2 md:p-6 font-black text-[9px] md:text-[11px] uppercase tracking-tighter md:tracking-wider">
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 md:px-3 py-0.5 md:py-1 rounded-md md:rounded-full border whitespace-nowrap ${
                              bill.paymentMode === "CASH"
                                ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                : bill.paymentMode === "UPI"
                                  ? "bg-blue-50 text-blue-600 border-blue-100"
                                  : "bg-purple-50 text-purple-600 border-purple-100"
                            }`}
                          >
                            <span className="text-[10px] md:text-sm">
                              {bill.paymentMode === "CASH" && "💵"}
                              {bill.paymentMode === "UPI" && "📱"}
                              {bill.paymentMode === "CARD" && "💳"}
                            </span>
                            {bill.paymentMode}
                          </span>
                        </td>
                        <td className="p-6">
                          <div className="flex justify-center items-center gap-2">
                            {/* VIEW */}
                            <button
                              onClick={() => {
                                setSelectedBill(bill);
                                setIsViewOpen(true);
                              }}
                              className="p-2 border rounded-xl hover:text-orange-500 bg-white shadow-sm transition-all"
                              title="View"
                            >
                              <Eye size={14} />
                            </button>
                            {/* EDIT */}
                            <button
                              onClick={() => handleEdit(bill)}
                              className="p-2 border rounded-xl hover:text-blue-500 bg-white shadow-sm transition-all"
                              title="Edit"
                            >
                              <Edit3 size={14} />
                            </button>
                            {/* DOWNLOAD PDF */}
                            <button
                              onClick={async () => {
                                try {
                                  await generatePDF(bill);
                                  showToast(
                                    "Bill Downloaded Successfully!",
                                    "success",
                                  );
                                } catch (error) {
                                  showToast("Failed to generate PDF", "error");
                                }
                              }}
                              className="p-2 border rounded-xl hover:text-green-500 bg-white shadow-sm transition-all"
                              title="Download PDF"
                            >
                              <Download size={14} />
                            </button>
                            {/* SEND WHATSAPP */}
                            <button
                              onClick={() => sendWhatsApp(bill)}
                              className="p-2 border rounded-xl hover:bg-green-500 hover:text-white bg-white shadow-sm transition-all text-green-500"
                              title="Send WhatsApp"
                            >
                              <Send size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="p-20 text-center text-slate-300 font-black uppercase"
                      >
                        No records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* --- VIEW MODAL --- */}
      <AnimatePresence>
        {isViewOpen && selectedBill && (
          <div className="fixed inset-0 z-[250] flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              className="bg-white w-full max-w-lg md:rounded-[2.5rem] rounded-t-[2.5rem] p-6 md:p-8 shadow-2xl relative max-h-[92vh] flex flex-col"
            >
              {/* Close Bar for Mobile */}
              <div
                className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-6 md:hidden"
                onClick={() => setIsViewOpen(false)}
              />

              <button
                onClick={() => setIsViewOpen(false)}
                className="absolute top-4 right-6 md:top-6 md:right-6 p-2 hover:bg-slate-100 rounded-full text-slate-400"
              >
                <X size={20} />
              </button>

              <h3 className="text-xl md:text-2xl font-black italic uppercase mb-6">
                Bill <span className="text-orange-500">Summary</span>
              </h3>

              {/* Scrollable Content Area */}
              <div className="space-y-4 text-[11px] font-bold uppercase overflow-y-auto pr-1 no-scrollbar flex-1">
                <div className="flex justify-between border-b border-slate-50 pb-2">
                  <span className="text-slate-400">Bill No</span>
                  <span className="text-orange-500">
                    #{selectedBill.billNumber}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-50 pb-2">
                  <span className="text-slate-400">Customer</span>
                  <span className="truncate max-w-[150px]">
                    {selectedBill.customerName}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-50 pb-2">
                  <span className="text-slate-400">Phone</span>
                  <span>{selectedBill.phone}</span>
                </div>
                {selectedBill.address && (
                  <div className="flex justify-between border-b border-slate-50 pb-2">
                    <span className="text-slate-400">Address</span>
                    <span className="normal-case font-medium text-right max-w-[180px] leading-tight truncate md:whitespace-normal">
                      {selectedBill.address}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-b border-slate-50 pb-2">
                  <span className="text-slate-400">Date</span>
                  <span>{selectedBill.date}</span>
                </div>
                <div className="flex justify-between border-b border-slate-50 pb-2">
  <span className="text-slate-400">Payment</span>
  <div className="text-right">
    <span className="text-blue-600 font-bold">
      {selectedBill.paymentMode}
    </span>
    
    {/* Agar paymentMode "UPI" hai, toh hi UPI ID dikhaye */}
    {selectedBill.paymentMode === "UPI" && selectedBill.upiId && (
      <p className="text-[10px] text-slate-500 font-mono mt-1">
        {selectedBill.upiId}
      </p>
    )}
  </div>
</div>

                <div className="py-2">
                  <p className="text-slate-400 mb-3 flex items-center gap-2">
                    <PackageSearch size={14} /> Items List:
                  </p>
                  <div className="space-y-2">
                    {selectedBill.items.map((it, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between text-[10px] p-2 bg-slate-50 rounded-lg border border-slate-100"
                      >
                        <span className="italic">
                          {it.name}{" "}
                          <span className="text-slate-400">x{it.qty}</span>
                        </span>
                        <span className="font-black">
                          ₹{Number(it.price * it.qty).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-slate-400 text-[10px] bg-orange-50/50 p-3 rounded-xl border border-dashed border-orange-200">
                  {selectedBill.offer && selectedBill.offer.type !== "none" ? (
                    <div className="flex justify-between items-center text-orange-700">
                      <span className="flex items-center gap-1 font-black uppercase">
                        <Tag size={12} />
                        {/* 'label' use karein kyunki aapke data mein yahi field hai */}
                        Applied: {selectedBill.offer.label || "Discount"}
                      </span>

                      <span className="font-black">
                        -
                        {selectedBill.offer.type === "percent"
                          ? `${selectedBill.offer.value}%`
                          : `₹${selectedBill.offer.value}`}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      No offers applied
                    </div>
                  )}
                </div>
              </div>

              {/* Footer: Fixed at bottom of modal */}
              <div className="mt-4 pt-4 border-t">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-lg font-black uppercase text-slate-400">
                    Total
                  </span>
                  <span className="text-3xl font-[1000] italic text-slate-900">
                    ₹{Number(selectedBill.amount).toFixed(2)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={async () => {
                      // 1. Loading toast dikhayein
                      showToast("Generating PDF...", "info");

                      try {
                        // Check karein ki bill select hua hai ya nahi
                        if (!selectedBill) {
                          showToast("No bill selected!", "error");
                          return;
                        }

                        // 2. PDF generate hone ka wait karein
                        await generatePDF(selectedBill);

                        // 3. Success message
                        showToast("Bill Downloaded Successfully!", "success");
                      } catch (error) {
                        // 4. Agar kuch galat ho jaye
                        console.error("PDF Generation Error:", error);
                        showToast("Failed to download PDF", "error");
                      }
                    }}
                    className="bg-slate-900 text-white py-4 rounded-2xl font-black uppercase text-[10px] flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg active:scale-95"
                  >
                    <Download size={16} /> PDF
                  </button>
                  <button
                    onClick={() => sendWhatsApp(selectedBill)}
                    className="bg-green-600 text-white py-4 rounded-2xl font-black uppercase text-[10px] flex items-center justify-center gap-2 hover:bg-green-700 transition-all shadow-lg active:scale-95"
                  >
                    <MessageCircle size={16} /> WhatsApp
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- SETTINGS MODAL --- */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl border border-white"
            >
              {/* Header */}
              <div className="p-6 bg-slate-50 border-b flex justify-between items-center">
                <h3 className="font-black uppercase italic flex items-center gap-2">
                  <Settings size={18} className="text-orange-500" /> Manage
                  Settings
                </h3>
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-2 bg-white border rounded-xl"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Tab Switcher */}
              <div className="flex p-2 bg-slate-100 m-4 rounded-2xl gap-2">
                <button
                  onClick={() => setActiveTab("offers")}
                  className={`flex-1 py-2 text-[10px] font-black uppercase rounded-xl transition-all ${activeTab === "offers" ? "bg-white shadow-sm text-orange-500" : "text-slate-500"}`}
                >
                  Offers
                </button>
                <button
                  onClick={() => setActiveTab("upi")}
                  className={`flex-1 py-2 text-[10px] font-black uppercase rounded-xl transition-all ${activeTab === "upi" ? "bg-white shadow-sm text-orange-500" : "text-slate-500"}`}
                >
                  UPI Config
                </button>
              </div>

              <div className="p-6 pt-0 space-y-4">
                {activeTab === "offers" ? (
                  /* SECTION 1: OFFERS */
                  <div className="space-y-4">
                    <div className="space-y-2 border-b pb-4">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                        Create New Offer
                      </p>
                      <input
                        type="text"
                        placeholder="Offer Name"
                        className="w-full p-3 bg-slate-50 border rounded-xl text-[11px] font-bold outline-none uppercase"
                        value={newOfferInput.label}
                        onChange={(e) =>
                          setNewOfferInput({
                            ...newOfferInput,
                            label: e.target.value,
                          })
                        }
                      />
                      <div className="flex gap-2">
                        <select
                          className="p-3 bg-slate-50 border rounded-xl text-[11px] font-bold outline-none"
                          value={newOfferInput.type}
                          onChange={(e) =>
                            setNewOfferInput({
                              ...newOfferInput,
                              type: e.target.value,
                            })
                          }
                        >
                          <option value="percent">% Off</option>
                          <option value="flat">₹ Flat</option>
                        </select>
                        <input
                          type="number"
                          placeholder="Value"
                          className="w-full p-3 bg-slate-50 border rounded-xl text-[11px] font-bold outline-none"
                          value={newOfferInput.value}
                          onChange={(e) =>
                            setNewOfferInput({
                              ...newOfferInput,
                              value: Math.max(0, Number(e.target.value)),
                            })
                          }
                        />
                      </div>
                      <button
                        onClick={addNewOffer}
                        className="w-full py-3 bg-orange-500 text-white rounded-xl font-black text-[10px] uppercase shadow-lg shadow-orange-200"
                      >
                        Save Offer
                      </button>
                    </div>

                    {/* Offer List */}
                    <div className="max-h-48 overflow-y-auto space-y-2 no-scrollbar">
                      {dbOffers.map((o) => (
                        <div
                          key={o.id}
                          className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100"
                        >
                          <span className="text-[10px] font-black uppercase">
                            {o.label} (
                            {o.type === "percent"
                              ? `${o.value}%`
                              : `₹${o.value}`}
                            )
                          </span>
                          <button
                            onClick={() => deleteOffer(o.id)}
                            className="text-red-400 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* SECTION 2: UPI SETTINGS */
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                        Payments Config
                      </p>

                      {/* Saved UPI ID Display - Niche show karne ke liye */}
                      {dbUpiId && (
                        <div className="p-4 bg-green-50 rounded-2xl border border-green-100 mb-4 flex justify-between items-center">
                          <div>
                            <p className="text-[8px] text-green-600 font-black uppercase">
                              Active UPI ID
                            </p>
                            <p className="text-[12px] font-mono font-bold text-slate-800">
                              {dbUpiId}
                            </p>
                          </div>
                          <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
                        </div>
                      )}
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold ml-1">
                          Update UPI ID
                        </label>

                        <input
                          type="text"
                          placeholder="e.g. username@okicici"
                          className={`w-full p-4 bg-slate-50 border rounded-xl text-[12px] font-mono font-bold outline-none transition-all ${
                            upiInput && !isValidUpi
                              ? "border-red-500 bg-red-50" // Galat hone par red
                              : "border-orange-200 focus:border-orange-500" // Sahi hone par normal
                          }`}
                          value={upiInput}
                          onChange={(e) =>
                            setUpiInput(e.target.value.toLowerCase().trim())
                          } // Auto lowercase & trim
                        />

                        {/* Error Message */}
                        {upiInput && !isValidUpi && (
                          <p className="text-[9px] text-red-500 font-bold ml-2 uppercase italic">
                            Please enter a valid UPI ID (e.g. name@bank)
                          </p>
                        )}

                        <button
                          onClick={updateUpiId}
                          disabled={!isValidUpi} // Valid nahi hai toh button click nahi hoga
                          className={`w-full py-4 rounded-xl font-black text-[10px] uppercase mt-2 transition-all ${
                            isValidUpi
                              ? "bg-slate-900 text-white shadow-lg active:scale-95"
                              : "bg-slate-200 text-slate-400 cursor-not-allowed"
                          }`}
                        >
                          Update UPI ID
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FORM MODAL */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 md:p-4 bg-slate-900/40 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white w-full max-w-4xl max-h-[95vh] rounded-[2rem] md:rounded-[3rem] shadow-2xl flex flex-col overflow-hidden border border-white"
            >
              {/* Header - Compact for Mobile */}
              <div className="p-5 md:p-8 border-b bg-slate-50/50 flex justify-between items-center">
                <div>
                  <h3 className="font-black italic uppercase text-lg md:text-2xl">
                    {editingBillId ? "Edit" : "New"}{" "}
                    <span className="text-orange-500">Invoice</span>
                  </h3>
                  <div className="flex gap-3 mt-1 text-[8px] md:text-[10px] font-black text-slate-400 uppercase">
                    <span className="flex items-center gap-1 text-orange-500">
                      <Zap size={10} fill="currentColor" /> {billMeta.number}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={10} /> {billMeta.date}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="w-10 h-10 md:w-12 md:h-12 bg-white border border-slate-100 rounded-xl md:rounded-2xl flex items-center justify-center hover:text-red-500 shadow-sm transition-all"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body - Compact Spacing */}
              <div className="p-5 md:p-8 overflow-y-auto no-scrollbar space-y-5 md:space-y-8 flex-1">
                {/* Customer Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                  <div className="bg-slate-50 p-3 md:p-4 rounded-2xl border flex items-center gap-3">
                    <User size={16} className="text-slate-400" />
                    <input
                      type="text"
                      placeholder="NAME"
                      className="bg-transparent outline-none w-full text-[10px] md:text-[11px] font-black uppercase"
                      value={customerData.name}
                      onChange={(e) =>
                        setCustomerData({
                          ...customerData,
                          name: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="bg-slate-50 p-3 md:p-4 rounded-2xl border flex items-center gap-3">
                    <Phone size={16} className="text-slate-400" />
                    <input
                      type="tel"
                      placeholder="PHONE"
                      className="bg-transparent outline-none w-full text-[10px] md:text-[11px] font-black uppercase"
                      value={customerData.phone}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "");
                        if (val.length <= 10) {
                          if (val.length === 0 || /^[6-9]/.test(val)) {
                            setCustomerData({
                              ...customerData,
                              phone: val,
                            });
                          }
                        }
                      }}
                    />
                  </div>
                  <div className="bg-slate-50 p-3 md:p-4 rounded-2xl border flex items-center gap-3">
                    <Mail size={16} className="text-slate-400" />
                    <input
                      type="email"
                      placeholder="EMAIL"
                      className="bg-transparent outline-none w-full text-[10px] md:text-[11px] font-black uppercase"
                      value={customerData.email}
                      onChange={(e) =>
                        setCustomerData({
                          ...customerData,
                          email: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="bg-slate-50 p-3 md:p-4 rounded-2xl border flex items-center gap-3">
                    <MapPin size={16} className="text-slate-400" />
                    <input
                      type="text"
                      placeholder="ADDRESS"
                      className="bg-transparent outline-none w-full text-[10px] md:text-[11px] font-black uppercase"
                      value={customerData.address}
                      onChange={(e) =>
                        setCustomerData({
                          ...customerData,
                          address: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                {/* Offer Section */}
                <div className="bg-orange-50/50 p-3 md:p-4 rounded-2xl border border-orange-100 flex items-center gap-4">
                  <Tag size={16} className="text-orange-500" />
                  <select
                    className="bg-transparent text-[10px] md:text-[11px] font-black uppercase outline-none cursor-pointer w-full"
                    // Value ko ID se track karna hamesha safe hota hai
                    value={offer.id || "none"}
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      if (selectedId === "none") {
                        setOffer({
                          type: "none",
                          value: 0,
                          label: "NO DISCOUNT",
                        });
                      } else {
                        // Dropdown list se wahi offer dhoondo jo select hua hai
                        const selectedOffer = dbOffers.find(
                          (o) => o.id === selectedId,
                        );
                        if (selectedOffer) {
                          setOffer({
                            id: selectedOffer.id,
                            type: selectedOffer.type,
                            value: Number(selectedOffer.value),
                            label: selectedOffer.label, 
                          });
                        }
                      }
                    }}
                  >
                    <option value="none">NO DISCOUNT</option>
                    {dbOffers.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label.toUpperCase()} (
                        {o.type === "percent" ? `${o.value}%` : `₹${o.value}`})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Items Detail - Very Compact for Mobile */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h4 className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-2">
                      <PackageSearch size={14} /> Items Detail
                    </h4>
                    <button
                      onClick={addItem}
                      className="text-[10px] font-black text-orange-500"
                    >
                      + ADD NEW
                    </button>
                  </div>
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-12 gap-2 md:gap-3 items-center"
                      >
                        <div className="col-span-12 md:col-span-6 bg-white border p-2 md:p-3 rounded-xl shadow-sm">
                          <input
                            className="bg-transparent outline-none w-full text-[10px] font-bold uppercase"
                            placeholder="ITEM NAME"
                            value={item.name}
                            onChange={(e) =>
                              updateItem(item.id, "name", e.target.value)
                            }
                          />
                        </div>
                        <div className="col-span-5 md:col-span-3 bg-white border p-2 md:p-3 rounded-xl flex items-center gap-1 shadow-sm">
                          <IndianRupee size={10} className="text-slate-300" />
                          <input
                            className="bg-transparent outline-none w-full text-[10px] font-bold uppercase [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            type="number"
                            placeholder="PRICE"
                            min="0"
                            step="0.01"
                            value={item.price}
                            onChange={(e) => {
                              const val = e.target.value;
                              const sanitizedVal =
                                val === "" ? "" : Math.max(0, parseFloat(val));

                              updateItem(item.id, "price", sanitizedVal);
                            }}
                            // Extra safety: Keyboard se '-' aur '+' ko block karne ke liye
                            onKeyDown={(e) =>
                              ["-", "+", "e"].includes(e.key) &&
                              e.preventDefault()
                            }
                          />
                        </div>
                        <div className="col-span-4 md:col-span-2 bg-white border p-2 md:p-3 rounded-xl shadow-sm">
                          <input
                            className="bg-transparent outline-none w-full text-[10px] font-bold uppercase text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            type="number"
                            placeholder="QTY"
                            min="1"
                            value={item.qty}
                            onKeyDown={(e) =>
                              ["-", "+", "e", "."].includes(e.key) &&
                              e.preventDefault()
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              const validatedVal =
                                val === "" ? "" : Math.max(1, parseInt(val));

                              updateItem(item.id, "qty", validatedVal);
                            }}
                          />
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="col-span-3 md:col-span-1 text-slate-300 hover:text-red-500 flex justify-center"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer - Compact Layout with QR */}
              <div className="p-4 md:p-6 border-t bg-slate-50 flex flex-col gap-4">
                {/* TOP ROW: Amounts & Payment Mode */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  {/* Left: Totals */}
                  <div className="flex gap-6 items-center w-full md:w-auto justify-between border-b md:border-b-0 pb-3 md:pb-0">
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase">
                        Subtotal
                      </p>
                      <p className="text-sm md:text-lg font-black italic text-slate-700">
                        ₹{Number(subTotal).toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right md:text-left md:ml-6">
                      <p className="text-[8px] font-black text-orange-500 uppercase">
                        Grand Total
                      </p>
                      <p className="text-xl md:text-2xl font-[1000] italic text-slate-900">
                        ₹{Number(finalTotal).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Right: Payment Selector & QR Trigger */}
                  <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
                    <div className="bg-white p-2 px-4 rounded-xl border border-slate-200 flex items-center gap-3 w-full md:w-48 shadow-sm h-11">
                      <CreditCard
                        size={14}
                        className="text-orange-500 shrink-0"
                      />
                      <select
                        className="bg-transparent text-[10px] font-black uppercase outline-none w-full cursor-pointer"
                        value={paymentMode}
                        onChange={(e) => setPaymentMode(e.target.value)}
                      >
                        <option value="CASH">CASH</option>
                        <option value="UPI">UPI / QR</option>
                        <option value="CARD">CARD</option>
                      </select>
                    </div>
                  </div>
                </div>

              <AnimatePresence>
  {paymentMode === "UPI" && (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      className="overflow-hidden"
    >
      <div className="bg-orange-50/50 border border-orange-100 rounded-2xl p-3 flex items-center justify-center gap-4">
        <div className="bg-white p-1 rounded-lg shadow-sm border border-orange-200">
         <QRCodeCanvas
  value={`upi://pay?pa=${
    editingBillId && selectedBill?.upiId
      ? selectedBill.upiId
      : dbUpiId
  }&pn=GOOD_ONE_STORE&am=${Number(finalTotal).toFixed(2)}&cu=INR&tn=Bill-${billMeta.number}`}
  size={80}
  level="M"
  includeMargin={false}
/>
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-[9px] font-black text-orange-600 uppercase leading-none mb-1">
            Scan To Pay
          </p>
          <p className="text-sm font-black text-slate-800 italic leading-none">
            ₹{Number(finalTotal).toFixed(2)}
          </p>
          <p className="text-[8px] font-bold text-slate-400 mt-2">
            {/* YAHA BHI DYNAMIC UPI ID DIKHAYENGE */}
            {
  editingBillId && selectedBill?.upiId
    ? selectedBill.upiId
    : dbUpiId || "UPI ID Not Set"
}
          </p>
        </div>
      </div>
    </motion.div>
  )}
</AnimatePresence>

                {/* BOTTOM ROW: Action Button */}
                <button
                  type="button"
                  onClick={saveBill}
                  className="w-full bg-slate-900 text-white py-4 rounded-xl md:rounded-2xl font-black uppercase text-[11px] hover:bg-orange-500 shadow-lg transition-all active:scale-95"
                >
                  {editingBillId ? "Update Bill" : "Confirm & Save"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmModal.show && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white p-8 rounded-[2.5rem] max-w-sm w-full shadow-2xl text-center border border-white"
            >
              {/* Red Warning Icon */}
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={32} />
              </div>

              <h3 className="font-black uppercase text-xl italic tracking-tighter text-slate-800">
                Want to <span className="text-red-500">Delete?</span>
              </h3>

              <p className="text-slate-400 text-[10px] font-bold uppercase mt-3 tracking-widest leading-relaxed">
                Do you really want to delete this bill? This action cannot be
                undone!
              </p>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-10">
                <button
                  onClick={() => setConfirmModal({ show: false, id: null })}
                  className="flex-1 py-4 font-black uppercase text-[10px] text-slate-400 hover:text-slate-600 transition-all rounded-2xl border border-slate-100"
                >
                  Wait
                </button>

                <button
                  onClick={confirmDelete}
                  className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-black uppercase text-[10px] shadow-lg shadow-red-200 active:scale-95 transition-all hover:bg-red-600"
                >
                  Sure
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODERN TOAST NOTIFICATION */}
      <AnimatePresence>
        {notification.show && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 20, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-0 left-0 right-0 z-[500] flex justify-center pointer-events-none"
          >
            <div
              className={`px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border backdrop-blur-md ${
                notification.type === "success"
                  ? "bg-emerald-500/90 border-emerald-400 text-white"
                  : "bg-red-500/90 border-red-400 text-white"
              }`}
            >
              {notification.type === "success" ? (
                <Zap size={18} />
              ) : (
                <SearchX size={18} />
              )}
              <p className="font-black uppercase text-[10px] tracking-widest">
                {notification.message}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminBill;
