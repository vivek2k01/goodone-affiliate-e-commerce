// src/admin/AdminLayout.jsx
import AdminSidebar from "./AdminSidebar";

const AdminLayout = ({ children }) => {
  return (
    <div className="flex bg-slate-50 min-h-screen">
      <AdminSidebar />
      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        {/* Iske andar content load hoga */}
        {children}
      </main>
    </div>
  );
};

export default AdminLayout;