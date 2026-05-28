import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

const MainLayout = () => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950 bg-glow-purple bg-glow-indigo text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Left Sidebar navigation */}
      <Sidebar />

      {/* Right content view area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Navbar */}
        <Navbar />

        {/* Scrollable page body */}
        <main className="flex-1 overflow-y-auto p-5 md:p-8 relative z-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
