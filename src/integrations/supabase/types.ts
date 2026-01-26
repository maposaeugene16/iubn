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
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      business_clubs: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          industry: string | null
          is_active: boolean | null
          max_members: number | null
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          industry?: string | null
          is_active?: boolean | null
          max_members?: number | null
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          industry?: string | null
          is_active?: boolean | null
          max_members?: number | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      club_memberships: {
        Row: {
          club_id: string
          created_at: string
          id: string
          joined_at: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          club_id: string
          created_at?: string
          id?: string
          joined_at?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          club_id?: string
          created_at?: string
          id?: string
          joined_at?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_memberships_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "business_clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      club_message_comments: {
        Row: {
          club_id: string
          comment: string
          created_at: string
          id: string
          message_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          club_id: string
          comment: string
          created_at?: string
          id?: string
          message_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          club_id?: string
          comment?: string
          created_at?: string
          id?: string
          message_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      club_messages: {
        Row: {
          club_id: string
          created_at: string
          id: string
          message: string
          updated_at: string
          user_id: string
        }
        Insert: {
          club_id: string
          created_at?: string
          id?: string
          message: string
          updated_at?: string
          user_id: string
        }
        Update: {
          club_id?: string
          created_at?: string
          id?: string
          message?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_messages_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "business_clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          available_shares: number | null
          created_at: string
          description: string | null
          financial_documents: Json | null
          id: string
          industry: string | null
          is_active: boolean | null
          name: string
          owner_id: string
          pitch_deck_url: string | null
          share_price: number | null
          total_shares: number | null
          updated_at: string
          valuation: number | null
        }
        Insert: {
          available_shares?: number | null
          created_at?: string
          description?: string | null
          financial_documents?: Json | null
          id?: string
          industry?: string | null
          is_active?: boolean | null
          name: string
          owner_id: string
          pitch_deck_url?: string | null
          share_price?: number | null
          total_shares?: number | null
          updated_at?: string
          valuation?: number | null
        }
        Update: {
          available_shares?: number | null
          created_at?: string
          description?: string | null
          financial_documents?: Json | null
          id?: string
          industry?: string | null
          is_active?: boolean | null
          name?: string
          owner_id?: string
          pitch_deck_url?: string | null
          share_price?: number | null
          total_shares?: number | null
          updated_at?: string
          valuation?: number | null
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          business_tier: string
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          message: string
          status: string | null
          updated_at: string
        }
        Insert: {
          business_tier: string
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          message: string
          status?: string | null
          updated_at?: string
        }
        Update: {
          business_tier?: string
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          message?: string
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      course_enrollments: {
        Row: {
          completed_at: string | null
          course_id: string
          created_at: string
          enrolled_at: string
          id: string
          progress: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          course_id: string
          created_at?: string
          enrolled_at?: string
          id?: string
          progress?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          created_at?: string
          enrolled_at?: string
          id?: string
          progress?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          created_at: string
          description: string | null
          duration: string | null
          id: string
          lessons: number | null
          level: string | null
          tier: string
          title: string
          topics: string[] | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          lessons?: number | null
          level?: string | null
          tier: string
          title: string
          topics?: string[] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          lessons?: number | null
          level?: string | null
          tier?: string
          title?: string
          topics?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      equity_transactions: {
        Row: {
          buyer_id: string
          company_id: string
          created_at: string
          id: string
          price_per_share: number | null
          seller_id: string
          shares_count: number
          status: string | null
          total_amount: number | null
          transaction_type: string | null
          updated_at: string
        }
        Insert: {
          buyer_id: string
          company_id: string
          created_at?: string
          id?: string
          price_per_share?: number | null
          seller_id: string
          shares_count: number
          status?: string | null
          total_amount?: number | null
          transaction_type?: string | null
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          company_id?: string
          created_at?: string
          id?: string
          price_per_share?: number | null
          seller_id?: string
          shares_count?: number
          status?: string | null
          total_amount?: number | null
          transaction_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "equity_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          content: string | null
          course_id: string
          created_at: string
          description: string | null
          duration_minutes: number | null
          id: string
          is_published: boolean | null
          order_index: number
          title: string
          updated_at: string
          video_file_name: string | null
          video_file_size: number | null
          video_file_url: string | null
          video_url: string | null
        }
        Insert: {
          content?: string | null
          course_id: string
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_published?: boolean | null
          order_index: number
          title: string
          updated_at?: string
          video_file_name?: string | null
          video_file_size?: number | null
          video_file_url?: string | null
          video_url?: string | null
        }
        Update: {
          content?: string | null
          course_id?: string
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_published?: boolean | null
          order_index?: number
          title?: string
          updated_at?: string
          video_file_name?: string | null
          video_file_size?: number | null
          video_file_url?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_orders: {
        Row: {
          buyer_id: string
          created_at: string
          id: string
          payment_status: string | null
          product_id: string
          quantity: number
          seller_id: string
          shipping_address: string | null
          status: string | null
          total_amount: number | null
          updated_at: string
        }
        Insert: {
          buyer_id: string
          created_at?: string
          id?: string
          payment_status?: string | null
          product_id: string
          quantity: number
          seller_id: string
          shipping_address?: string | null
          status?: string | null
          total_amount?: number | null
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          created_at?: string
          id?: string
          payment_status?: string | null
          product_id?: string
          quantity?: number
          seller_id?: string
          shipping_address?: string | null
          status?: string | null
          total_amount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "marketplace_products"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_products: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          id: string
          images: string[] | null
          is_active: boolean | null
          name: string
          price: number
          seller_id: string
          shipping_info: Json | null
          stock_quantity: number | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          name: string
          price: number
          seller_id: string
          shipping_info?: Json | null
          stock_quantity?: number | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          name?: string
          price?: number
          seller_id?: string
          shipping_info?: Json | null
          stock_quantity?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      mentors: {
        Row: {
          availability: string | null
          bio: string | null
          created_at: string
          experience_years: number | null
          expertise: string[] | null
          hourly_rate: number | null
          id: string
          industry: string | null
          is_verified: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          availability?: string | null
          bio?: string | null
          created_at?: string
          experience_years?: number | null
          expertise?: string[] | null
          hourly_rate?: number | null
          id?: string
          industry?: string | null
          is_verified?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          availability?: string | null
          bio?: string | null
          created_at?: string
          experience_years?: number | null
          expertise?: string[] | null
          hourly_rate?: number | null
          id?: string
          industry?: string | null
          is_verified?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      mentorship_requests: {
        Row: {
          created_at: string
          id: string
          mentee_id: string
          mentor_id: string
          message: string | null
          status: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          mentee_id: string
          mentor_id: string
          message?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          mentee_id?: string
          mentor_id?: string
          message?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentorship_requests_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentors"
            referencedColumns: ["id"]
          },
        ]
      }
      page_visitors: {
        Row: {
          id: string
          referrer: string | null
          session_id: string | null
          user_agent: string | null
          visited_at: string
          visitor_ip: string | null
        }
        Insert: {
          id?: string
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
          visited_at?: string
          visitor_ip?: string | null
        }
        Update: {
          id?: string
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
          visited_at?: string
          visitor_ip?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age: number | null
          business_tier: string | null
          company_document_name: string | null
          company_document_url: string | null
          company_verification_notes: string | null
          company_verification_status: string | null
          created_at: string
          first_name: string | null
          gender: string | null
          id: string
          last_name: string | null
          university: string | null
          university_other: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          age?: number | null
          business_tier?: string | null
          company_document_name?: string | null
          company_document_url?: string | null
          company_verification_notes?: string | null
          company_verification_status?: string | null
          created_at?: string
          first_name?: string | null
          gender?: string | null
          id?: string
          last_name?: string | null
          university?: string | null
          university_other?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          age?: number | null
          business_tier?: string | null
          company_document_name?: string | null
          company_document_url?: string | null
          company_verification_notes?: string | null
          company_verification_status?: string | null
          created_at?: string
          first_name?: string | null
          gender?: string | null
          id?: string
          last_name?: string | null
          university?: string | null
          university_other?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      recorded_webinars: {
        Row: {
          conference_id: string | null
          created_at: string
          description: string | null
          id: string
          is_published: boolean | null
          recorded_at: string
          recording_duration_minutes: number | null
          recording_file_name: string | null
          recording_url: string
          title: string
          updated_at: string
        }
        Insert: {
          conference_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean | null
          recorded_at?: string
          recording_duration_minutes?: number | null
          recording_file_name?: string | null
          recording_url: string
          title: string
          updated_at?: string
        }
        Update: {
          conference_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean | null
          recorded_at?: string
          recording_duration_minutes?: number | null
          recording_file_name?: string | null
          recording_url?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recorded_webinars_conference_id_fkey"
            columns: ["conference_id"]
            isOneToOne: false
            referencedRelation: "video_conferences"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          business_value: string
          created_at: string
          created_by: string | null
          description: string | null
          features: string[] | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          route: string
          updated_at: string
        }
        Insert: {
          business_value?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          route: string
          updated_at?: string
        }
        Update: {
          business_value?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          route?: string
          updated_at?: string
        }
        Relationships: []
      }
      sourcing_orders: {
        Row: {
          created_at: string
          customer_id: string
          delivery_address: string | null
          id: string
          order_date: string | null
          product_id: string
          quantity: number
          status: string | null
          total_price: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          customer_id: string
          delivery_address?: string | null
          id?: string
          order_date?: string | null
          product_id: string
          quantity: number
          status?: string | null
          total_price?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          delivery_address?: string | null
          id?: string
          order_date?: string | null
          product_id?: string
          quantity?: number
          status?: string | null
          total_price?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sourcing_orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "sourcing_products"
            referencedColumns: ["id"]
          },
        ]
      }
      sourcing_products: {
        Row: {
          category: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          images: string[] | null
          is_available: boolean | null
          minimum_order: number | null
          name: string
          origin_country: string | null
          price_range: string | null
          supplier_info: Json | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          images?: string[] | null
          is_available?: boolean | null
          minimum_order?: number | null
          name: string
          origin_country?: string | null
          price_range?: string | null
          supplier_info?: Json | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          images?: string[] | null
          is_available?: boolean | null
          minimum_order?: number | null
          name?: string
          origin_country?: string | null
          price_range?: string | null
          supplier_info?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          created_at: string
          id: string
          section: string
          setting_key: string
          setting_type: string
          setting_value: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          section: string
          setting_key: string
          setting_type: string
          setting_value: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          section?: string
          setting_key?: string
          setting_type?: string
          setting_value?: Json
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      video_conferences: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          duration_minutes: number | null
          id: string
          is_active: boolean | null
          max_participants: number | null
          meeting_id: string | null
          meeting_url: string
          passcode: string | null
          scheduled_at: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_active?: boolean | null
          max_participants?: number | null
          meeting_id?: string | null
          meeting_url: string
          passcode?: string | null
          scheduled_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_active?: boolean | null
          max_participants?: number | null
          meeting_id?: string | null
          meeting_url?: string
          passcode?: string | null
          scheduled_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "super_admin" | "admin" | "instructor" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["super_admin", "admin", "instructor", "user"],
    },
  },
} as const
