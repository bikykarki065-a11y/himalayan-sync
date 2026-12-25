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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      adventure_gallery: {
        Row: {
          adventure_id: string | null
          caption: string | null
          created_at: string
          id: string
          image_url: string | null
          is_featured: boolean
          media_type: string
          sort_order: number
          updated_at: string
          video_url: string | null
        }
        Insert: {
          adventure_id?: string | null
          caption?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_featured?: boolean
          media_type?: string
          sort_order?: number
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          adventure_id?: string | null
          caption?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_featured?: boolean
          media_type?: string
          sort_order?: number
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "adventure_gallery_adventure_id_fkey"
            columns: ["adventure_id"]
            isOneToOne: false
            referencedRelation: "adventures"
            referencedColumns: ["id"]
          },
        ]
      }
      adventures: {
        Row: {
          best_season: string | null
          category: string | null
          created_at: string
          description: string | null
          destination_id: string | null
          difficulty: string | null
          duration_days: number | null
          highlights: string[] | null
          id: string
          is_archived: boolean
          is_featured: boolean
          main_image: string | null
          max_altitude: string | null
          price_npr: number | null
          price_usd: number | null
          rating: number | null
          region: string | null
          region_tag: string | null
          season_tags: string[] | null
          slug: string
          sort_order: number
          title: string
          updated_at: string
          gallery: Json | null
          itinerary: Json | null
          day_summaries: Json | null
          overview_text: string | null
        }
        Insert: {
          best_season?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          destination_id?: string | null
          difficulty?: string | null
          duration_days?: number | null
          highlights?: string[] | null
          id?: string
          is_archived?: boolean
          is_featured?: boolean
          main_image?: string | null
          max_altitude?: string | null
          price_npr?: number | null
          price_usd?: number | null
          rating?: number | null
          region?: string | null
          region_tag?: string | null
          season_tags?: string[] | null
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
          gallery?: Json | null
          itinerary?: Json | null
          day_summaries?: Json | null
          overview_text?: string | null
        }
        Update: {
          best_season?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          destination_id?: string | null
          difficulty?: string | null
          duration_days?: number | null
          highlights?: string[] | null
          id?: string
          is_archived?: boolean
          is_featured?: boolean
          main_image?: string | null
          max_altitude?: string | null
          price_npr?: number | null
          price_usd?: number | null
          rating?: number | null
          region?: string | null
          region_tag?: string | null
          season_tags?: string[] | null
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
          gallery?: Json | null
          itinerary?: Json | null
          day_summaries?: Json | null
          overview_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "adventures_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author: string | null
          content: string | null
          cover_image: string | null
          created_at: string
          excerpt: string | null
          id: string
          is_published: boolean
          published_at: string | null
          slug: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          author?: string | null
          content?: string | null
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug: string
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          author?: string | null
          content?: string | null
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      blogs: {
        Row: {
          id: string
          title: string
          slug: string
          category: string
          excerpt: string
          content: string
          cover_image: string | null
          read_time: string | null
          author: string | null
          is_published: boolean
          published_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          category: string
          excerpt: string
          content: string
          cover_image?: string | null
          read_time?: string | null
          author?: string | null
          is_published?: boolean
          published_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          category?: string
          excerpt?: string
          content?: string
          cover_image?: string | null
          read_time?: string | null
          author?: string | null
          is_published?: boolean
          published_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          customer_email: string
          customer_name: string
          customer_phone: string | null
          id: string
          payment_method: string | null
          payment_status: string
          receipt_uploaded_at: string | null
          receipt_url: string | null
          reference: string | null
          rejection_reason: string | null
          special_requests: string | null
          status: string
          travel_date: string | null
          travelers: string | null
          trek_name: string
          trek_price_npr: number | null
          trek_price_usd: number | null
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          customer_email: string
          customer_name: string
          customer_phone?: string | null
          id?: string
          payment_method?: string | null
          payment_status?: string
          receipt_uploaded_at?: string | null
          receipt_url?: string | null
          reference?: string | null
          rejection_reason?: string | null
          special_requests?: string | null
          status?: string
          travel_date?: string | null
          travelers?: string | null
          trek_name: string
          trek_price_npr?: number | null
          trek_price_usd?: number | null
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          customer_email?: string
          customer_name?: string
          customer_phone?: string | null
          id?: string
          payment_method?: string | null
          payment_status?: string
          receipt_uploaded_at?: string | null
          receipt_url?: string | null
          reference?: string | null
          rejection_reason?: string | null
          special_requests?: string | null
          status?: string
          travel_date?: string | null
          travelers?: string | null
          trek_name?: string
          trek_price_npr?: number | null
          trek_price_usd?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      destinations: {
        Row: {
          country: string
          created_at: string
          description: string | null
          hero_image: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          region_tag: string | null
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          country: string
          created_at?: string
          description?: string | null
          hero_image?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          region_tag?: string | null
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          country?: string
          created_at?: string
          description?: string | null
          hero_image?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          region_tag?: string | null
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      footer_links: {
        Row: {
          created_at: string
          group_name: string
          id: string
          is_visible: boolean
          label: string
          sort_order: number
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          group_name?: string
          id?: string
          is_visible?: boolean
          label: string
          sort_order?: number
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          group_name?: string
          id?: string
          is_visible?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      partners: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          is_visible: boolean
          logo_url: string | null
          name: string
          sort_order: number
          updated_at: string
          website_url: string | null
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_visible?: boolean
          logo_url?: string | null
          name: string
          sort_order?: number
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_visible?: boolean
          logo_url?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_npr: number | null
          amount_usd: number | null
          booking_id: string | null
          created_at: string
          id: string
          method: string | null
          status: string
          transaction_ref: string | null
          updated_at: string
        }
        Insert: {
          amount_npr?: number | null
          amount_usd?: number | null
          booking_id?: string | null
          created_at?: string
          id?: string
          method?: string | null
          status?: string
          transaction_ref?: string | null
          updated_at?: string
        }
        Update: {
          amount_npr?: number | null
          amount_usd?: number | null
          booking_id?: string | null
          created_at?: string
          id?: string
          method?: string | null
          status?: string
          transaction_ref?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      representatives: {
        Row: {
          created_at: string
          email: string | null
          id: string
          is_active: boolean
          name: string
          phone: string | null
          photo_url: string | null
          profile_photo_url: string | null
          region: string | null
          region_country: string | null
          role: string | null
          sort_order: number
          updated_at: string
          whatsapp: string | null
          whatsapp_number: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          name: string
          phone?: string | null
          photo_url?: string | null
          profile_photo_url?: string | null
          region?: string | null
          region_country?: string | null
          role?: string | null
          sort_order?: number
          updated_at?: string
          whatsapp?: string | null
          whatsapp_number?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          name?: string
          phone?: string | null
          photo_url?: string | null
          profile_photo_url?: string | null
          region?: string | null
          region_country?: string | null
          role?: string | null
          sort_order?: number
          updated_at?: string
          whatsapp?: string | null
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      resources: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          file_type: string | null
          file_url: string
          id: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          file_type?: string | null
          file_url: string
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          file_type?: string | null
          file_url?: string
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_config: {
        Row: {
          config_group: string
          config_key: string
          config_value: string
          created_at: string
          id: string
          label: string | null
          updated_at: string
        }
        Insert: {
          config_group?: string
          config_key: string
          config_value?: string
          created_at?: string
          id?: string
          label?: string | null
          updated_at?: string
        }
        Update: {
          config_group?: string
          config_key?: string
          config_value?: string
          created_at?: string
          id?: string
          label?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      social_links: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          is_visible: boolean
          platform: string
          sort_order: number
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          is_visible?: boolean
          platform: string
          sort_order?: number
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          is_visible?: boolean
          platform?: string
          sort_order?: number
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      staff_profiles: {
        Row: {
          bio: string | null
          created_at: string
          experience: string | null
          full_name: string
          id: string
          is_visible: boolean
          phone: string | null
          photo_url: string | null
          post: string | null
          profile_image_url: string | null
          role: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          experience?: string | null
          full_name: string
          id?: string
          is_visible?: boolean
          phone?: string | null
          photo_url?: string | null
          post?: string | null
          profile_image_url?: string | null
          role?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          experience?: string | null
          full_name?: string
          id?: string
          is_visible?: boolean
          phone?: string | null
          photo_url?: string | null
          post?: string | null
          profile_image_url?: string | null
          role?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      sustainability_content: {
        Row: {
          body_html: string | null
          certification_images: Json
          hero_image_url: string | null
          hero_subtitle: string | null
          hero_title: string | null
          id: string
          singleton: boolean
          updated_at: string
        }
        Insert: {
          body_html?: string | null
          certification_images?: Json
          hero_image_url?: string | null
          hero_subtitle?: string | null
          hero_title?: string | null
          id?: string
          singleton?: boolean
          updated_at?: string
        }
        Update: {
          body_html?: string | null
          certification_images?: Json
          hero_image_url?: string | null
          hero_subtitle?: string | null
          hero_title?: string | null
          id?: string
          singleton?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          avatar_url: string | null
          content: string | null
          created_at: string
          email: string | null
          id: string
          image_url: string | null
          is_published: boolean
          is_verified: boolean
          location: string | null
          message: string | null
          name: string
          rating: number
          sort_order: number
          trek_id: string | null
          trek_name: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          content?: string | null
          created_at?: string
          email?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          is_verified?: boolean
          location?: string | null
          message?: string | null
          name: string
          rating?: number
          sort_order?: number
          trek_id?: string | null
          trek_name?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          content?: string | null
          created_at?: string
          email?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          is_verified?: boolean
          location?: string | null
          message?: string | null
          name?: string
          rating?: number
          sort_order?: number
          trek_id?: string | null
          trek_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      treks: {
        Row: {
          id: string
          slug: string
          title: string
          overview_text: string | null
          gallery: Json | null
          itinerary: Json | null
          day_summaries: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          overview_text?: string | null
          gallery?: Json | null
          itinerary?: Json | null
          day_summaries?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          overview_text?: string | null
          gallery?: Json | null
          itinerary?: Json | null
          day_summaries?: Json | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      trust_badges: {
        Row: {
          created_at: string
          id: string
          image_url: string
          is_visible: boolean
          link_url: string | null
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          is_visible?: boolean
          link_url?: string | null
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          is_visible?: boolean
          link_url?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      video_reviews: {
        Row: {
          id: string
          title: string
          client_name: string | null
          destination: string | null
          video_url: string
          youtube_id: string | null
          thumbnail_url: string | null
          description: string | null
          rating: number | null
          is_fullscreen: boolean
          allow_fullscreen: boolean
          is_visible: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          client_name?: string | null
          destination?: string | null
          video_url: string
          youtube_id?: string | null
          thumbnail_url?: string | null
          description?: string | null
          rating?: number | null
          is_fullscreen?: boolean
          allow_fullscreen?: boolean
          is_visible?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          client_name?: string | null
          destination?: string | null
          video_url?: string
          youtube_id?: string | null
          thumbnail_url?: string | null
          description?: string | null
          rating?: number | null
          is_fullscreen?: boolean
          allow_fullscreen?: boolean
          is_visible?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
