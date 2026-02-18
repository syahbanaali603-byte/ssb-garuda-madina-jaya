
import { Player, Transaction, User } from './types';

export const INITIAL_PLAYERS: Player[] = [];

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_USERS: User[] = [
  {
    id: 'u-1',
    username: 'admin',
    password: 'admin',
    fullName: 'Super Admin Garuda',
    role: 'ADMIN',
    status: 'Aktif'
  }
];

export const COLORS = {
  primary: '#064e3b', // Emerald 900
  secondary: '#facc15', // Yellow 400
  accent: '#059669', // Emerald 600
  danger: '#dc2626', // Red 600
  success: '#16a34a', // Green 600
};
