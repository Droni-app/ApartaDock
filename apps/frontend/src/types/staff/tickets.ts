import type { Ticket as UserTicket, TicketReply } from '@/types/user/tickets'

export type { TicketReply }

export interface TicketRequester {
  id: number;
  fullName: string | null;
  email?: string;
  phone?: string | null;
}

export interface Ticket extends UserTicket {
  user?: TicketRequester;
}

export interface TicketStatusSummary {
  status: string;
  total: number;
}

export interface TicketUpdate {
  status?: string;
  priority?: string | null;
}

export interface NewTicketReply {
  content: string;
  attachment: string | null;
  status?: string;
}
