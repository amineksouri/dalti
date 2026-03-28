import { create } from "zustand";
import { allAgencies, type Agency } from "@/data/agencies";

export interface Ticket {
  id: string;
  agencyId: string;
  number: number;
  status: "waiting" | "called" | "skipped";
  createdAt: Date;
}

interface UserTicket {
  ticket: Ticket;
  agencyName: string;
}

interface QueueStore {
  agencies: Agency[];
  userTicket: UserTicket | null;
  dashboardAgencyId: string | null;

  takeTicket: (agencyId: string) => void;
  nextClient: (agencyId: string) => void;
  skipTicket: (agencyId: string) => void;
  recallTicket: (agencyId: string) => void;
  togglePause: (agencyId: string) => void;
  loginDashboard: (agencyId: string) => void;
  logoutDashboard: () => void;
  getAgency: (id: string) => Agency | undefined;
}

export const useQueueStore = create<QueueStore>((set, get) => ({
  agencies: [...allAgencies],
  userTicket: null,
  dashboardAgencyId: null,

  getAgency: (id: string) => get().agencies.find((a) => a.id === id),

  takeTicket: (agencyId: string) => {
    set((state) => {
      const agencies = state.agencies.map((a) => {
        if (a.id !== agencyId) return a;
        const maxNum = a.queueNumbers.length > 0 ? Math.max(...a.queueNumbers) : a.currentNumber;
        const newNum = maxNum + 1;
        return { ...a, queueNumbers: [...a.queueNumbers, newNum] };
      });
      const agency = agencies.find((a) => a.id === agencyId)!;
      const ticketNumber = agency.queueNumbers[agency.queueNumbers.length - 1];
      return {
        agencies,
        userTicket: {
          ticket: {
            id: `t-${Date.now()}`,
            agencyId,
            number: ticketNumber,
            status: "waiting",
            createdAt: new Date(),
          },
          agencyName: agency.name,
        },
      };
    });
  },

  nextClient: (agencyId: string) => {
    set((state) => {
      const agencies = state.agencies.map((a) => {
        if (a.id !== agencyId || a.queueNumbers.length === 0) return a;
        const [, ...rest] = a.queueNumbers;
        return { ...a, currentNumber: a.currentNumber + 1, queueNumbers: rest };
      });
      const userTicket = state.userTicket;
      let updatedTicket = userTicket;
      if (userTicket && userTicket.ticket.agencyId === agencyId) {
        const agency = agencies.find((a) => a.id === agencyId)!;
        if (userTicket.ticket.number <= agency.currentNumber) {
          updatedTicket = { ...userTicket, ticket: { ...userTicket.ticket, status: "called" } };
        }
      }
      return { agencies, userTicket: updatedTicket };
    });
  },

  skipTicket: (agencyId: string) => {
    set((state) => {
      const agencies = state.agencies.map((a) => {
        if (a.id !== agencyId || a.queueNumbers.length === 0) return a;
        const [skipped, ...rest] = a.queueNumbers;
        return { ...a, currentNumber: a.currentNumber + 1, queueNumbers: [...rest, skipped] };
      });
      return { agencies };
    });
  },

  recallTicket: (agencyId: string) => {
    // Re-announce current number (no state change needed, UI will flash)
    set((state) => ({ ...state }));
  },

  togglePause: (agencyId: string) => {
    set((state) => ({
      agencies: state.agencies.map((a) =>
        a.id === agencyId ? { ...a, status: a.status === "paused" ? "open" : "paused" } : a
      ),
    }));
  },

  loginDashboard: (agencyId: string) => set({ dashboardAgencyId: agencyId }),
  logoutDashboard: () => set({ dashboardAgencyId: null }),
}));
