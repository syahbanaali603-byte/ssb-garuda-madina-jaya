
import React, { useState, useEffect, useCallback } from 'react';
import { AppState, View, Player, Transaction, User, AttendanceRecord, PlayerRating } from './types';
import { INITIAL_PLAYERS, INITIAL_TRANSACTIONS, INITIAL_USERS } from './constants';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import PlayerList from './components/PlayerList';
import CashFlow from './components/CashFlow';
import UserList from './components/UserList';
import Attendance from './components/Attendance';
import PlayerRatings from './components/PlayerRatings';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeView, setActiveView] = useState<View>(View.DASHBOARD);
  
  const [appState, setAppState] = useState<AppState>(() => {
    const savedLogo = localStorage.getItem('ssb_logo');
    const savedPlayers = localStorage.getItem('ssb_players');
    const savedTransactions = localStorage.getItem('ssb_transactions');
    const savedUsers = localStorage.getItem('ssb_users');
    const savedAttendance = localStorage.getItem('ssb_attendance');
    const savedRatings = localStorage.getItem('ssb_ratings');
    
    return {
      players: savedPlayers ? JSON.parse(savedPlayers) : INITIAL_PLAYERS,
      transactions: savedTransactions ? JSON.parse(savedTransactions) : INITIAL_TRANSACTIONS,
      users: savedUsers ? JSON.parse(savedUsers) : INITIAL_USERS,
      attendance: savedAttendance ? JSON.parse(savedAttendance) : [],
      ratings: savedRatings ? JSON.parse(savedRatings) : [],
      logoUrl: savedLogo || undefined
    };
  });

  const syncArrears = useCallback(() => {
    setAppState(prev => {
      let changed = false;
      const now = new Date();
      const newPlayers = prev.players.map(player => {
        if (player.status !== 'Aktif') return player;
        const lastPaid = new Date(player.lastWeeklyPaymentDate || player.id);
        let checkDate = new Date(lastPaid);
        checkDate.setDate(checkDate.getDate() + 1);

        let missedThursdays = 0;
        while (checkDate <= now) {
          if (checkDate.getDay() === 4) missedThursdays++;
          checkDate.setDate(checkDate.getDate() + 1);
        }

        if (missedThursdays > 0) {
          changed = true;
          const debt = missedThursdays * (player.weeklyCashFee || 5000);
          return {
            ...player,
            totalArrears: player.totalArrears + debt,
            lastWeeklyPaymentDate: now.toISOString().split('T')[0] 
          };
        }
        return player;
      });

      if (changed) {
        localStorage.setItem('ssb_players', JSON.stringify(newPlayers));
        return { ...prev, players: newPlayers };
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    if (isLoggedIn) syncArrears();
  }, [isLoggedIn, syncArrears]);

  const updateLogo = (url: string) => {
    setAppState(prev => ({ ...prev, logoUrl: url }));
    localStorage.setItem('ssb_logo', url);
  };

  const importAllData = (newData: AppState) => {
    if (window.confirm('Peringatan: Mengimpor data akan menimpa seluruh data yang ada saat ini. Lanjutkan?')) {
      setAppState(prev => ({
        ...newData,
        currentUser: prev.currentUser // Tetap gunakan user yang sedang login
      }));
      localStorage.setItem('ssb_players', JSON.stringify(newData.players));
      localStorage.setItem('ssb_transactions', JSON.stringify(newData.transactions));
      localStorage.setItem('ssb_users', JSON.stringify(newData.users));
      localStorage.setItem('ssb_attendance', JSON.stringify(newData.attendance));
      localStorage.setItem('ssb_ratings', JSON.stringify(newData.ratings));
      if (newData.logoUrl) localStorage.setItem('ssb_logo', newData.logoUrl);
      
      alert('Data berhasil dipulihkan!');
      window.location.reload();
    }
  };

  const addPlayer = (player: Player) => {
    setAppState(prev => {
      const newPlayers = [...prev.players, player];
      localStorage.setItem('ssb_players', JSON.stringify(newPlayers));
      return { ...prev, players: newPlayers };
    });
  };

  const updatePlayer = (updatedPlayer: Player, newTransaction?: Transaction) => {
    setAppState(prev => {
      const newPlayers = prev.players.map(p => p.id === updatedPlayer.id ? updatedPlayer : p);
      const newTransactions = newTransaction ? [...prev.transactions, newTransaction] : prev.transactions;
      localStorage.setItem('ssb_players', JSON.stringify(newPlayers));
      localStorage.setItem('ssb_transactions', JSON.stringify(newTransactions));
      return { ...prev, players: newPlayers, transactions: newTransactions };
    });
  };

  const addTransaction = (transaction: Transaction) => {
    setAppState(prev => {
      const newTransactions = [...prev.transactions, transaction];
      localStorage.setItem('ssb_transactions', JSON.stringify(newTransactions));
      return { ...prev, transactions: newTransactions };
    });
  };

  const saveAttendance = (records: AttendanceRecord[]) => {
    setAppState(prev => {
      const logicDate = records.length > 0 ? records[0].date : new Date().toISOString().split('T')[0];
      const filtered = prev.attendance.filter(r => r.date !== logicDate);
      const newAttendance = [...filtered, ...records];
      localStorage.setItem('ssb_attendance', JSON.stringify(newAttendance));
      return { ...prev, attendance: newAttendance };
    });
  };

  const saveRating = (rating: PlayerRating) => {
    setAppState(prev => {
      const filtered = prev.ratings.filter(r => r.playerId !== rating.playerId);
      const newRatings = [...filtered, rating];
      localStorage.setItem('ssb_ratings', JSON.stringify(newRatings));
      return { ...prev, ratings: newRatings };
    });
  };

  const manageUser = (action: 'ADD' | 'UPDATE' | 'DELETE', userData: User) => {
    setAppState(prev => {
      let newUsers = [...prev.users];
      let updatedCurrentUser = prev.currentUser;
      if (action === 'ADD') newUsers.push(userData);
      else if (action === 'UPDATE') {
        newUsers = newUsers.map(u => u.id === userData.id ? userData : u);
        if (prev.currentUser?.id === userData.id) updatedCurrentUser = userData;
      } else if (action === 'DELETE') newUsers = newUsers.filter(u => u.id !== userData.id);
      localStorage.setItem('ssb_users', JSON.stringify(newUsers));
      return { ...prev, users: newUsers, currentUser: updatedCurrentUser };
    });
  };

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = appState.users.find(u => u.username === username && u.password === password);
    if (foundUser) {
      if (foundUser.status === 'Non-Aktif') return setError('Akun dinonaktifkan.');
      setAppState(prev => ({ ...prev, currentUser: foundUser }));
      setIsLoggedIn(true);
      setError('');
    } else setError('Username/Password salah.');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setAppState(prev => ({ ...prev, currentUser: undefined }));
    setActiveView(View.DASHBOARD);
  };

  return (
    isLoggedIn ? (
      <Layout 
        activeView={activeView} 
        setView={setActiveView} 
        onLogout={handleLogout} 
        logoUrl={appState.logoUrl} 
        currentUser={appState.currentUser}
      >
        {activeView === View.DASHBOARD && (
          <Dashboard 
            state={appState} 
            onUpdateLogo={updateLogo} 
            onManageUser={manageUser} 
            setView={setActiveView}
            onImportData={importAllData}
          />
        )}
        {activeView === View.PLAYERS && <PlayerList players={appState.players} onAddPlayer={addPlayer} onUpdatePlayer={updatePlayer} logoUrl={appState.logoUrl} currentUser={appState.currentUser} />}
        {activeView === View.ATTENDANCE && <Attendance players={appState.players} records={appState.attendance} onSaveAttendance={saveAttendance} currentUser={appState.currentUser} />}
        {activeView === View.RATINGS && <PlayerRatings players={appState.players} ratings={appState.ratings} onSaveRating={saveRating} currentUser={appState.currentUser} />}
        {activeView === View.TRANSACTIONS && <CashFlow transactions={appState.transactions} onAddTransaction={addTransaction} currentUser={appState.currentUser} />}
        {activeView === View.USERS && <UserList users={appState.users} onManageUser={manageUser} />}
      </Layout>
    ) : (
      <div className="min-h-screen flex items-center justify-center bg-emerald-900 px-6">
        <div className="w-full max-w-md bg-white rounded-[2rem] p-8 md:p-12 shadow-2xl">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
              {appState.logoUrl ? <img src={appState.logoUrl} className="w-full h-full object-cover rounded-3xl" /> : <i className="fas fa-eagle text-emerald-900 text-4xl"></i>}
            </div>
            <h1 className="text-xl font-black uppercase leading-tight">SSB GARUDA MADINA JAYA FINANCE</h1>
            <p className="text-slate-400 text-sm mt-2">Sistem Informasi Keuangan</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <input required type="text" placeholder="Username" className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" value={username} onChange={e => setUsername(e.target.value)} />
            <input required type="password" placeholder="Password" className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" value={password} onChange={e => setPassword(e.target.value)} />
            {error && <p className="text-rose-500 text-xs font-bold text-center">{error}</p>}
            <button className="w-full bg-emerald-900 text-yellow-400 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl transition-transform active:scale-95">MASUK</button>
          </form>
        </div>
      </div>
    )
  );
};

export default App;
