import { create } from "zustand";

export const useThemeStore = create((set) => ({
  theme: localStorage.getItem("meshup-theme") || "coffee",
  setTheme: (theme) => {
    localStorage.setItem("meshup-theme", theme);
    set({ theme });
  },
}));