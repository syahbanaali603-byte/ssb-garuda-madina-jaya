
import React, { useState, useEffect, useRef } from 'react';
import { AppState, View, User } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getFinancialInsights } from '../services/geminiService';

interface DashboardProps {
  state: AppState;
  onUpdateLogo: (url: string) => void;
  onManageUser: (action: 'ADD' | 'UPDATE' | 'DELETE', userData: User) => void;
  setView: (view: View) => void;
  onImportData: (data: AppState) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ state, onUpdateLogo, onManageUser, setView, onImportData }) => {
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);
  const currentUser = state.currentUser;
  const isAdmin = currentUser?.role === 'ADMIN';

  const totalIncome = state.transactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const totalExpense = state.transactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const balance = totalIncome - totalExpense;
  const totalArrears = state.players.reduce((sum, p) => sum + p.totalArrears, 0);
  
  const sppIncome = state.transactions
    .filter(t => t.category === 'SPP')
    .reduce((sum, t) => sum + t.amount, 0);

  const activePlayers = state.players.filter(p => p.status === 'Aktif').length;

  const chartData = state.transactions.slice(-7).map(t => ({
    name: t.date.split('-').slice(1).join('/'),
    amount: t.type === 'INCOME' ? t.amount : -t.amount,
  }));

  const fetchInsights = async () => {
    setLoadingAi(true);
    const insight = await getFinancialInsights(state);
    setAiInsight(insight);
    setLoadingAi(false);
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (newPassword !== confirmPassword) {
      setPasswordError('Password tidak cocok');
      return;
    }
    onManageUser('UPDATE', { ...currentUser, password: newPassword });
    setPasswordSuccess(true);
    setTimeout(() => {
      setIsPasswordModalOpen(false);
      setPasswordSuccess(false);
    }, 1500);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => onUpdateLogo(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify({
      players: state.players,
      transactions: state.transactions,
      users: state.users,
      attendance: state.attendance,
      ratings: state.ratings,
      logoUrl: state.logoUrl
    }, null, 2);
    
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_GarudaFinance_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    if (isAdmin) {
      importFileRef.current?.click();
    } else {
      alert("Hanya Admin yang dapat memulihkan data.");
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const importedData = JSON.parse(event.target?.result as string);
          onImportData(importedData);
        } catch (error) {
          alert('Format file tidak valid. Gunakan file cadangan .json yang sah.');
        }
      };
      reader.readAsText(file);
    }
  };

  const StatCardMobile = ({ title, value, icon, color, subtext, highlight = false, onClick }: any) => (
    <div 
      onClick={onClick}
      className={`p-5 rounded-[2rem] border transition-all ${onClick ? 'active:scale-95' : ''} ${highlight ? 'bg-rose-50 border-rose-100' : 'bg-white border-slate-100 shadow-sm'}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <i className={`fas ${icon} text-sm`}></i>
        </div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
      </div>
      <h3 className={`text-xl font-black ${highlight ? 'text-rose-600' : 'text-slate-900'}`}>{value}</h3>
      {subtext && <p className="text-[9px] text-slate-400 mt-1 font-bold">{subtext}</p>}
    </div>
  );

  return (
    <div className="space-y-6 pb-10">
      {/* Mini Profile Card */}
      <section className="bg-emerald-900 p-6 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center space-x-4">
            <div 
              className={`w-16 h-16 bg-white/10 rounded-2xl border border-white/10 p-1 ${isAdmin ? 'cursor-pointer active:scale-95' : ''} transition-transform`} 
              onClick={() => isAdmin && fileInputRef.current?.click()}
            >
              <div className="w-full h-full bg-yellow-400 rounded-xl flex items-center justify-center overflow-hidden shadow-inner">
                 {state.logoUrl ? (
                   <img src={state.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                 ) : (
                   <i className={`fas ${isAdmin ? 'fa-camera' : 'fa-eagle'} text-emerald-900 text-lg`}></i>
                 )}
              </div>
              {isAdmin && <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />}
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Dasbord Garuda</h2>
              <div className="flex items-center space-x-2 mt-0.5">
                 <span className="text-[9px] bg-yellow-400 text-emerald-900 px-2 py-0.5 rounded-full font-black uppercase tracking-widest">{currentUser?.role}</span>
                 <span className="text-xs font-bold text-white opacity-80">{currentUser?.fullName}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <StatCardMobile title="Saldo Kas" value={`Rp ${balance.toLocaleString()}`} icon="fa-wallet" color="bg-emerald-100 text-emerald-600" onClick={() => setView(View.TRANSACTIONS)} />
        <StatCardMobile title="Total Tunggakan" value={`Rp ${totalArrears.toLocaleString()}`} icon="fa-receipt" color="bg-rose-100 text-rose-600" highlight={totalArrears > 0} onClick={() => setView(View.PLAYERS)} />
        <StatCardMobile title="Pendapatan SPP" value={`Rp ${sppIncome.toLocaleString()}`} icon="fa-hand-holding-usd" color="bg-blue-100 text-blue-600" subtext="Total SPP Masuk" onClick={() => setView(View.TRANSACTIONS)} />
        <StatCardMobile title="Siswa Aktif" value={`${activePlayers}`} icon="fa-users" color="bg-amber-100 text-amber-600" subtext="Beban Tagihan" onClick={() => setView(View.PLAYERS)} />
      </div>

      {/* AI Strategist */}
      <div className="bg-slate-900 rounded-[2.5rem] p-7 text-white shadow-2xl border border-white/5">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
             <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-xs">
                <i className="fas fa-brain"></i>
             </div>
             <span className="text-xs font-black uppercase tracking-widest">Analisis Keuangan (AI)</span>
          </div>
          <button onClick={fetchInsights} disabled={loadingAi} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
             <i className={`fas fa-sync-alt text-xs ${loadingAi ? 'animate-spin' : ''}`}></i>
          </button>
        </div>
        <div className="text-xs text-emerald-50/80 leading-relaxed italic bg-white/5 p-5 rounded-2xl border border-white/5">
          {loadingAi ? "Mensinkronkan data & menganalisis..." : (aiInsight || "Ketuk segarkan untuk mendapatkan saran strategis.")}
        </div>
      </div>

      {/* Management Card */}
      <div className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-slate-100">
        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Manajemen Data & Akun</h4>
        <div className="space-y-3">
           <button 
             onClick={() => setIsPasswordModalOpen(true)}
             className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl active:scale-95 transition-transform"
           >
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-xs">
                 <i className="fas fa-key"></i>
               </div>
               <span className="text-xs font-bold text-slate-700">Ganti Kata Sandi</span>
             </div>
             <i className="fas fa-chevron-right text-slate-300 text-[10px]"></i>
           </button>

           <button 
             onClick={handleExportData}
             className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl active:scale-95 transition-transform"
           >
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center text-xs">
                 <i className="fas fa-download"></i>
               </div>
               <span className="text-xs font-bold text-slate-700">Cadangkan Data (JSON)</span>
             </div>
             <i className="fas fa-chevron-right text-slate-300 text-[10px]"></i>
           </button>

           {isAdmin && (
             <>
               <button 
                 onClick={handleImportClick}
                 className="w-full flex items-center justify-between p-4 bg-emerald-50 rounded-2xl active:scale-95 transition-transform border border-emerald-100"
               >
                 <div className="flex items-center gap-3">
                   <div className="w-8 h-8 bg-emerald-600 text-white rounded-lg flex items-center justify-center text-xs">
                     <i className="fas fa-upload"></i>
                   </div>
                   <span className="text-xs font-black text-emerald-800">Pulihkan Data (Admin)</span>
                 </div>
                 <i className="fas fa-shield-alt text-emerald-400 text-[10px]"></i>
               </button>
               <input 
                 type="file" 
                 ref={importFileRef} 
                 className="hidden" 
                 accept=".json" 
                 onChange={handleFileImport} 
               />
               
               <button 
                onClick={() => setView(View.USERS)}
                className="w-full flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl active:scale-95 transition-transform"
               >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-100 text-slate-600 rounded-lg flex items-center justify-center text-xs">
                    <i className="fas fa-users-cog"></i>
                  </div>
                  <span className="text-xs font-bold text-slate-700">Kelola Akses Staff</span>
                </div>
                <i className="fas fa-chevron-right text-slate-300 text-[10px]"></i>
               </button>
             </>
           )}
        </div>
      </div>

      {/* Mini Chart */}
      <div className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-slate-100">
        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Arus Kas 7 Hari</h4>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" stroke="#cbd5e1" fontSize={8} fontWeight="bold" tickLine={false} axisLine={false} />
              <Area type="monotone" dataKey="amount" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-sm rounded-t-[3rem] md:rounded-[3rem] shadow-2xl p-10 animate-app">
            <div className="w-12 h-1.5 bg-slate-100 rounded-full mx-auto mb-8 md:hidden"></div>
            <h3 className="text-xl font-black text-slate-900 text-center mb-8">Ubah Kata Sandi</h3>
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <input required type="password" placeholder="Password Baru" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              <input required type="password" placeholder="Ulangi Password" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              
              {passwordSuccess ? (
                <div className="bg-emerald-500 text-white py-4 rounded-2xl text-center font-black text-xs uppercase">Berhasil!</div>
              ) : (
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setIsPasswordModalOpen(false)} className="flex-1 py-4 text-slate-400 font-black text-xs uppercase">Batal</button>
                  <button type="submit" className="flex-[2] py-4 bg-emerald-900 text-white rounded-2xl font-black text-xs uppercase shadow-lg shadow-emerald-900/20">Simpan</button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
