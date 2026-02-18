
import React, { useState, useEffect, useRef } from 'react';
import { Player, AttendanceRecord, User } from '../types';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface AttendanceProps {
  players: Player[];
  records: AttendanceRecord[];
  onSaveAttendance: (records: AttendanceRecord[]) => void;
  currentUser?: User;
}

const Attendance: React.FC<AttendanceProps> = ({ players, records, onSaveAttendance, currentUser }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentAttendance, setCurrentAttendance] = useState<Record<string, 'Hadir' | 'Izin' | 'Alpa'>>({});
  const [isScanning, setIsScanning] = useState(false);
  const [scannerMsg, setScannerMsg] = useState<string | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  const isAdmin = currentUser?.role === 'ADMIN';
  const activePlayers = players.filter(p => p.status === 'Aktif');

  const handleStatusChange = (playerId: string, status: 'Hadir' | 'Izin' | 'Alpa') => {
    setCurrentAttendance(prev => ({ ...prev, [playerId]: status }));
  };

  const handleSave = () => {
    const newRecords: AttendanceRecord[] = activePlayers.map(p => ({
      playerId: p.id,
      date: date,
      status: currentAttendance[p.id] || 'Alpa'
    }));
    onSaveAttendance(newRecords);
    alert('Absensi berhasil disimpan!');
  };

  const exportToPDF = () => {
    if (!isAdmin) return;
    const doc = new jsPDF();
    const title = `Laporan Absensi SSB Garuda Madina Jaya`;
    const subTitle = `Tanggal: ${date}`;

    doc.setFontSize(18);
    doc.text(title, 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(subTitle, 14, 30);

    const tableData = activePlayers.map((p, index) => [
      index + 1,
      p.name,
      currentAttendance[p.id] || 'Alpa'
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['No', 'Nama Pemain', 'Status Kehadiran']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [6, 78, 59], textColor: [250, 204, 21] },
      styles: { fontSize: 9 }
    });

    doc.save(`Absensi_Garuda_${date}.pdf`);
  };

  const loadExisting = () => {
    const existing = records.filter(r => r.date === date);
    const map: Record<string, 'Hadir' | 'Izin' | 'Alpa'> = {};
    existing.forEach(r => map[r.playerId] = r.status);
    setCurrentAttendance(map);
  };

  useEffect(() => {
    loadExisting();
  }, [date, records]);

  const startScanner = () => {
    setIsScanning(true);
    setScannerMsg(null);
    setTimeout(() => {
      const scanner = new Html5QrcodeScanner(
        "qr-reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        /* verbose= */ false
      );

      scanner.render(onScanSuccess, onScanFailure);
      scannerRef.current = scanner;
    }, 100);
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  function onScanSuccess(decodedText: string) {
    const player = activePlayers.find(p => p.id === decodedText);
    if (player) {
      handleStatusChange(player.id, 'Hadir');
      setScannerMsg(`Berhasil! ${player.name} hadir.`);
    } else {
      setScannerMsg("QR Code tidak valid atau siswa tidak aktif.");
    }
  }

  function onScanFailure(error: any) {}

  return (
    <div className="animate-app pb-10">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Absensi Siswa</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Pencatatan Kehadiran Latihan</p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <button 
              onClick={exportToPDF}
              className="w-12 h-12 bg-white border border-slate-100 text-emerald-900 rounded-2xl flex items-center justify-center shadow-sm active:scale-90 transition-transform"
            >
              <i className="fas fa-file-pdf text-lg"></i>
            </button>
          )}
          <button 
            onClick={startScanner}
            className="w-12 h-12 bg-emerald-900 text-yellow-400 rounded-2xl flex items-center justify-center shadow-xl active:scale-90 transition-transform"
          >
            <i className="fas fa-qrcode text-lg"></i>
          </button>
        </div>
      </header>

      {isScanning && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-6">
          <div className="w-full max-w-md bg-white rounded-[2.5rem] p-8 overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Scan QR Card</h3>
              <button onClick={stopScanner} className="text-slate-400"><i className="fas fa-times"></i></button>
            </div>
            
            <div id="qr-reader" className="w-full"></div>
            
            {scannerMsg && (
              <div className={`mt-6 p-4 rounded-2xl text-center text-[10px] font-black uppercase tracking-widest ${
                scannerMsg.includes('Berhasil') ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
              }`}>
                {scannerMsg}
              </div>
            )}
            
            <p className="mt-6 text-center text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
              Arahkan kamera ke QR Code<br/>pada kartu anggota pemain
            </p>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="w-full md:w-auto">
            <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Pilih Tanggal</label>
            <input 
              type="date" 
              className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <div className="flex-1 bg-emerald-50 px-4 py-2 rounded-xl text-center">
              <span className="block text-[8px] font-black text-emerald-600 uppercase">Hadir</span>
              <span className="text-sm font-black text-emerald-900">{Object.values(currentAttendance).filter(v => v === 'Hadir').length}</span>
            </div>
            <div className="flex-1 bg-amber-50 px-4 py-2 rounded-xl text-center">
              <span className="block text-[8px] font-black text-amber-600 uppercase">Izin</span>
              <span className="text-sm font-black text-amber-900">{Object.values(currentAttendance).filter(v => v === 'Izin').length}</span>
            </div>
            <div className="flex-1 bg-rose-50 px-4 py-2 rounded-xl text-center">
              <span className="block text-[8px] font-black text-rose-600 uppercase">Alpa</span>
              <span className="text-sm font-black text-rose-900">{Object.values(currentAttendance).filter(v => v === 'Alpa').length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {activePlayers.map((player) => (
          <div key={player.id} className="bg-white p-4 rounded-2xl border border-slate-50 shadow-sm flex items-center justify-between">
            <div>
              <h4 className="font-black text-slate-900 text-sm leading-tight">{player.name}</h4>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Siswa Aktif</p>
            </div>
            <div className="flex gap-1">
              {[
                { s: 'Hadir', c: 'bg-emerald-500 text-white', i: 'fa-check' },
                { s: 'Izin', c: 'bg-amber-500 text-white', i: 'fa-envelope' },
                { s: 'Alpa', c: 'bg-rose-500 text-white', i: 'fa-times' }
              ].map((btn) => (
                <button
                  key={btn.s}
                  onClick={() => handleStatusChange(player.id, btn.s as any)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                    currentAttendance[player.id] === btn.s ? btn.c : 'bg-slate-50 text-slate-300'
                  }`}
                >
                  <i className={`fas ${btn.i} text-xs`}></i>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <button 
          onClick={handleSave}
          className="w-full py-5 bg-emerald-900 text-yellow-400 rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-emerald-900/20 active:scale-95 transition-all"
        >
          Simpan Absensi
        </button>
      </div>
    </div>
  );
};

export default Attendance;
