import { create } from "zustand";
import { allAgencies, type Agency } from "@/data/agencies";

export type TicketSource = "online" | "physical";

export interface Ticket {
  id: string;
  userId: string | null; // null for physical/anonymous tickets
  ticketNumber: number;
  agencyId: string;
  agencyName: string;
  wilaya: string;
  city: string;
  serviceType: string;
  status: "waiting" | "called" | "skipped" | "served";
  source: TicketSource;
  createdAt: string; // ISO
}

interface QueueStore {
  agencies: Agency[];
  tickets: Ticket[];
  dashboardAgencyId: string | null;

  takeTicket: (agencyId: string, opts: { userId: string | null; source: TicketSource }) => Ticket | null;
  nextClient: (agencyId: string) => void;
  skipTicket: (agencyId: string) => void;
  recallTicket: (agencyId: string) => void;
  togglePause: (agencyId: string) => void;
  loginDashboard: (agencyId: string) => void;
  logoutDashboard: () => void;
  getAgency: (id: string) => Agency | undefined;
}

// Seed mock tickets for the queue numbers already present on each agency,
// randomly assigning a source (online / physical) so the dashboard reflects
// realistic mixed traffic for the prototype.
function seedTickets(agencies: Agency[]): Ticket[] {
  const seeded: Ticket[] = [];
  for (const a of agencies) {
    for (const num of a.queueNumbers) {
      seeded.push({
        id: `seed-${a.id}-${num}`,
        userId: null,
        ticketNumber: num,
        agencyId: a.id,
        agencyName: a.name,
        wilaya: a.wilayaName,
        city: a.cityName,
        serviceType: a.type,
        status: "waiting",
        source: Math.random() < 0.5 ? "online" : "physical",
        createdAt: new Date(Date.now() - num * 60_000).toISOString(),
      });
    }
  }
  return seeded;
}

export const useQueueStore = create<QueueStore>((set, get) => ({
  agencies: [...allAgencies],
  tickets: seedTickets(allAgencies),
  dashboardAgencyId: null,

  getAgency: (id) => get().agencies.find((a) => a.id === id),

  takeTicket: (agencyId, { userId, source }) => {
    const agencyBefore = get().agencies.find((a) => a.id === agencyId);
    if (!agencyBefore) return null;
    const maxNum =
      agencyBefore.queueNumbers.length > 0
        ? Math.max(...agencyBefore.queueNumbers)
        : agencyBefore.currentNumber;
    const newNum = maxNum + 1;

    const ticket: Ticket = {
      id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId,
      ticketNumber: newNum,
      agencyId,
      agencyName: agencyBefore.name,
      wilaya: agencyBefore.wilayaName,
      city: agencyBefore.cityName,
      serviceType: agencyBefore.type,
      status: "waiting",
      source,
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      agencies: state.agencies.map((a) =>
        a.id === agencyId ? { ...a, queueNumbers: [...a.queueNumbers, newNum] } : a
      ),
      tickets: [...state.tickets, ticket],
    }));
    return ticket;
  },

  nextClient: (agencyId) => {
    set((state) => {
      const agency = state.agencies.find((a) => a.id === agencyId);
      if (!agency || agency.queueNumbers.length === 0) return state;
      const [calledNumber, ...rest] = agency.queueNumbers;
      const newCurrent = calledNumber;
      const agencies = state.agencies.map((a) =>
        a.id === agencyId ? { ...a, currentNumber: newCurrent, queueNumbers: rest } : a
      );
      const tickets = state.tickets.map((t) => {
        if (t.agencyId !== agencyId) return t;
        if (t.ticketNumber === newCurrent) return { ...t, status: "called" as const };
        if (t.status === "called") return { ...t, status: "served" as const };
        return t;
      });
      return { ...state, agencies, tickets };
    });
  },

  skipTicket: (agencyId) => {
    set((state) => {
      const agency = state.agencies.find((a) => a.id === agencyId);
      if (!agency || agency.queueNumbers.length === 0) return state;
      const [skipped, ...rest] = agency.queueNumbers;
      const agencies = state.agencies.map((a) =>
        a.id === agencyId ? { ...a, queueNumbers: [...rest, skipped] } : a
      );
      const tickets = state.tickets.map((t) =>
        t.agencyId === agencyId && t.ticketNumber === skipped ? { ...t, status: "skipped" as const } : t
      );
      return { ...state, agencies, tickets };
    });
  },

  recallTicket: () => set((state) => ({ ...state })),

  togglePause: (agencyId) => {
    set((state) => ({
      agencies: state.agencies.map((a) =>
        a.id === agencyId ? { ...a, status: a.status === "paused" ? "open" : "paused" } : a
      ),
    }));
  },

  loginDashboard: (agencyId) => set({ dashboardAgencyId: agencyId }),
  logoutDashboard: () => set({ dashboardAgencyId: null }),
}));
