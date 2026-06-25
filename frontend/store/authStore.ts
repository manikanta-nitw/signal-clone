import { create } from "zustand";

interface User {
  id: string;
  phone: string;
  display_name: string;
  avatar_url: string | null;
  is_online: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  loadFromStorage: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  setAuth: (user, token) => {
    localStorage.setItem("signal_token", token);
    localStorage.setItem("signal_user", JSON.stringify(user));
    set({ user, token });
  },
  logout: () => {
    localStorage.removeItem("signal_token");
    localStorage.removeItem("signal_user");
    set({ user: null, token: null });
  },
  loadFromStorage: () => {
    const token = localStorage.getItem("signal_token");
    const userStr = localStorage.getItem("signal_user");
    
    if (token && userStr && userStr !== "undefined") {
      try {
        const user = JSON.parse(userStr);
        set({ token, user });
      } catch (e) {
        console.error("Failed to parse user from storage", e);
        localStorage.removeItem("signal_token");
        localStorage.removeItem("signal_user");
      }
    }
  },
}));