export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      admin_audit: {
        Row: {
          action: string
          actor_id: string
          business_id: string | null
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          business_id?: string | null
          created_at?: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string
          business_id?: string | null
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      administrative_communes: {
        Row: {
          name: string
          wilaya_id: number
        }
        ComputedFields: never
        Insert: {
          name: string
          wilaya_id: number
        }
        Update: {
          name?: string
          wilaya_id?: number
        }
        Relationships: []
      }
      business_details: {
        Row: {
          ai: string
          business_id: string
          legal_information: string
          legal_status: string
          nis: string
          registration_number: string
          tax_number: string
        }
        ComputedFields: never
        Insert: {
          ai?: string
          business_id: string
          legal_information?: string
          legal_status: string
          nis?: string
          registration_number?: string
          tax_number?: string
        }
        Update: {
          ai?: string
          business_id?: string
          legal_information?: string
          legal_status?: string
          nis?: string
          registration_number?: string
          tax_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_details_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_files: {
        Row: {
          business_id: string
          created_at: string
          id: string
          kind: string
          label: string
          path: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          kind: string
          label: string
          path: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          kind?: string
          label?: string
          path?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_files_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_hours: {
        Row: {
          all_day: boolean
          business_id: string
          closed: boolean
          closes_at: string
          opens_at: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          all_day?: boolean
          business_id: string
          closed?: boolean
          closes_at?: string
          opens_at?: string
          weekday: number
        }
        Update: {
          all_day?: boolean
          business_id?: string
          closed?: boolean
          closes_at?: string
          opens_at?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "business_hours_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_registration_attempts: {
        Row: {
          attempts: number
          key: string
          started_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          key: string
          started_at?: string
        }
        Update: {
          attempts?: number
          key?: string
          started_at?: string
        }
        Relationships: []
      }
      businesses: {
        Row: {
          address: string
          category: string
          city: string
          created_at: string
          description: string
          email: string
          id: string
          name: string
          owner_id: string
          phone: string
          rejection_reason: string
          status: string
          updated_at: string
          wilaya_id: number
        }
        ComputedFields: never
        Insert: {
          address: string
          category: string
          city: string
          created_at?: string
          description?: string
          email: string
          id?: string
          name: string
          owner_id: string
          phone: string
          rejection_reason?: string
          status?: string
          updated_at?: string
          wilaya_id: number
        }
        Update: {
          address?: string
          category?: string
          city?: string
          created_at?: string
          description?: string
          email?: string
          id?: string
          name?: string
          owner_id?: string
          phone?: string
          rejection_reason?: string
          status?: string
          updated_at?: string
          wilaya_id?: number
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          kind: string
          read_at: string | null
          ticket_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          read_at?: string | null
          ticket_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          read_at?: string | null
          ticket_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_auth_sessions: {
        Row: {
          created_at: string
          revoked_at: string | null
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          revoked_at?: string | null
          session_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          revoked_at?: string | null
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_dzd: number
          business_id: string
          created_at: string
          currency: string
          id: string
          plan_id: string
          provider: string
          provider_reference: string | null
          reference: string | null
          status: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_dzd: number
          business_id: string
          created_at?: string
          currency?: string
          id?: string
          plan_id: string
          provider: string
          provider_reference?: string | null
          reference?: string | null
          status?: string
          verified_at?: string | null
        }
        Update: {
          amount_dzd?: number
          business_id?: string
          created_at?: string
          currency?: string
          id?: string
          plan_id?: string
          provider?: string
          provider_reference?: string | null
          reference?: string | null
          status?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          free_access: boolean
          free_until: string | null
          id: boolean
          privacy_text: string
          terms_text: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          free_access?: boolean
          free_until?: string | null
          id?: boolean
          privacy_text?: string
          terms_text?: string
          updated_at?: string
        }
        Update: {
          free_access?: boolean
          free_until?: string | null
          id?: boolean
          privacy_text?: string
          terms_text?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          created_at: string
          date_of_birth: string | null
          email: string
          first_name: string
          full_name: string
          id: string
          last_name: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          created_at?: string
          date_of_birth?: string | null
          email?: string
          first_name?: string
          full_name?: string
          id: string
          last_name?: string
          phone?: string
        }
        Update: {
          account_type?: string
          created_at?: string
          date_of_birth?: string | null
          email?: string
          first_name?: string
          full_name?: string
          id?: string
          last_name?: string
          phone?: string
        }
        Relationships: []
      }
      push_events: {
        Row: {
          created_at: string
          id: string
          kind: string
          sent_at: string | null
          status: string
          ticket_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          sent_at?: string | null
          status?: string
          ticket_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          sent_at?: string | null
          status?: string
          ticket_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_events_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          lang: string
          p256dh: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          lang?: string
          p256dh: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          lang?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: []
      }
      queue_state: {
        Row: {
          business_day: string
          business_id: string
          current_number: number
          last_number: number
          paused: boolean
          session_started_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_day?: string
          business_id: string
          current_number?: number
          last_number?: number
          paused?: boolean
          session_started_at?: string
          updated_at?: string
        }
        Update: {
          business_day?: string
          business_id?: string
          current_number?: number
          last_number?: number
          paused?: boolean
          session_started_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "queue_state_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          active: boolean
          business_id: string
          duration_minutes: number
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          business_id: string
          duration_minutes?: number
          id?: string
          name: string
        }
        Update: {
          active?: boolean
          business_id?: string
          duration_minutes?: number
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          active: boolean
          duration_days: number
          id: string
          name: string
          price_dzd: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          duration_days: number
          id?: string
          name: string
          price_dzd: number
        }
        Update: {
          active?: boolean
          duration_days?: number
          id?: string
          name?: string
          price_dzd?: number
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          business_id: string
          created_at: string
          expires_at: string | null
          id: string
          plan_id: string | null
          starts_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_id?: string | null
          starts_at?: string | null
          status: string
        }
        Update: {
          business_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_id?: string | null
          starts_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      tickets: {
        Row: {
          agency_id: string
          agency_name: string
          business_id: string | null
          city: string
          counter: string | null
          created_at: string
          id: string
          queue_order: number | null
          service_type: string
          source: string
          status: string
          ticket_number: number
          user_id: string | null
          wilaya: string
        }
        ComputedFields: never
        Insert: {
          agency_id: string
          agency_name: string
          business_id?: string | null
          city: string
          counter?: string | null
          created_at?: string
          id?: string
          queue_order?: number | null
          service_type: string
          source?: string
          status?: string
          ticket_number: number
          user_id?: string | null
          wilaya: string
        }
        Update: {
          agency_id?: string
          agency_name?: string
          business_id?: string | null
          city?: string
          counter?: string | null
          created_at?: string
          id?: string
          queue_order?: number | null
          service_type?: string
          source?: string
          status?: string
          ticket_number?: number
          user_id?: string | null
          wilaya?: string
        }
        Relationships: [
          {
            foreignKeyName: "tickets_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_business_status: {
        Args: { _business: string; _reason?: string; _status: string }
        Returns: undefined
      }
      business_has_access: { Args: { _id: string }; Returns: boolean }
      business_open: { Args: { _id: string }; Returns: boolean }
      business_open_at: { Args: { _at: string; _id: string }; Returns: boolean }
      business_stats: { Args: { _business: string }; Returns: Json }
      business_visible: { Args: { _id: string }; Returns: boolean }
      cleanup_account_data: { Args: { _user: string }; Returns: undefined }
      create_ticket: {
        Args: { _business: string; _source?: string }
        Returns: {
          agency_id: string
          agency_name: string
          business_id: string | null
          city: string
          counter: string | null
          created_at: string
          id: string
          queue_order: number | null
          service_type: string
          source: string
          status: string
          ticket_number: number
          user_id: string | null
          wilaya: string
        }
        SetofOptions: {
          from: "*"
          to: "tickets"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      enqueue_ticket_pushes: { Args: { _business: string }; Returns: undefined }
      is_platform_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
      owner_session_key: { Args: Record<PropertyKey, never>; Returns: string }
      owns_business: {
        Args: { _approved?: boolean; _id: string }
        Returns: boolean
      }
      queue_action: {
        Args: { _action: string; _business: string }
        Returns: undefined
      }
      queue_summary: { Args: { _business: string }; Returns: Json }
      reserve_business_registration: {
        Args: { _key: string; _limit: number; _seconds: number }
        Returns: boolean
      }
      reset_business_queues: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      sync_business_session: { Args: { _id: string }; Returns: undefined }
      ticket_position: { Args: { _ticket: string }; Returns: number }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
