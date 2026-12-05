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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          details: string
          id: number
          location_id: number
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: string
          id?: number
          location_id: number
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: string
          id?: number
          location_id?: number
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "lands"
            referencedColumns: ["id"]
          },
        ]
      }
      agencies: {
        Row: {
          created_at: string
          created_by: string | null
          id: number
          name: string
          slug: string
          subscription_tier: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: number
          name: string
          slug?: string
          subscription_tier?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: number
          name?: string
          slug?: string
          subscription_tier?: string
        }
        Relationships: []
      }
      agency_memberships: {
        Row: {
          agency_id: number
          created_at: string
          email: string
          id: number
          invited_by: string | null
          role: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          agency_id: number
          created_at?: string
          email: string
          id?: number
          invited_by?: string | null
          role?: string
          status?: string
          user_id?: string | null
        }
        Update: {
          agency_id?: number
          created_at?: string
          email?: string
          id?: number
          invited_by?: string | null
          role?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agency_memberships_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      authorized_viewers: {
        Row: {
          authorized_email: string
          granted_at: string
          granted_by: string | null
          id: number
          location_id: number
        }
        ComputedFields: never
        Insert: {
          authorized_email: string
          granted_at?: string
          granted_by?: string | null
          id?: number
          location_id: number
        }
        Update: {
          authorized_email?: string
          granted_at?: string
          granted_by?: string | null
          id?: number
          location_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "authorized_viewers_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "lands"
            referencedColumns: ["id"]
          },
        ]
      }
      beacons: {
        Row: {
          beacon_number: number
          created_at: string
          id: number
          latitude: number
          location_id: number
          longitude: number
          notes: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          beacon_number: number
          created_at?: string
          id?: number
          latitude: number
          location_id: number
          longitude: number
          notes?: string
          updated_at?: string
        }
        Update: {
          beacon_number?: number
          created_at?: string
          id?: number
          latitude?: number
          location_id?: number
          longitude?: number
          notes?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "beacons_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "lands"
            referencedColumns: ["id"]
          },
        ]
      }
      land_views: {
        Row: {
          id: number
          location_id: number
          referrer: string | null
          user_agent: string | null
          user_id: string | null
          viewed_at: string
          viewer_ip: string | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          location_id: number
          referrer?: string | null
          user_agent?: string | null
          user_id?: string | null
          viewed_at?: string
          viewer_ip?: string | null
        }
        Update: {
          id?: number
          location_id?: number
          referrer?: string | null
          user_agent?: string | null
          user_id?: string | null
          viewed_at?: string
          viewer_ip?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "land_views_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "lands"
            referencedColumns: ["id"]
          },
        ]
      }
      lands: {
        Row: {
          agency_id: number | null
          area_acres: number
          area_hectares: number
          area_sqm: number
          center_lat: number
          center_lon: number
          created_at: string
          description: string
          elevation_m: number
          file_number: string
          government_registration_id: string
          human_readable_address: string
          id: number
          is_private: boolean
          last_viewed_at: string | null
          owner_contact: string
          owner_email: string
          owner_id: string
          owner_name: string
          polygon: NonNullable<Json>
          primary_land_use: string
          terrain_difficulty: string
          title: string
          updated_at: string
          verification_status: string
          verified_at: string | null
          verified_by: string | null
          view_count: number
        }
        ComputedFields: never
        Insert: {
          agency_id?: number | null
          area_acres?: number
          area_hectares?: number
          area_sqm?: number
          center_lat?: number
          center_lon?: number
          created_at?: string
          description?: string
          elevation_m?: number
          file_number?: string
          government_registration_id?: string
          human_readable_address?: string
          id?: number
          is_private?: boolean
          last_viewed_at?: string | null
          owner_contact?: string
          owner_email?: string
          owner_id?: string
          owner_name?: string
          polygon: NonNullable<Json>
          primary_land_use?: string
          terrain_difficulty?: string
          title: string
          updated_at?: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          view_count?: number
        }
        Update: {
          agency_id?: number | null
          area_acres?: number
          area_hectares?: number
          area_sqm?: number
          center_lat?: number
          center_lon?: number
          created_at?: string
          description?: string
          elevation_m?: number
          file_number?: string
          government_registration_id?: string
          human_readable_address?: string
          id?: number
          is_private?: boolean
          last_viewed_at?: string | null
          owner_contact?: string
          owner_email?: string
          owner_id?: string
          owner_name?: string
          polygon?: NonNullable<Json>
          primary_land_use?: string
          terrain_difficulty?: string
          title?: string
          updated_at?: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "lands_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_documents: {
        Row: {
          created_at: string
          document_name: string
          document_type: string
          file_size: number
          id: number
          location_id: number
          storage_path: string
          updated_at: string
          uploaded_by: string | null
          uploaded_by_email: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_name: string
          document_type: string
          file_size?: number
          id?: number
          location_id: number
          storage_path: string
          updated_at?: string
          uploaded_by?: string | null
          uploaded_by_email?: string | null
        }
        Update: {
          created_at?: string
          document_name?: string
          document_type?: string
          file_size?: number
          id?: number
          location_id?: number
          storage_path?: string
          updated_at?: string
          uploaded_by?: string | null
          uploaded_by_email?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "legal_documents_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "lands"
            referencedColumns: ["id"]
          },
        ]
      }
      polygon_history: {
        Row: {
          area_sqm: number
          id: number
          location_id: number
          polygon: NonNullable<Json>
          saved_at: string
        }
        ComputedFields: never
        Insert: {
          area_sqm: number
          id?: number
          location_id: number
          polygon: NonNullable<Json>
          saved_at?: string
        }
        Update: {
          area_sqm?: number
          id?: number
          location_id?: number
          polygon?: NonNullable<Json>
          saved_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "polygon_history_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "lands"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          legacy_user_id: number | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id: string
          legacy_user_id?: number | null
          username?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          legacy_user_id?: number | null
          username?: string | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          completed_at: string | null
          created_at: string
          error_message: string
          id: number
          location_id: number
          owner_id: string
          status: string
          storage_path: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          error_message?: string
          id?: number
          location_id: number
          owner_id?: string
          status?: string
          storage_path?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          error_message?: string
          id?: number
          location_id?: number
          owner_id?: string
          status?: string
          storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "lands"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_links: {
        Row: {
          created_at: string
          created_by: string
          expires_at: string | null
          id: number
          is_active: boolean
          location_id: number
          token: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: number
          is_active?: boolean
          location_id: number
          token?: string
          view_count?: number
        }
        Update: {
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: number
          is_active?: boolean
          location_id?: number
          token?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "shared_links_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "lands"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      agency_role: { Args: { _agency: number }; Returns: string }
      can_admin_land: { Args: { _land: number }; Returns: boolean }
      can_edit_land: { Args: { _land: number }; Returns: boolean }
      can_manage_land_children: { Args: { _land: number }; Returns: boolean }
      can_share_land: { Args: { _land: number }; Returns: boolean }
      can_share_land_as: {
        Args: { _land: number; _user: string }
        Returns: boolean
      }
      can_view_land: { Args: { _land: number }; Returns: boolean }
      current_email: { Args: Record<PropertyKey, never>; Returns: string }
      is_authorized_viewer: { Args: { _land: number }; Returns: boolean }
      is_land_owner: { Args: { _land: number }; Returns: boolean }
      link_my_memberships: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      my_agencies: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: number
          member_count: number
          my_role: string
          name: string
          record_count: number
          slug: string
          subscription_tier: string
        }[]
      }
      record_land_view: {
        Args: { _land: number; _referrer?: string; _user_agent?: string }
        Returns: number
      }
      view_shared_land: { Args: { _token: string }; Returns: Json }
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
