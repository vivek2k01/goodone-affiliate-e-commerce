import { Plus, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CategoryHeader = ({ title, gender, categoryPath }) => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={16} className="text-orange-500" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
            {gender ? `${gender} Collection` : "Exclusive Drops"}
          </span>
        </div>
        <h2 className="text-6xl font-[1000] italic uppercase tracking-tighter text-slate-900 leading-none">
          {title}
        </h2>
      </div>

      <button 
        onClick={() => navigate(`/admin/${gender || 'general'}/${categoryPath}/add`)}
        className="group flex items-center gap-3 bg-slate-900 text-white px-8 py-5 rounded-[2rem] hover:bg-orange-500 transition-all duration-500 shadow-2xl shadow-slate-900/20 active:scale-95"
      >
        <span className="text-xs font-black uppercase tracking-[0.2em] italic">Add New Item</span>
        <div className="bg-white/10 p-1 rounded-full group-hover:rotate-90 transition-transform">
          <Plus size={20} />
        </div>
      </button>
    </div>
  );
};

export default CategoryHeader;