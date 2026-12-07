/**
 * Database schema types for Water-Jal matching the existing Supabase schema.
 * Uses TypeScript `type` aliases so every table satisfies Supabase's GenericSchema constraint.
 */

export type UserRole = "customer" | "supplier" | "admin";
export type SignupRole = "customer" | "supplier";

export type DeliverySlot = "now" | "morning" | "evening";
export type PaymentMode = "cod" | "upi";
export type OrderStatus = "placed" | "accepted" | "out_for_delivery" | "delivered" | "cancelled";

export type ProfileRow = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
};

export type SupplierRow = {
  id: string;
  owner_id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  /** Managed by a Postgres trigger from lat/lng. Never write from client/server inserts. */
  location: unknown;
  service_radius_km: number;
  can_price: number;
  delivery_fee: number;
  is_available: boolean;
  rating_avg: number;
  rating_count: number;
  created_at: string;
};

export type OrderRow = {
  id: string;
  customer_id: string;
  supplier_id: string;
  quantity: number;
  delivery_address: string;
  slot: DeliverySlot;
  payment_mode: PaymentMode;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
};

export type ReviewRow = {
  id: string;
  order_id: string;
  customer_id: string;
  supplier_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
};

export type NearbySupplierResult = {
  id: string;
  name: string;
  address: string;
  can_price: number;
  delivery_fee: number;
  rating_avg: number;
  rating_count: number;
  distance_km: number;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id: string;
          full_name?: string | null;
          phone?: string | null;
          role?: UserRole;
        };
        Update: {
          full_name?: string | null;
          phone?: string | null;
        };
        Relationships: [];
      };
      suppliers: {
        Row: SupplierRow;
        Insert: {
          owner_id: string;
          name: string;
          address: string;
          lat: number;
          lng: number;
          service_radius_km: number;
          can_price: number;
          delivery_fee: number;
          is_available?: boolean;
        };
        Update: {
          name?: string;
          address?: string;
          lat?: number;
          lng?: number;
          service_radius_km?: number;
          can_price?: number;
          delivery_fee?: number;
          is_available?: boolean;
        };
        Relationships: [];
      };
      orders: {
        Row: OrderRow;
        Insert: {
          customer_id: string;
          supplier_id: string;
          quantity: number;
          delivery_address: string;
          slot: DeliverySlot;
          payment_mode: PaymentMode;
        };
        Update: {
          status?: OrderStatus;
        };
        Relationships: [];
      };
      reviews: {
        Row: ReviewRow;
        Insert: {
          order_id: string;
          customer_id: string;
          supplier_id: string;
          rating: number;
          comment?: string | null;
        };
        Update: {
          rating?: number;
          comment?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      nearby_suppliers: {
        Args: {
          user_lat: number;
          user_lng: number;
          radius_km: number;
        };
        Returns: NearbySupplierResult[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
