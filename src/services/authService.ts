import type { User } from '@/types';
import { mockUser } from './mockData';
import { validatePassword } from '@/utils/validators';
import { MOCK_2FA_TOKEN } from '@/config/constants';

// In-memory store for registered users (mock)
let users: (User & { password: string })[] = [
  { ...mockUser, password: 'senha123' },
];

let currentSession: User | null = null;



export function login(email: string, password: string): User {
  const user = users.find(
    (u) => u.email === email && u.password === password
  );
  if (!user) {
    throw new Error('Credenciais inválidas.');
  }
  const { password: _pw, ...userWithoutPassword } = user;
  currentSession = userWithoutPassword;
  return userWithoutPassword;
}

export function register(name: string, email: string, password: string): User {
  validatePassword(password);

  if (users.find((u) => u.email === email)) {
    throw new Error('E-mail já cadastrado.');
  }

  const newUser: User & { password: string } = {
    id: `user-${Date.now()}`,
    name,
    email,
    twoFactorEnabled: false,
    password,
  };

  users.push(newUser);

  const { password: _pw, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
}

export function verify2FA(token: string): boolean {
  if (token !== MOCK_2FA_TOKEN) {
    throw new Error('Token 2FA inválido.');
  }
  return true;
}

export function logout(): void {
  currentSession = null;
}

export function uploadAvatar(file: File): string {
  const allowedTypes = ['image/jpeg', 'image/png'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Formato inválido. Use JPG ou PNG.');
  }

  const maxSizeBytes = 2 * 1024 * 1024; // 2 MB
  if (file.size > maxSizeBytes) {
    throw new Error('Arquivo muito grande. Tamanho máximo: 2 MB.');
  }

  // Simulate returning a URL
  const fakeUrl = `https://cdn.climatech.app/avatars/${Date.now()}.jpg`;
  return fakeUrl;
}

export function getCurrentSession(): User | null {
  return currentSession;
}
