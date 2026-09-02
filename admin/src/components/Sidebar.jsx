// src/components/Sidebar.jsx → Fond dark + EMOJIS VISIBLES
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function Sidebar() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div
      className="fixed left-0 top-0 h-screen w-72 shadow-2xl border-r border-white/10 z-50 flex flex-col"
      style={{
        background: 'linear-gradient(180deg, #0f0f1e 0%, #16213e 50%, #1a1a2e 100%)',
      }}
    >
      <div className="p-8 border-b border-white/10 shrink-0">
        <h1 className="text-4xl font-black text-white tracking-tighter">SportZone</h1>
        <p className="text-sm text-purple-300 mt-1 font-medium">ADMIN PANEL</p>
      </div>

      <nav className="mt-8 px-6 flex-1 overflow-y-auto">
        {[
          { to: "/",       label: "Dashboard",    icon: "📊" },
          { to: "/add",    label: "Add Items",    icon: "➕" },
          { to: "/list",   label: "List Items",   icon: "📋" },
          { to: "/orders", label: "Orders",       icon: "🛒" },
          { to: "/users",  label: "Users",        icon: "👥" },
          { to: "/coupons", label: "Coupons",      icon: "🏷️" },
          { to: "/reviews", label: "Reviews",      icon: "🚩" },
          { to: "/stores",  label: "Stores",       icon: "🏬" },
          { to: "/bundles", label: "Bundles",      icon: "📦" },
          { to: "/returns", label: "Returns",      icon: "↩️" }
        ].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end
            className={({ isActive }) =>
              `flex items-center gap-5 px-7 py-5 mb-3 rounded-2xl text-lg font-medium transition-all duration-300 ${
                isActive
                  ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-xl shadow-purple-500/60"
                  : "text-gray-300 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <span className="text-3xl">{item.icon}</span>
            <span className="tracking-wide">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 p-6 border-t border-white/10">
        {admin && <p className="text-sm text-gray-400 mb-3 truncate">{admin.firstName} {admin.lastName}</p>}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-red-600/20 text-red-400 hover:bg-red-600/30 rounded-xl transition font-medium"
        >
          <span>🚪</span> Déconnexion
        </button>
      </div>
    </div>
  );
}
