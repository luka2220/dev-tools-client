import { create } from "zustand";

interface UserState {
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  token: null,
  isAuthenticated: false,
  login: (token: string) => set({ token, isAuthenticated: true }),
  logout: () => set({ token: null, isAuthenticated: false }),
}));