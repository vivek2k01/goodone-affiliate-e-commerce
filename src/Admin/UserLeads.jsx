import React, { useState, useEffect } from "react";
import { getDatabase, ref, onValue } from "firebase/database";
import {
  Phone,
  MapPin,
  Calendar,
  Download,
  ArrowUpDown,
  Users,
  Mail
} from "lucide-react";
import { FaUserCircle } from "react-icons/fa";
import { HiOutlineMailOpen } from "react-icons/hi";
import * as XLSX from "xlsx";

const UserLeads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState({
    key: "timestamp",
    direction: "desc",
  });

  useEffect(() => {
    const db = getDatabase();
    const leadsRef = ref(db, "userLeads");
    const unsubscribe = onValue(leadsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setLeads(list.sort((a, b) => b.timestamp - a.timestamp));
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
    const sortedData = [...leads].sort((a, b) => {
      if (a[key] < b[key]) return direction === "asc" ? -1 : 1;
      if (a[key] > b[key]) return direction === "asc" ? 1 : -1;
      return 0;
    });
    setLeads(sortedData);
  };

  const exportToExcel = () => {
    const excelData = leads.map((lead) => ({
      Name: lead.name,
      City: lead.city,
      Contact: lead.contact,
      Email: lead.email,
      Date: new Date(lead.timestamp).toLocaleString(),
    }));
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");
    XLSX.writeFile(workbook, "User_Leads_Report.xlsx");
  };

  return (
    <div className="p-4 md:p-8 bg-[#fcfcfd] min-h-screen">
      {/* Original Header Style */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <div className="bg-slate-900 p-4 rounded-[1.5rem] text-orange-500 shadow-xl shadow-slate-200">
            <Users size={32} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-[1000] uppercase italic tracking-tighter text-slate-900 leading-none">
              Customer <span className="text-orange-500">Leads</span>
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mt-2 flex items-center gap-2">
              <HiOutlineMailOpen className="text-orange-500" size={14} />{" "}
              Acquisition Data
            </p>
          </div>
        </div>
        <button
          onClick={exportToExcel}
          className="flex items-center justify-center gap-2 bg-white border-2 border-slate-900 text-slate-900 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all active:scale-95 shadow-md"
        >
          <Download size={16} /> Export Data
        </button>
      </div>

      {/* Original Table Style with Compact Logic */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-100/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-0 min-w-[700px]">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                  User Profile
                </th>
                <th
                  className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 cursor-pointer hover:text-orange-500 transition-colors"
                  onClick={() => handleSort("city")}
                >
                  <div className="flex items-center gap-2">
                    City <ArrowUpDown size={12} />
                  </div>
                </th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                  Contact Number
                </th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                  E-mail
                </th>
                <th
                  className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 cursor-pointer hover:text-orange-500 transition-colors"
                  onClick={() => handleSort("timestamp")}
                >
                  <div className="flex items-center gap-2">
                    Timestamp <ArrowUpDown size={12} />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                leads.map((lead, index) => (
                  <tr
                    key={lead.id}
                    className="hover:bg-orange-50/20 transition-all duration-200 group"
                  >
                    <td className="p-6 border-b border-slate-50">
                      <div className="flex items-center gap-4">
                        <FaUserCircle
                          size={36}
                          className="text-slate-200 group-hover:text-orange-400 transition-colors duration-300"
                        />
                        <div className="flex flex-col">
                          <span className="text-sm font-black uppercase text-slate-900 italic tracking-tight group-hover:text-orange-600 transition-colors">
                            {lead.name}
                          </span>
                          <span className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">
                            #{index + 1}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-6 border-b border-slate-50">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-orange-400" />
                        <span className="text-[11px] font-bold uppercase text-slate-500 bg-slate-100 px-3 py-1 rounded-lg">
                          {lead.city}
                        </span>
                      </div>
                    </td>
                    <td className="p-6 border-b border-slate-50">
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-orange-400" />
                        <span className="text-[11px] font-bold uppercase text-slate-500 bg-slate-100 px-3 py-1 rounded-lg">
                          {lead.contact}
                        </span>
                      </div>
                    </td>
                    <td className="p-6 border-b border-slate-50">
                      <div className="flex items-center gap-2">
                        <Mail size={14} className="text-orange-400" />
                        <span className="text-[11px] font-bold uppercase text-slate-500 bg-slate-100 px-3 py-1 rounded-lg">
                          {lead.email}
                        </span>
                      </div>
                    </td>
                    <td className="p-6 border-b border-slate-50">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Calendar size={14} className="text-orange-400" />
                        <span className="text-[10px] font-bold uppercase tracking-tighter">
                          {new Date(lead.timestamp).toLocaleString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {leads.length === 0 && !loading && (
            <div className="p-20 text-center font-black text-slate-200 uppercase tracking-[1em] italic text-xs">
              Database Empty
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserLeads;
