export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      countdown_schedule_share_limits: {
        Row: {
          actor_id: string
          attempts: number
          window_start: string
        }
        Insert: {
          actor_id: string
          attempts: number
          window_start: string
        }
        Update: {
          actor_id?: string
          attempts?: number
          window_start?: string
        }
        Relationships: []
      }
      countdown_schedule_shares: {
        Row: {
          created_at: string
          recipient_id: string
          schedule_id: string
        }
        Insert: {
          created_at?: string
          recipient_id: string
          schedule_id: string
        }
        Update: {
          created_at?: string
          recipient_id?: string
          schedule_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "countdown_schedule_shares_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "countdown_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      countdown_schedules: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_id: string
          payload: NonNullable<Json>
          revision: number
          schema_version: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_id: string
          payload: NonNullable<Json>
          revision?: number
          schema_version?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          payload?: NonNullable<Json>
          revision?: number
          schema_version?: number
          updated_at?: string
        }
        Relationships: []
      }
      competitions: {
        Row: {
          created_at: string
          data: string
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          data: string
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          data?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      filtersubscriptions: {
        Row: {
          data: string
          id: string
        }
        Insert: {
          data: string
          id: string
        }
        Update: {
          data?: string
          id?: string
        }
        Relationships: []
      }
      keyvalue: {
        Row: {
          created_at: string
          id: number
          key: string
          user_id: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: number
          key?: string
          user_id?: string
          value?: string
        }
        Update: {
          created_at?: string
          id?: number
          key?: string
          user_id?: string
          value?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          channels_attempted: string[]
          content: string | null
          created_at: string
          id: string
          is_read: boolean
          link_to: string | null
          notification_type: string
          title: string
          user_id: string
        }
        Insert: {
          channels_attempted?: string[]
          content?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link_to?: string | null
          notification_type: string
          title: string
          user_id: string
        }
        Update: {
          channels_attempted?: string[]
          content?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link_to?: string | null
          notification_type?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          created_at: string
          id: string
          subscription: Json
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          subscription: Json
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          subscription?: Json
          user_id?: string | null
        }
        Relationships: []
      }
      service_queue: {
        Row: {
          created_at: string
          data: string
          id: number
          n_retries_remaining: number
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          data?: string
          id?: number
          n_retries_remaining: number
          type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data?: string
          id?: number
          n_retries_remaining?: number
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      training: {
        Row: {
          category: string | null
          comments: string
          created_at: string
          data: string
          dataVersion: number
          id: number
          type: string
          user_id: string
        }
        Insert: {
          category?: string | null
          comments: string
          created_at?: string
          data: string
          dataVersion: number
          id?: number
          type: string
          user_id?: string
        }
        Update: {
          category?: string | null
          comments?: string
          created_at?: string
          data?: string
          dataVersion?: number
          id?: number
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      user_notification_preferences: {
        Row: {
          created_at: string
          email_enabled: boolean
          id: string
          notification_type: string
          push_enabled: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email_enabled?: boolean
          id?: string
          notification_type: string
          push_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_enabled?: boolean
          id?: string
          notification_type?: string
          push_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      countdown_schedule_access: {
        Args: { actor: string; addresses?: string[]; target: string }
        Returns: Json
      }
      countdown_schedule_create: {
        Args: { new_name: string; new_payload: Json }
        Returns: { id: string; revision: number }[]
      }
      countdown_schedule_list: {
        Args: Record<PropertyKey, never>
        Returns: {
          first_start: string
          id: string
          last_start: string
          name: string
          owned: boolean
          revision: number
          start_count: number
          updated_at: string
        }[]
      }
      countdown_schedule_mutate: {
        Args: {
          expected_recipients?: string[]
          expected_revision?: number
          new_name?: string
          new_payload?: Json
          operation: string
          recipient?: string
          target?: string
        }
        Returns: number
      }
      countdown_schedule_valid: { Args: { payload: Json }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
