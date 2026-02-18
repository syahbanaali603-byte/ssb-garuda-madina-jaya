
export interface Player {
  id: string;
  name: string;
  monthlyFee: number;
  weeklyCashFee: number;
  lastPaymentDate: string; // Tanggal terakhir bayar SPP
  lastWeeklyPaymentDate: string; // Tanggal terakhir bayar KAS
  totalPaid: number;
  totalArrears: number; 
  status: 'Aktif' | 'Non-Aktif' | 'Cuti';
}

export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: TransactionType;
  description: string;
  category: 'SPP' | 'KAS_MINGGUAN' | 'Donasi' | 'Sponsorship' | 'Pendaftaran' | 'Operasional' | 'Gaji Pelatih' | 'Peralatan' | 'Sewa Lapangan' | 'Lainnya';
}

export type UserRole = 'ADMIN' | 'STAFF';

export interface User {
  id: string;
  username: string;
  password: string;
  fullName: string;
  role: UserRole;
  status: 'Aktif' | 'Non-Aktif';
  lastLogin?: string;
}

export interface AttendanceRecord {
  playerId: string;
  date: string;
  status: 'Hadir' | 'Izin' | 'Alpa';
}

export interface PlayerRating {
  playerId: string;
  technical: number;
  physical: number;
  discipline: number;
  notes: string;
  lastUpdated: string;
}

export interface AppState {
  players: Player[];
  transactions: Transaction[];
  users: User[];
  attendance: AttendanceRecord[];
  ratings: PlayerRating[];
  currentUser?: User;
  logoUrl?: string;
}

export enum View {
  DASHBOARD = 'DASHBOARD',
  PLAYERS = 'PLAYERS',
  TRANSACTIONS = 'TRANSACTIONS',
  ATTENDANCE = 'ATTENDANCE',
  RATINGS = 'RATINGS',
  USERS = 'USERS'
}
