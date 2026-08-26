export type LotStatus = "draft" | "pending" | "active" | "finished";
export type LotSubmittedBy = "admin" | "client";
export type LotRequestStatus = "pending" | "approved" | "rejected";

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string;
  whatsapp: string;
  created_at: string;
}

export interface Lot {
  id: string;
  title: string;
  description: string;
  images: string[];
  starting_price: number;
  current_price: number;
  end_time: string;
  status: LotStatus;
  branch_id: string | null;
  submitted_by: LotSubmittedBy;
  winner_phone: string | null;
  winner_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Bid {
  id: string;
  lot_id: string;
  user_name: string;
  user_phone: string;
  amount: number;
  created_at: string;
}

export interface LotRequest {
  id: string;
  client_name: string;
  client_phone: string;
  title: string;
  description: string;
  images: string[];
  status: LotRequestStatus;
  created_at: string;
}

export interface Admin {
  id: string;
  login: string;
  password_hash: string;
  created_at: string;
}

export interface AuctionScheduleDate {
  id: string;
  trade_date: string;
  created_at: string;
}
