
import React, { useState } from 'react';
import { Player, Transaction, User } from '../types';
import QRCode from 'react-qr-code';
import { jsPDF } from 'jspdf';

interface PlayerListProps {
  players: Player[];
  onAddPlayer: (player: Player) => void;
  onUpdatePlayer: (player: Player, transaction?: Transaction) => void;
  logoUrl?: string;
  currentUser?: User;
}

const PlayerList: React.FC<PlayerListProps> = ({ players, onAddPlayer, onUpdatePlayer, logoUrl, currentUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterArrearsOnly, setFilterArrearsOnly] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  
  const isAdmin = currentUser?.role === 'ADMIN';
  const isThursday = new Date().getDay() === 4;

  // New Player States
  const [newName, setNewName] = useState('');
  const [newFee, setNewFee] = useState(150000);
  const [newWeeklyFee, setNewWeeklyFee] = useState(5000);
  const [newArrears, setNewArrears] = useState(0);
  const [newStatus, setNewStatus] = useState<'Aktif' | 'Non-Aktif' | 'Cuti'>('Aktif');

  // Payment States
  const [payAmount, setPayAmount] = useState(0);
  const [payCategory, setPayCategory] = useState<'SPP' | 'KAS_MINGGUAN'>('SPP');

  const filteredPlayers = players.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) && 
    (filterArrearsOnly ? p.totalArrears > 0 : true)
  );

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !isAdmin) return;

    const player: Player = {
      id: `G-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newName,
      monthlyFee: Number(newFee),
      weeklyCashFee: Number(newWeeklyFee),
      lastPaymentDate: new Date().toISOString().split('T')[0],
      lastWeeklyPaymentDate: new Date().toISOString().split('T')[0],
      totalPaid: 0,
      totalArrears: Number(newArrears),
      status: newStatus
    };

    onAddPlayer(player);
    setIsAddModalOpen(false);
    
    // Reset form
    setNewName('');
    setNewFee(150000);
    setNewWeeklyFee(5000);
    setNewArrears(0);
  };

  const exportMemberCard = async (player: Player) => {
    if (!isAdmin) return;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [54, 85.6] });
    
    // Header
    doc.setFillColor(6, 78, 59);
    doc.rect(0, 0, 54, 18, 'F');
    if (logoUrl) try { doc.addImage(logoUrl, 'PNG', 4, 3, 12, 12); } catch (e) {}
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9); doc.setFont('helvetica', 'bold');
    doc.text('SSB GARUDA', 18, 8);
    doc.setFontSize(7); doc.text('MADINA JAYA', 18, 12);
    
    // Aksen Kuning
    doc.setFillColor(250, 204, 21);
    doc.rect(0, 18, 54, 1.5, 'F');

    // QR Code Conversion
    const svg = document.querySelector("#qr-export-container svg") as SVGGraphicsElement;
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
      
      await new Promise((resolve) => {
        img.onload = () => {
          canvas.width = 800; canvas.height = 800;
          if (ctx) { ctx.fillStyle = "white"; ctx.fillRect(0,0,800,800); ctx.drawImage(img, 0, 0, 800, 800); }
          const pngData = canvas.toDataURL("image/png");
          doc.addImage(pngData, 'PNG', 11, 30, 32, 32);
          resolve(true);
        };
      });
    }

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(10);
    doc.text(player.name.toUpperCase(), 27, 72, { align: 'center' });
    doc.setFontSize(7);
    doc.text(`ID: ${player.id}`, 27, 78, { align: 'center' });
    
    doc.save(`MemberCard_${player.name.replace(/\s+/g, '_')}.pdf`);
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayer || !isAdmin) return;
    const date = new Date().toISOString().split('T')[0];
    const amount = Number(payAmount);

    onUpdatePlayer(
      {
        ...selectedPlayer,
        totalPaid: selectedPlayer.totalPaid + amount,
        totalArrears: Math.max(0, selectedPlayer.totalArrears - amount),
        lastPaymentDate: payCategory === 'SPP' ? date : selectedPlayer.lastPaymentDate,
        lastWeeklyPaymentDate: payCategory === 'KAS_MINGGUAN' ? date : selectedPlayer.lastWeeklyPaymentDate
      },
      {
        id: `t-${Date.now()}`,
        date,
        amount,
        type: 'INCOME',
        description: `${payCategory} - ${selectedPlayer.name}`,
        category: payCategory
      }
    );
    setIsPayModalOpen(false);
  };

  return (
    <div className="animate-app pb-10">
      <header className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black">Data Siswa</h2>
          {isThursday && <p className="text-[10px] text-emerald-600 font-bold animate-pulse">HARI KAS MINGGUAN (KAMIS)</p>}
        </div>
        {isAdmin && (
          <button onClick={() => setIsAddModalOpen(true)} className="w-12 h-12 bg-emerald-900 text-yellow-400 rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-transform">
            <i className="fas fa-plus"></i>
          </button>
        )}
      </header>

      <div className="space-y-3 mb-6">
        <div className="relative">
          <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-300"></i>
          <input type="text" placeholder="Cari nama siswa..." className="w-full pl-12 pr-6 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm outline-none font-medium" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <button onClick={() => setFilterArrearsOnly(!filterArrearsOnly)} className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase border tracking-widest transition-all ${filterArrearsOnly ? 'bg-rose-500 text-white border-rose-500 shadow-lg shadow-rose-200' : 'bg-white text-slate-400 border-slate-100'}`}>
          {filterArrearsOnly ? 'Menampilkan Penunggak' : 'Semua Pemain'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPlayers.length > 0 ? filteredPlayers.map(player => (
          <div key={player.id} className="bg-white p-6 rounded-[2rem] border border-slate-50 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg ${player.status === 'Aktif' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                  {player.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-black text-slate-900 leading-tight">{player.name}</h4>
                  <div className="flex gap-2 items-center mt-1">
                    <span className="text-[8px] bg-slate-100 px-2 py-0.5 rounded font-black text-slate-500 uppercase">{player.id}</span>
                    <span className={`text-[8px] px-2 py-0.5 rounded font-black uppercase ${player.status === 'Aktif' ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>{player.status}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => { setSelectedPlayer(player); setIsQrModalOpen(true); }} className="w-9 h-9 bg-slate-50 text-emerald-700 rounded-xl flex items-center justify-center hover:bg-emerald-50 transition-colors">
                <i className="fas fa-qrcode"></i>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="bg-slate-50 p-3 rounded-2xl">
                <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Tunggakan</p>
                <p className={`text-xs font-black ${player.totalArrears > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>Rp {player.totalArrears.toLocaleString()}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl">
                <p className="text-[8px] font-black text-slate-400 uppercase mb-1">SPP/Bulan</p>
                <p className="text-xs font-black text-slate-700">Rp {player.monthlyFee.toLocaleString()}</p>
              </div>
            </div>
            {isAdmin && (
              <button onClick={() => { setSelectedPlayer(player); setPayAmount(player.weeklyCashFee); setPayCategory('KAS_MINGGUAN'); setIsPayModalOpen(true); }} className="w-full py-4 bg-emerald-900 text-yellow-400 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-emerald-900/10 active:scale-95 transition-transform">PROSES BAYAR</button>
            )}
          </div>
        )) : (
          <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border border-dashed border-slate-200">
             <i className="fas fa-user-slash text-4xl text-slate-200 mb-4"></i>
             <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Siswa tidak ditemukan</p>
          </div>
        )}
      </div>

      {/* Add Player Modal */}
      {isAddModalOpen && isAdmin && (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-t-[3rem] md:rounded-[2.5rem] shadow-2xl p-10 animate-app">
            <div className="w-12 h-1.5 bg-slate-100 rounded-full mx-auto mb-8 md:hidden"></div>
            <h3 className="text-xl font-black text-slate-900 text-center mb-8">Pendaftaran Siswa Baru</h3>
            <form onSubmit={handleSubmitAdd} className="space-y-4">
              <div>
                <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Nama Lengkap</label>
                <input required type="text" placeholder="Masukkan nama siswa..." className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm" value={newName} onChange={(e) => setNewName(e.target.value)} />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">SPP Bulanan</label>
                  <input required type="number" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm" value={newFee} onChange={(e) => setNewFee(Number(e.target.value))} />
                </div>
                <div>
                  <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Kas Mingguan</label>
                  <input required type="number" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm" value={newWeeklyFee} onChange={(e) => setNewWeeklyFee(Number(e.target.value))} />
                </div>
              </div>

              <div>
                <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Tunggakan Awal (Opsional)</label>
                <input type="number" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm text-rose-600" value={newArrears} onChange={(e) => setNewArrears(Number(e.target.value))} />
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 py-4 text-slate-400 font-black text-xs uppercase">Batal</button>
                <button type="submit" className="flex-[2] py-4 bg-emerald-900 text-yellow-400 rounded-2xl font-black text-xs uppercase shadow-xl shadow-emerald-900/20">Daftarkan Siswa</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Modal */}
      {isPayModalOpen && selectedPlayer && (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-t-[3rem] md:rounded-[2.5rem] p-10 shadow-2xl animate-app">
            <h3 className="text-xl font-black text-center mb-6">Pembayaran {selectedPlayer.name}</h3>
            <div className="flex p-1.5 bg-slate-100 rounded-2xl mb-6">
              <button type="button" onClick={() => { setPayCategory('KAS_MINGGUAN'); setPayAmount(selectedPlayer.weeklyCashFee); }} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${payCategory === 'KAS_MINGGUAN' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}>KAS</button>
              <button type="button" onClick={() => { setPayCategory('SPP'); setPayAmount(selectedPlayer.monthlyFee); }} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${payCategory === 'SPP' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}>SPP</button>
            </div>
            <form onSubmit={handlePayment} className="space-y-6">
              <div className="relative">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-300">Rp</span>
                <input required type="number" className="w-full pl-14 pr-6 py-5 bg-emerald-50 rounded-2xl text-2xl font-black text-center outline-none text-emerald-900" value={payAmount} onChange={e => setPayAmount(Number(e.target.value))} />
              </div>
              <div className="flex gap-4">
                <button type="button" onClick={() => setIsPayModalOpen(false)} className="flex-1 font-black text-xs text-slate-400 uppercase">BATAL</button>
                <button type="submit" className="flex-[2] py-4 bg-emerald-900 text-yellow-400 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">KONFIRMASI</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Modal */}
      {isQrModalOpen && selectedPlayer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-6 backdrop-blur-sm">
          <div className="bg-white w-full max-w-xs rounded-[3rem] overflow-hidden shadow-2xl text-center animate-app">
            <div className="bg-emerald-900 p-8 flex items-center justify-between">
              <div className="text-left">
                <p className="text-white font-black text-sm leading-none uppercase tracking-tighter">SSB GARUDA</p>
                <p className="text-yellow-400 font-bold text-[9px] leading-none tracking-widest">MADINA JAYA</p>
              </div>
              <button onClick={() => setIsQrModalOpen(false)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white"><i className="fas fa-times text-xs"></i></button>
            </div>
            <div className="p-10">
              <div id="qr-export-container" className="mb-8 p-6 bg-white rounded-3xl border-2 border-slate-50 inline-block shadow-inner">
                <QRCode value={selectedPlayer.id} size={160} />
              </div>
              <h4 className="font-black text-2xl uppercase mb-1 tracking-tight">{selectedPlayer.name}</h4>
              <p className="text-emerald-600 text-[11px] font-black uppercase tracking-[0.2em] mb-8">ID: {selectedPlayer.id}</p>
              {isAdmin && (
                <button onClick={() => exportMemberCard(selectedPlayer)} className="w-full py-5 bg-emerald-900 text-yellow-400 rounded-3xl font-black text-xs uppercase shadow-xl shadow-emerald-900/20 active:scale-95 transition-transform">CETAK KARTU (PDF)</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlayerList;
