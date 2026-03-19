import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#f1f5f9]">
      <Sidebar /> 
      
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="p-6 lg:p-10 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;