
import React, { useState } from 'react';
import { User, UserRole } from '../types';

interface UserListProps {
  users: User[];
  onManageUser: (action: 'ADD' | 'UPDATE' | 'DELETE', userData: User) => void;
}

const UserList: React.FC<UserListProps> = ({ users, onManageUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('STAFF');

  const openAddModal = () => {
    setEditingUser(null);
    setFullName('');
    setUsername('');
    setPassword('');
    setRole('STAFF');
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setFullName(user.fullName);
    setUsername(user.username);
    setPassword(user.password);
    setRole(user.role);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userData: User = {
      id: editingUser?.id || `u-${Date.now()}`,
      fullName,
      username,
      password,
      role,
      status: editingUser?.status || 'Aktif'
    };
    onManageUser(editingUser ? 'UPDATE' : 'ADD', userData);
    setIsModalOpen(false);
  };

  const toggleStatus = (user: User) => {
    onManageUser('UPDATE', { 
      ...user, 
      status: user.status === 'Aktif' ? 'Non-Aktif' : 'Aktif' 
    });
  };

  return (
    <div className="animate-app pb-10">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Staff & Akses</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Kontrol Keamanan Sistem</p>
        </div>
        <button 
          onClick={openAddModal}
          className="w-10 h-10 bg-emerald-900 text-yellow-400 rounded-xl flex items-center justify-center shadow-lg active:scale-90"
        >
          <i className="fas fa-plus"></i>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {users.map((user) => (
          <div key={user.id} className="bg-white p-6 rounded-[2rem] border border-slate-50 shadow-sm relative overflow-hidden group">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg ${
                  user.role === 'ADMIN' ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'
                }`}>
                  {user.fullName.charAt(0)}
                </div>
                <div>
                  <h4 className="font-black text-slate-900 tracking-tight">{user.fullName}</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">@{user.username}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEditModal(user)} className="w-8 h-8 bg-slate-50 text-slate-400 rounded-lg flex items-center justify-center">
                  <i className="fas fa-edit text-xs"></i>
                </button>
                {user.username !== 'admin' && (
                  <button onClick={() => onManageUser('DELETE', user)} className="w-8 h-8 bg-rose-50 text-rose-400 rounded-lg flex items-center justify-center">
                    <i className="fas fa-trash-alt text-xs"></i>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
              <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                user.role === 'ADMIN' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
              }`}>
                {user.role}
              </span>
              
              <button 
                onClick={() => user.username !== 'admin' && toggleStatus(user)}
                disabled={user.username === 'admin'}
                className={`text-[9px] font-black uppercase tracking-widest flex items-center gap-2 ${
                  user.status === 'Aktif' ? 'text-emerald-500' : 'text-slate-300'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'Aktif' ? 'bg-emerald-500 shadow-sm' : 'bg-slate-300'}`}></span>
                {user.status}
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-t-[3rem] md:rounded-[2.5rem] shadow-2xl p-10 animate-app">
            <div className="w-12 h-1.5 bg-slate-100 rounded-full mx-auto mb-8 md:hidden"></div>
            <h3 className="text-xl font-black text-slate-900 mb-8 text-center">Data Staff</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required type="text" placeholder="Nama Lengkap" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none font-bold" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              <input required type="text" placeholder="Username" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none font-bold" value={username} onChange={(e) => setUsername(e.target.value)} />
              <input required type="text" placeholder="Password" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none font-bold" value={password} onChange={(e) => setPassword(e.target.value)} />
              <div className="flex gap-2">
                 {['STAFF', 'ADMIN'].map((r) => (
                   <button key={r} type="button" onClick={() => setRole(r as UserRole)} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase border ${role === r ? 'bg-emerald-900 text-white shadow-lg' : 'bg-white text-slate-400 border-slate-100'}`}>{r}</button>
                 ))}
              </div>
              <button type="submit" className="w-full bg-emerald-900 text-yellow-400 py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-emerald-900/20 mt-4">Simpan Akun</button>
              <button type="button" onClick={() => setIsModalOpen(false)} className="w-full py-4 text-slate-400 font-black text-xs uppercase">Batal</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
