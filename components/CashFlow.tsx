
import React, { useState } from 'react';
import { Transaction, TransactionType, User } from '../types';

interface CashFlowProps {
  transactions: Transaction[];
  onAddTransaction: (transaction: Transaction) => void;
  currentUser?: User;
}

const CashFlow: React.FC<CashFlowProps> = ({ transactions, onAddTransaction, currentUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [type, setType] = useState<TransactionType>('INCOME');
  const [category, setCategory] = useState('Lainnya');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const isAdmin = currentUser?.role === 'ADMIN';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || !description || !isAdmin) return;

    const newTransaction: Transaction = {
      id: `t-manual-${Date.now()}`,
      date,
      amount,
      type,
      description,
      category
    };

    onAddTransaction(newTransaction);
    setIsModalOpen(false);
    setDescription('');
    setAmount(0);
    setType('INCOME');
    setCategory('Lainnya');
    setDate(new Date().toISOString().split('T')[0]);
  };

  const categories = type === 'INCOME' 
    ? ['SPP', 'Donasi', 'Sponsorship', 'Pendaftaran', 'Lainnya']
    : ['Operasional', 'Gaji Pelatih', 'Peralatan', 'Sewa Lapangan', 'Lainnya'];

  return (
    <div className="animate-app pb-12">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Arus Kas</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Sinkronisasi Keuangan {isAdmin ? '(Akses Penuh)' : '(Hanya Lihat)'}</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-12 h-12 bg-emerald-900 text-yellow-400 rounded-2xl flex items-center justify-center shadow-xl active:scale-90 transition-transform"
          >
            <i className="fas fa-plus text-lg"></i>
          </button>
        )}
      </header>

      {/* Summary Cards Row */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-emerald-50 p-4 rounded-3xl border border-emerald-100">
           <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">Masuk</p>
           <p className="text-sm font-black text-emerald-900">
             Rp {transactions.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0).toLocaleString()}
           </p>
        </div>
        <div className="bg-rose-50 p-4 rounded-3xl border border-rose-100">
           <p className="text-[8px] font-black text-rose-600 uppercase tracking-widest mb-1">Keluar</p>
           <p className="text-sm font-black text-rose-900">
             Rp {transactions.filter(t => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0).toLocaleString()}
           </p>
        </div>
      </div>

      <div className="space-y-3">
        {transactions.length > 0 ? (
          transactions
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map((t) => (
              <div key={t.id} className="bg-white p-5 rounded-[1.8rem] border border-slate-50 shadow-sm flex items-center justify-between group">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg ${
                    t.category === 'SPP' ? 'bg-blue-50 text-blue-600' :
                    t.type === 'INCOME' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                  }`}>
                    <i className={`fas ${t.category === 'SPP' ? 'fa-user-check' : (t.type === 'INCOME' ? 'fa-arrow-down' : 'fa-arrow-up')}`}></i>
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-900 leading-tight truncate max-w-[140px] md:max-w-xs">{t.description}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[9px] font-bold text-slate-400">{t.date}</span>
                      <span className={`text-[7px] px-1.5 py-0.5 rounded font-black uppercase tracking-tighter ${
                        t.category === 'SPP' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'
                      }`}>{t.category}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-black ${
                    t.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'
                  }`}>
                    {t.type === 'INCOME' ? '+' : '-'} {t.amount.toLocaleString()}
                  </p>
                  <p className="text-[8px] text-slate-300 font-bold uppercase">IDR</p>
                </div>
              </div>
            ))
        ) : (
          <div className="py-20 text-center bg-white rounded-[2.5rem] border border-dashed border-slate-200">
             <i className="fas fa-folder-open text-3xl text-slate-200 mb-4"></i>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Belum Ada Transaksi</p>
          </div>
        )}
      </div>

      {/* Add Transaction Modal */}
      {isModalOpen && isAdmin && (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-t-[3rem] md:rounded-[2.5rem] shadow-2xl p-8 md:p-10 animate-app">
            <div className="w-12 h-1.5 bg-slate-100 rounded-full mx-auto mb-8 md:hidden"></div>
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Pencatatan Manual</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400"><i className="fas fa-times"></i></button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex p-1 bg-slate-100 rounded-2xl mb-4">
                <button 
                  type="button" 
                  onClick={() => { setType('INCOME'); setCategory('Lainnya'); }}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${type === 'INCOME' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}
                >
                  Masuk
                </button>
                <button 
                  type="button" 
                  onClick={() => { setType('EXPENSE'); setCategory('Lainnya'); }}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${type === 'EXPENSE' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400'}`}
                >
                  Keluar
                </button>
              </div>

              <div className="space-y-3">
                <input required type="text" placeholder="Keterangan" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm" value={description} onChange={(e) => setDescription(e.target.value)} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="relative">
                     <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-400 text-xs">Rp</span>
                     <input required type="number" placeholder="Jumlah" className="w-full pl-14 pr-6 py-4 bg-slate-50 rounded-2xl outline-none font-black text-sm" value={amount || ''} onChange={(e) => setAmount(Number(e.target.value))} />
                   </div>
                   <input required type="date" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div>
                   <label className="block text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 px-1">Kategori</label>
                   <div className="flex flex-wrap gap-2">
                     {categories.map((cat) => (
                       <button 
                        key={cat} 
                        type="button" 
                        onClick={() => setCategory(cat)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black border transition-all ${category === cat ? 'bg-emerald-900 border-emerald-900 text-yellow-400 shadow-md' : 'bg-white border-slate-100 text-slate-400'}`}
                       >
                         {cat}
                       </button>
                     ))}
                   </div>
                </div>
              </div>

              <button 
                type="submit" 
                className={`w-full py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl mt-6 transition-all active:scale-95 ${
                  type === 'INCOME' ? 'bg-emerald-900 text-yellow-400 shadow-emerald-900/20' : 'bg-rose-600 text-white shadow-rose-600/20'
                }`}
              >
                Simpan Transaksi
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CashFlow;
