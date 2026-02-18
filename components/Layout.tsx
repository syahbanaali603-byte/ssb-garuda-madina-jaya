
import React from 'react';
import { View, User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: View;
  setView: (view: View) => void;
  onLogout: () => void;
  logoUrl?: string;
  currentUser?: User;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, setView, onLogout, logoUrl, currentUser }) => {
  
  const NavItemMobile = ({ view, icon, label, adminOnly = false }: { view: View; icon: string; label: string, adminOnly?: boolean }) => {
    if (adminOnly && currentUser?.role !== 'ADMIN') return null;
    const isActive = activeView === view;

    return (
      <button
        onClick={() => setView(view)}
        className={`flex flex-col items-center justify-center flex-1 transition-all duration-300 ${
          isActive ? 'text-yellow-400 scale-110' : 'text-emerald-300 opacity-60'
        }`}
      >
        <i className={`fas ${icon} text-lg mb-1`}></i>
        <span className="text-[9px] font-bold uppercase tracking-tighter">{label}</span>
      </button>
    );
  };

  const NavItemDesktop = ({ view, icon, label, adminOnly = false }: { view: View; icon: string; label: string, adminOnly?: boolean }) => {
    if (adminOnly && currentUser?.role !== 'ADMIN') return null;

    return (
      <button
        onClick={() => setView(view)}
        className={`flex items-center space-x-3 w-full p-4 rounded-2xl transition-all duration-200 ${
          activeView === view 
            ? 'bg-emerald-800 text-yellow-400 shadow-lg shadow-black/20' 
            : 'text-emerald-100 hover:bg-emerald-800/50'
        }`}
      >
        <i className={`fas ${icon} w-6`}></i>
        <span className="font-bold text-sm">{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-emerald-900 text-white p-8 shadow-2xl fixed h-full z-40">
        <div className="flex items-center space-x-4 mb-12">
          <div className="w-14 h-14 bg-yellow-400 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-white/20 shadow-xl">
            {logoUrl ? <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" /> : <i className="fas fa-eagle text-emerald-900 text-2xl"></i>}
          </div>
          <div>
            <h1 className="text-xs font-black leading-tight uppercase tracking-tighter text-white">GARUDA MADINA</h1>
            <p className="text-[10px] text-yellow-400 tracking-[0.2em] uppercase font-extrabold">JAYA FOOTBALL</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto pr-2">
          <NavItemDesktop view={View.DASHBOARD} icon="fa-th-large" label="Dasbord" />
          <NavItemDesktop view={View.PLAYERS} icon="fa-user-friends" label="Siswa/Pemain" />
          <NavItemDesktop view={View.ATTENDANCE} icon="fa-clipboard-check" label="Absensi" />
          <NavItemDesktop view={View.RATINGS} icon="fa-star" label="Nilai Pemain" />
          <NavItemDesktop view={View.TRANSACTIONS} icon="fa-wallet" label="Keuangan" />
          <NavItemDesktop view={View.USERS} icon="fa-shield-halved" label="Akses Staff" adminOnly />
        </nav>

        <div className="pt-8 border-t border-emerald-800/50 mt-8">
          <div className="bg-emerald-800/40 p-4 rounded-2xl mb-4 border border-white/5">
             <p className="text-[9px] text-emerald-400 font-black uppercase tracking-widest">{currentUser?.role}</p>
             <p className="text-sm font-bold text-white truncate">{currentUser?.fullName}</p>
          </div>
          <button onClick={onLogout} className="flex items-center space-x-3 w-full p-4 rounded-2xl text-rose-300 hover:text-white hover:bg-rose-500/20 transition-all font-bold text-sm">
            <i className="fas fa-power-off w-6"></i>
            <span>Keluar Aplikasi</span>
          </button>
        </div>
      </aside>

      {/* Header Mobile */}
      <header className="md:hidden fixed top-0 left-0 right-0 bg-emerald-900 text-white flex items-center justify-between px-6 z-40 shadow-lg border-b border-white/5 pt-[env(safe-area-inset-top,0px)] h-[calc(64px+env(safe-area-inset-top,0px))]">
        <div className="flex items-center space-x-3">
           <div className="w-10 h-10 bg-yellow-400 rounded-xl flex items-center justify-center overflow-hidden shadow-inner">
             {logoUrl ? <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" /> : <i className="fas fa-eagle text-emerald-900 text-lg"></i>}
           </div>
           <span className="font-black tracking-tight text-xs uppercase text-white">GARUDA MADINA JAYA</span>
        </div>
        <button onClick={onLogout} className="w-10 h-10 flex items-center justify-center text-rose-300">
          <i className="fas fa-power-off text-lg"></i>
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-72 p-4 md:p-10 mt-[calc(64px+env(safe-area-inset-top,0px))] md:mt-0 pb-[calc(100px+env(safe-area-inset-bottom,0px))] md:pb-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto animate-app">
          {children}
        </div>
      </main>

      {/* Bottom Navigation Mobile */}
      <nav className="md:hidden fixed bottom-4 left-4 right-4 bg-emerald-900/95 backdrop-blur-xl flex flex-col z-50 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/10 pb-[env(safe-area-inset-bottom,12px)]">
        <div className="h-16 flex items-center justify-around px-2">
          <NavItemMobile view={View.DASHBOARD} icon="fa-th-large" label="Dasbord" />
          <NavItemMobile view={View.PLAYERS} icon="fa-user-friends" label="Siswa" />
          <NavItemMobile view={View.ATTENDANCE} icon="fa-clipboard-check" label="Absen" />
          <NavItemMobile view={View.RATINGS} icon="fa-star" label="Nilai" />
          <NavItemMobile view={View.TRANSACTIONS} icon="fa-wallet" label="Kas" />
        </div>
      </nav>
    </div>
  );
};

export default Layout;
