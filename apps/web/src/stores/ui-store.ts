import { create } from 'zustand';

interface UIState {
  /** Panel de navegacion en movil (< 900px). En escritorio siempre visible. */
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

/**
 * Store de estado de UI global (no relacionado a datos del servidor).
 * Para datos del servidor (expedientes, clientes, etc.) se usa React Query, no Zustand.
 */
export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: false,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),
}));
