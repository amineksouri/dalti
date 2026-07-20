import { create } from "zustand";
import { allAgencies, type Agency } from "@/data/agencies";
import { supabase } from "@/integrations/supabase/client";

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

  takeTicket: (agencyId: string, opts: { userId: string | null; source: TicketSource }) => Promise<Ticket | null>;
  nextClient: (agencyId: string) => void;
  serveCurrent: (agencyId: string) => void;
  skipTicket: (agencyId: string) => void;
  recallTicket: (agencyId: string) => void;
  togglePause: (agencyId: string) => void;
  loginDashboard: (agencyId: string) => void;
  logoutDashboard: () => void;
  getAgency: (id: string) => Agency | undefined;
}

// -------- Agency operating hours (Algeria local time) --------
// Hospitals & clinics are 24/7; everything else operates 07:00 – 19:00.
export const AGENCY_OPEN_HOUR = 7;
export const AGENCY_CLOSE_HOUR = 19;
const ALWAYS_OPEN_TYPES = new Set(["Public Hospital", "Public Clinic", "Private Clinic"]);

export function isAgency24_7(agency: Pick<Agency, "type">): boolean {
  return ALWAYS_OPEN_TYPES.has(agency.type);
}
export function isAgencyOpenNow(agency: Pick<Agency, "type">, now: Date = new Date()): boolean {
  if (isAgency24_7(agency)) return true;
  const h = now.getHours();
  return h >= AGENCY_OPEN_HOUR && h < AGENCY_CLOSE_HOUR;
}

function isLocalOnlyTicketId(id: string): boolean {
  return id.startsWith("seed-") || id.startsWith("mock-");
}

// Seed mock tickets for the queue numbers already present on each agency,
// randomly assigning a source (online / physical) so the dashboard reflects
// realistic mixed traffic for the prototype. These stay local — never persisted.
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

type RemoteRow = {
  id: string;
  user_id: string | null;
  ticket_number: number;
  agency_id: string;
  agency_name: string;
  wilaya: string;
  city: string;
  service_type: string;
  status: string;
  source: string;
  created_at: string;
};

function toTicket(row: RemoteRow): Ticket {
  return {
    id: row.id,
    userId: row.user_id,
    ticketNumber: row.ticket_number,
    agencyId: row.agency_id,
    agencyName: row.agency_name,
    wilaya: row.wilaya,
    city: row.city,
    serviceType: row.service_type,
    status: (row.status as Ticket["status"]) ?? "waiting",
    source: (row.source as TicketSource) ?? "online",
    createdAt: row.created_at,
  };
}

