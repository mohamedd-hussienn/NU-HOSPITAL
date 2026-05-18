import { create } from "zustand";

export const useUserStore = create((set) => ({
  notificationsOpen: false,
  sidebarOpen: false,
  setNotificationsOpen: (notificationsOpen) => set({ notificationsOpen }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen })
}));
