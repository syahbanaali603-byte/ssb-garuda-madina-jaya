
import React, { useState } from 'react';
import { Player, PlayerRating, User } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface PlayerRatingsProps {
  players: Player[];
  ratings: PlayerRating[];
  onSaveRating: (rating: PlayerRating) => void;
  currentUser?: User;
}

const PlayerRatings: React.FC<PlayerRatingsProps> = ({ players, ratings, onSaveRating, currentUser }) => {
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [technical, setTechnical] = useState(5);
  const [physical, setPhysical] = useState(5);
  const [discipline, setDiscipline] = useState(5);
  const [notes, setNotes] = useState('');

  const isAdmin = currentUser?.role === 'ADMIN';
  const activePlayers = players.filter(p => p.status === 'Aktif');

  const handleEditRating = (player: Player) => {
    const existing = ratings.find(r => r.playerId === player.id);
    setSelectedPlayer(player);
    if (existing) {
      setTechnical(existing.technical);
      setPhysical(existing.physical);
      setDiscipline(existing.discipline);
      setNotes(existing.notes);
    } else {
      setTechnical(5);
      setPhysical(5);
      setDiscipline(5);
      setNotes('');
    }
  };

  const exportToPDF = () => {
    if (!isAdmin) return;
    const doc = new jsPDF();
    const title = `Rapor Penilaian Pemain SSB Garuda Madina Jaya`;
    const dateStr = new Date().toLocaleDateString('id-ID');

    doc.setFontSize(18);
    doc.text(title, 14, 22);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Dicetak pada: ${dateStr}`, 14, 30);

    const tableData = activePlayers.map((p, index) => {
      const rating = ratings.find(r => r.playerId === p.id);
      const avg = rating ? ((rating.technical + rating.physical + rating.discipline) / 3).toFixed(1) : '-';
      return [
        index + 1,
        p.name,
        rating ? rating.technical : '-',
        rating ? rating.physical : '-',
        rating ? rating.discipline : '-',
        avg,
        rating ? rating.notes : '-'
      ];
    });

    autoTable(doc, {
      startY: 40,
      head: [['No', 'Pemain', 'Teknik', 'Fisik', 'Disiplin', 'Rata', 'Catatan']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [6, 78, 59], textColor: [250, 204, 21] },
      styles: { fontSize: 8 }
    });

    doc.save(`Rapor_Garuda_Madina_${new Date().getTime()}.pdf`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayer) return;

    const rating: PlayerRating = {
      playerId: selectedPlayer.id,
      technical,
      physical,
      discipline,
      notes,
      lastUpdated: new Date().toISOString().split('T')[0]
    };

    onSaveRating(rating);
    setSelectedPlayer(null);
  };

  const RatingBar = ({ label, value, setter, color }: any) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center px-1">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</label>
        <span className={`text-xs font-black ${color}`}>{value}/10</span>
      </div>
      <input 
        type="range" min="1" max="10" 
        value={value} 
        onChange={(e) => setter(parseInt(e.target.value))}
        className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
      />
    </div>
  );

  return (
    <div className="animate-app pb-10">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Nilai Pemain</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Rapor Kualitas & Perkembangan</p>
        </div>
        {isAdmin && (
          <button 
            onClick={exportToPDF}
            className="w-12 h-12 bg-emerald-900 text-yellow-400 rounded-2xl flex items-center justify-center shadow-xl active:scale-90 transition-transform"
          >
            <i className="fas fa-file-export text-lg"></i>
          </button>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activePlayers.map((player) => {
          const rating = ratings.find(r => r.playerId === player.id);
          const avg = rating ? ((rating.technical + rating.physical + rating.discipline) / 3).toFixed(1) : '-';

          return (
            <div key={player.id} className="bg-white p-5 rounded-[2rem] border border-slate-50 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-black">
                    {player.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 text-xs leading-tight">{player.name}</h4>
                    <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Siswa SSB</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="block text-[8px] font-black text-slate-300 uppercase">Rata-rata</span>
                  <span className="text-sm font-black text-emerald-600">{avg}</span>
                </div>
              </div>

              {rating ? (
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-slate-50 p-2 rounded-xl text-center">
                    <p className="text-[7px] font-black text-slate-400 uppercase">Teknik</p>
                    <p className="text-[10px] font-black text-slate-700">{rating.technical}</p>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl text-center">
                    <p className="text-[7px] font-black text-slate-400 uppercase">Fisik</p>
                    <p className="text-[10px] font-black text-slate-700">{rating.physical}</p>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl text-center">
                    <p className="text-[7px] font-black text-slate-400 uppercase">Disiplin</p>
                    <p className="text-[10px] font-black text-slate-700">{rating.discipline}</p>
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center bg-slate-50 rounded-xl mb-4">
                  <p className="text-[9px] font-bold text-slate-300 uppercase italic">Belum Dinilai</p>
                </div>
              )}

              <button 
                onClick={() => handleEditRating(player)}
                className="w-full py-3 bg-white border border-emerald-900 text-emerald-900 rounded-2xl font-black text-[9px] uppercase tracking-widest active:bg-emerald-50 transition-all"
              >
                {rating ? 'Edit Nilai' : 'Beri Nilai'}
              </button>
            </div>
          );
        })}
      </div>

      {selectedPlayer && (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-sm rounded-t-[3rem] md:rounded-[2.5rem] shadow-2xl p-10 animate-app">
            <div className="w-12 h-1.5 bg-slate-100 rounded-full mx-auto mb-8 md:hidden"></div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Evaluasi Pemain</h3>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-8">{selectedPlayer.name}</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <RatingBar label="Kualitas Teknik" value={technical} setter={setTechnical} color="text-blue-600" />
              <RatingBar label="Kapasitas Fisik" value={physical} setter={setPhysical} color="text-rose-600" />
              <RatingBar label="Kedisiplinan" value={discipline} setter={setDiscipline} color="text-amber-600" />
              
              <div>
                <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Catatan Pelatih</label>
                <textarea 
                  className="w-full px-4 py-3 bg-slate-50 rounded-2xl outline-none font-medium text-xs h-20 resize-none"
                  placeholder="Berikan masukan singkat..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setSelectedPlayer(null)} className="flex-1 py-4 text-slate-400 font-black text-[10px] uppercase">Batal</button>
                <button type="submit" className="flex-[2] py-4 bg-emerald-900 text-yellow-400 rounded-2xl font-black text-[10px] uppercase shadow-lg shadow-emerald-900/20">Simpan Rapor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlayerRatings;