export const useQueueStore = create<QueueStore>((set, get) => ({
  agencies: [...allAgencies],
  tickets: seedTickets(allAgencies),
  dashboardAgencyId: null,

  getAgency: (id) => get().agencies.find((a) => a.id === id),

  takeTicket: async (agencyId, { userId, source }) => {
    const agencyBefore = get().agencies.find((a) => a.id === agencyId);
    if (!agencyBefore) return null;
    if (!isAgencyOpenNow(agencyBefore)) return null;
    const maxNum =
      agencyBefore.queueNumbers.length > 0
        ? Math.max(...agencyBefore.queueNumbers)
        : agencyBefore.currentNumber;
    const newNum = maxNum + 1;

    // Update local queueNumbers immediately so the client sees position/wait.
    set((state) => ({
      agencies: state.agencies.map((a) =>
        a.id === agencyId ? { ...a, queueNumbers: [...a.queueNumbers, newNum] } : a
      ),
    }));

    // Persist to the shared backend. Realtime will echo the row into
    // `tickets` for every open client / dashboard.
    const { data, error } = await supabase
      .from("tickets")
      .insert({
        user_id: userId,
        ticket_number: newNum,
        agency_id: agencyId,
        agency_name: agencyBefore.name,
        wilaya: agencyBefore.wilayaName,
        city: agencyBefore.cityName,
        service_type: agencyBefore.type,
        status: "waiting",
        source, // client always passes "online"
      })
      .select()
      .single();

    if (error || !data) {
      console.error("takeTicket insert failed", error);
      return null;
    }
    const ticket = toTicket(data as RemoteRow);
    // Optimistic local insert (dedup by id if realtime beat us).
    set((state) =>
      state.tickets.find((t) => t.id === ticket.id)
        ? state
        : { ...state, tickets: [...state.tickets, ticket] }
    );

    // -------- Simulated live queue --------
    // Add 1–3 local-only mock tickets AFTER the user's ticket so the queue
    // keeps moving as the operator advances it. These are prototype-only
    // and never persisted to the backend.
    const extra = 1 + Math.floor(Math.random() * 3);
    const mockTickets: Ticket[] = [];
    let cursor = newNum;
    for (let i = 0; i < extra; i++) {
      cursor += 1;
      mockTickets.push({
        id: `mock-${agencyId}-${cursor}-${Date.now()}-${i}`,
        userId: null,
        ticketNumber: cursor,
        agencyId,
        agencyName: agencyBefore.name,
        wilaya: agencyBefore.wilayaName,
        city: agencyBefore.cityName,
        serviceType: agencyBefore.type,
        status: "waiting",
        source: Math.random() < 0.5 ? "online" : "physical",
        createdAt: new Date().toISOString(),
      });
    }
    if (mockTickets.length > 0) {
      set((state) => ({
        agencies: state.agencies.map((a) =>
          a.id === agencyId
            ? { ...a, queueNumbers: [...a.queueNumbers, ...mockTickets.map((m) => m.ticketNumber)] }
            : a
        ),
        tickets: [...state.tickets, ...mockTickets],
      }));
    }

    return ticket;
  },


  nextClient: (agencyId) => {
    const state = get();
    const agency = state.agencies.find((a) => a.id === agencyId);
    if (!agency || agency.queueNumbers.length === 0) return;
    const [calledNumber, ...rest] = agency.queueNumbers;
    const newCurrent = calledNumber;

    const previouslyCalled = state.tickets.find(
      (t) => t.agencyId === agencyId && t.status === "called"
    );
    const nowCalled = state.tickets.find(
      (t) => t.agencyId === agencyId && t.ticketNumber === newCurrent
    );

    set((s) => ({
      agencies: s.agencies.map((a) =>
        a.id === agencyId ? { ...a, currentNumber: newCurrent, queueNumbers: rest } : a
      ),
      tickets: s.tickets.map((t) => {
        if (t.agencyId !== agencyId) return t;
        if (t.ticketNumber === newCurrent) return { ...t, status: "called" as const };
        if (t.status === "called") return { ...t, status: "served" as const };
        return t;
      }),
    }));

    // Persist so client apps subscribed via realtime see the new status.
    if (previouslyCalled && !isLocalOnlyTicketId(previouslyCalled.id)) {
      supabase.from("tickets").update({ status: "served" }).eq("id", previouslyCalled.id).then(() => {});
    }
    if (nowCalled && !isLocalOnlyTicketId(nowCalled.id)) {
      supabase.from("tickets").update({ status: "called" }).eq("id", nowCalled.id).then(() => {});
    }
  },

  serveCurrent: (agencyId) => {
    const state = get();
    const agency = state.agencies.find((a) => a.id === agencyId);
    if (!agency) return;
    const currentTicket = state.tickets.find(
      (t) => t.agencyId === agencyId && t.ticketNumber === agency.currentNumber && (t.status === "called" || t.status === "waiting")
    );
    set((s) => ({
      agencies: s.agencies.map((a) =>
        a.id === agencyId ? { ...a, currentNumber: 0 } : a
      ),
      tickets: s.tickets.map((t) =>
        currentTicket && t.id === currentTicket.id ? { ...t, status: "served" as const } : t
      ),
    }));
    if (currentTicket && !isLocalOnlyTicketId(currentTicket.id)) {
      supabase.from("tickets").update({ status: "served" }).eq("id", currentTicket.id).then(() => {});
    }
  },

  skipTicket: (agencyId) => {
    const state = get();
    const agency = state.agencies.find((a) => a.id === agencyId);
    if (!agency || agency.queueNumbers.length === 0) return;
    const [skipped, ...rest] = agency.queueNumbers;
    const skippedTicket = state.tickets.find(
      (t) => t.agencyId === agencyId && t.ticketNumber === skipped
    );

    set((s) => ({
      agencies: s.agencies.map((a) =>
        a.id === agencyId ? { ...a, queueNumbers: [...rest, skipped] } : a
      ),
      tickets: s.tickets.map((t) =>
        t.agencyId === agencyId && t.ticketNumber === skipped
          ? { ...t, status: "skipped" as const }
          : t
      ),
    }));

    if (skippedTicket && !isLocalOnlyTicketId(skippedTicket.id)) {
      supabase.from("tickets").update({ status: "skipped" }).eq("id", skippedTicket.id).then(() => {});
    }
  },

  recallTicket: (agencyId) => {
    const state = get();
    const agency = state.agencies.find((a) => a.id === agencyId);
    if (!agency) return;
    const skipped = [...state.tickets]
      .filter((t) => t.agencyId === agencyId && t.status === "skipped")
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0];
    if (!skipped) return;

    set((s) => ({
      agencies: s.agencies.map((a) => {
        if (a.id !== agencyId) return a;
        const filtered = a.queueNumbers.filter((n) => n !== skipped.ticketNumber);
        return { ...a, queueNumbers: [skipped.ticketNumber, ...filtered] };
      }),
      tickets: s.tickets.map((t) =>
        t.id === skipped.id ? { ...t, status: "waiting" as const } : t
      ),
    }));

    if (!isLocalOnlyTicketId(skipped.id)) {
      supabase.from("tickets").update({ status: "waiting" }).eq("id", skipped.id).then(() => {});
    }
  },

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

// -------- Business-day boundary (queues reset at 19:00 local time) --------
export const BUSINESS_DAY_END_HOUR = 19;

export function currentBusinessDayStart(now: Date = new Date()): Date {
  const start = new Date(now);
  start.setHours(BUSINESS_DAY_END_HOUR, 0, 0, 0);
  if (now.getTime() < start.getTime()) {
    start.setDate(start.getDate() - 1);
  }
  return start;
}

function resetLocalQueues() {
  const cutoff = currentBusinessDayStart().getTime();
  useQueueStore.setState((s) => ({
    agencies: s.agencies.map((a) => ({ ...a, currentNumber: 0, queueNumbers: [] })),
    tickets: s.tickets.filter((t) => new Date(t.createdAt).getTime() >= cutoff),
  }));
}

async function archivePreviousBusinessDayTickets() {
  const cutoff = currentBusinessDayStart().toISOString();
  await supabase
    .from("tickets")
    .update({ status: "served" })
    .lt("created_at", cutoff)
    .in("status", ["waiting", "called", "skipped"]);
}

let lastBusinessDayStart = currentBusinessDayStart().getTime();
function checkDailyReset() {
  const nowStart = currentBusinessDayStart().getTime();
  if (nowStart !== lastBusinessDayStart) {
    lastBusinessDayStart = nowStart;
    archivePreviousBusinessDayTickets().catch(() => {});
    resetLocalQueues();
  }
}
if (typeof window !== "undefined") {
  setInterval(checkDailyReset, 30_000);
}

// -------- Realtime sync with the backend --------
// One-shot bootstrap so every mounted client (agency dashboard or user app)
// sees the same tickets and stays in sync live.
let syncStarted = false;
function upsertTicket(row: RemoteRow) {
  const incoming = toTicket(row);
  useQueueStore.setState((s) => {
    const idx = s.tickets.findIndex((t) => t.id === incoming.id);
    if (idx === -1) return { tickets: [...s.tickets, incoming] };
    const copy = s.tickets.slice();
    copy[idx] = incoming;
    return { tickets: copy };
  });
  // Keep the agency's local queueNumbers / currentNumber in sync so dashboards
  // opened on another device reflect the same state.
  useQueueStore.setState((s) => ({
    agencies: s.agencies.map((a) => {
      if (a.id !== incoming.agencyId) return a;
      let queueNumbers = a.queueNumbers;
      let currentNumber = a.currentNumber;
      if (incoming.status === "waiting") {
        if (!queueNumbers.includes(incoming.ticketNumber)) {
          queueNumbers = [...queueNumbers, incoming.ticketNumber];
        }
      } else {
        queueNumbers = queueNumbers.filter((n) => n !== incoming.ticketNumber);
      }
      if (incoming.status === "called") {
        currentNumber = incoming.ticketNumber;
      }
      return { ...a, queueNumbers, currentNumber };
    }),
  }));
}

export function startTicketSync() {
  if (syncStarted) return;
  syncStarted = true;
  const cutoff = currentBusinessDayStart().toISOString();
  supabase
    .from("tickets")
    .select("*")
    .gte("created_at", cutoff)
    .order("created_at", { ascending: true })
    .then(({ data }) => {
      if (!data) return;
      for (const row of data as RemoteRow[]) upsertTicket(row);
    });


  supabase
    .channel("public:tickets")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "tickets" },
      (payload) => {
        if (payload.eventType === "DELETE") {
          const oldRow = payload.old as { id?: string };
          if (!oldRow?.id) return;
          useQueueStore.setState((s) => ({
            tickets: s.tickets.filter((t) => t.id !== oldRow.id),
          }));
          return;
        }
        upsertTicket(payload.new as RemoteRow);
      }
    )
    .subscribe();
}

startTicketSync();
