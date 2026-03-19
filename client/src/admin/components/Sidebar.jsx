import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Layers,
  Box,
  ChevronRight,
  MessageSquare,
} from "lucide-react";

const Sidebar = () => {
  const links = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: <LayoutDashboard size={18} />,
    },
    {
      name: "Categories",
      path: "/admin/categories",
      icon: <Layers size={18} />,
    },
    { name: "Products", path: "/admin/products", icon: <Box size={18} /> },
    { name: "Orders", path: "/admin/orders", icon: <Box size={18} /> },
    {
      name: "Reviews",
      path: "/admin/reviews",
      icon: <MessageSquare size={18} />,
    },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 h-screen flex flex-col sticky top-0 z-[60]">
      <div className="p-6 flex items-center gap-3 border-b border-slate-50">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20">
          A
        </div>
        <span className="text-lg font-bold tracking-tight text-slate-900">
          Admin Panel
        </span>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center justify-between px-4 py-2.5 rounded-lg transition-all group ${
                isActive
                  ? "bg-blue-50 text-blue-600 shadow-sm"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`
            }
          >
            <div className="flex items-center gap-3">
              {link.icon}
              <span className="text-sm font-semibold">{link.name}</span>
            </div>
            <ChevronRight
              size={14}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            />
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
