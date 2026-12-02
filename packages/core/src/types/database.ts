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
      account_activity_events: {
        Row: {
          action: string
          actor_id: string | null
          category: string
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          meta: NonNullable<Json>
          summary: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          category: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          meta?: NonNullable<Json>
          summary: string
          user_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          category?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          meta?: NonNullable<Json>
          summary?: string
          user_id?: string
        }
        Relationships: []
      }
      account_type_change_requests: {
        Row: {
          admin_note: string | null
          current_account_type: string
          id: string
          profile_id: string
          reason: string
          requested_account_type: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          current_account_type: string
          id?: string
          profile_id: string
          reason: string
          requested_account_type: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
        }
        Update: {
          admin_note?: string | null
          current_account_type?: string
          id?: string
          profile_id?: string
          reason?: string
          requested_account_type?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_type_change_requests_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_type_change_requests_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_type_change_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_type_change_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      account_type_migration_state: {
        Row: {
          legacy_cutoff: string
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          legacy_cutoff: string
          singleton?: boolean
        }
        Update: {
          legacy_cutoff?: string
          singleton?: boolean
        }
        Relationships: []
      }
      admin_logs: {
        Row: {
          action: string | null
          admin_id: string | null
          admin_name: string | null
          created_at: string | null
          details: string | null
          id: string
          target_id: string | null
          target_type: string | null
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          admin_id?: string | null
          admin_name?: string | null
          created_at?: string | null
          details?: string | null
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string | null
          admin_id?: string | null
          admin_name?: string | null
          created_at?: string | null
          details?: string | null
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      anonymous_shortlists: {
        Row: {
          accessed_at: string
          created_at: string
          expires_at: string
          id: string
          listings: NonNullable<Json>
          token: string
        }
        ComputedFields: never
        Insert: {
          accessed_at?: string
          created_at?: string
          expires_at?: string
          id?: string
          listings?: NonNullable<Json>
          token: string
        }
        Update: {
          accessed_at?: string
          created_at?: string
          expires_at?: string
          id?: string
          listings?: NonNullable<Json>
          token?: string
        }
        Relationships: []
      }
      area_centroids: {
        Row: {
          area: string
          county: string
          lat: number
          lng: number
        }
        ComputedFields: never
        Insert: {
          area: string
          county: string
          lat: number
          lng: number
        }
        Update: {
          area?: string
          county?: string
          lat?: number
          lng?: number
        }
        Relationships: []
      }
      area_geocodes: {
        Row: {
          area: string
          county: string
          created_at: string
          lat: number
          lng: number
        }
        ComputedFields: never
        Insert: {
          area: string
          county?: string
          created_at?: string
          lat: number
          lng: number
        }
        Update: {
          area?: string
          county?: string
          created_at?: string
          lat?: number
          lng?: number
        }
        Relationships: []
      }
      area_vibe_tags: {
        Row: {
          area: string
          county: string
          created_at: string | null
          created_by: string | null
          id: string
          tag: string
          upvotes: number | null
        }
        ComputedFields: never
        Insert: {
          area: string
          county: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          tag: string
          upvotes?: number | null
        }
        Update: {
          area?: string
          county?: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          tag?: string
          upvotes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "area_vibe_tags_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "area_vibe_tags_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_exceptions: {
        Row: {
          closed: boolean
          created_at: string
          exception_date: string
          id: string
          lister_id: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          closed?: boolean
          created_at?: string
          exception_date: string
          id?: string
          lister_id: string
          note?: string | null
        }
        Update: {
          closed?: boolean
          created_at?: string
          exception_date?: string
          id?: string
          lister_id?: string
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "availability_exceptions_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "availability_exceptions_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blocked_devices: {
        Row: {
          blocked_at: string
          blocked_by: string | null
          device_id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          blocked_at?: string
          blocked_by?: string | null
          device_id: string
          reason?: string | null
        }
        Update: {
          blocked_at?: string
          blocked_by?: string | null
          device_id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blocked_devices_blocked_by_fkey"
            columns: ["blocked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocked_devices_blocked_by_fkey"
            columns: ["blocked_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bnb_bookings: {
        Row: {
          amount_paid: number
          bnb_property_id: string
          check_in: string
          check_out: string
          cleaning_status: string
          created_at: string
          guest_email: string | null
          guest_name: string
          guest_phone: string | null
          id: string
          notes: string | null
          payment_status: string
          source: string
          status: string
          total_amount: number
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number
          bnb_property_id: string
          check_in: string
          check_out: string
          cleaning_status?: string
          created_at?: string
          guest_email?: string | null
          guest_name: string
          guest_phone?: string | null
          id?: string
          notes?: string | null
          payment_status?: string
          source?: string
          status?: string
          total_amount?: number
        }
        Update: {
          amount_paid?: number
          bnb_property_id?: string
          check_in?: string
          check_out?: string
          cleaning_status?: string
          created_at?: string
          guest_email?: string | null
          guest_name?: string
          guest_phone?: string | null
          id?: string
          notes?: string | null
          payment_status?: string
          source?: string
          status?: string
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "bnb_bookings_bnb_property_id_fkey"
            columns: ["bnb_property_id"]
            isOneToOne: false
            referencedRelation: "bnb_properties"
            referencedColumns: ["id"]
          },
        ]
      }
      bnb_properties: {
        Row: {
          amenities: Json | null
          cancellation_policy: string | null
          cleaning_fee: number
          created_at: string
          description: string | null
          id: string
          instant_book: boolean
          is_publicly_bookable: boolean
          listing_id: string | null
          max_guests: number | null
          min_stay_nights: number
          nightly_rate: number
          notes: string | null
          photos: Json | null
          plan_expires_at: string | null
          plan_status: string | null
          plan_tier: string | null
          pre_expiry_bookable: boolean | null
          property_label: string
          seller_id: string
          slug: string | null
          weekend_rate: number | null
        }
        ComputedFields: never
        Insert: {
          amenities?: Json | null
          cancellation_policy?: string | null
          cleaning_fee?: number
          created_at?: string
          description?: string | null
          id?: string
          instant_book?: boolean
          is_publicly_bookable?: boolean
          listing_id?: string | null
          max_guests?: number | null
          min_stay_nights?: number
          nightly_rate?: number
          notes?: string | null
          photos?: Json | null
          plan_expires_at?: string | null
          plan_status?: string | null
          plan_tier?: string | null
          pre_expiry_bookable?: boolean | null
          property_label: string
          seller_id: string
          slug?: string | null
          weekend_rate?: number | null
        }
        Update: {
          amenities?: Json | null
          cancellation_policy?: string | null
          cleaning_fee?: number
          created_at?: string
          description?: string | null
          id?: string
          instant_book?: boolean
          is_publicly_bookable?: boolean
          listing_id?: string | null
          max_guests?: number | null
          min_stay_nights?: number
          nightly_rate?: number
          notes?: string | null
          photos?: Json | null
          plan_expires_at?: string | null
          plan_status?: string | null
          plan_tier?: string | null
          pre_expiry_bookable?: boolean | null
          property_label?: string
          seller_id?: string
          slug?: string | null
          weekend_rate?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bnb_properties_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bnb_properties_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bnb_properties_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      buyer_contacts: {
        Row: {
          buyer_token: string
          created_at: string | null
          email: string | null
          full_name: string | null
          notify_email: boolean | null
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          buyer_token: string
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          notify_email?: boolean | null
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          buyer_token?: string
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          notify_email?: boolean | null
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      buyer_leads: {
        Row: {
          buyer_key: string
          buyer_name: string | null
          buyer_phone: string | null
          created_at: string
          id: string
          listing_id: string
          note: string | null
          seller_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_key: string
          buyer_name?: string | null
          buyer_phone?: string | null
          created_at?: string
          id?: string
          listing_id: string
          note?: string | null
          seller_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          buyer_key?: string
          buyer_name?: string | null
          buyer_phone?: string | null
          created_at?: string
          id?: string
          listing_id?: string
          note?: string | null
          seller_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          body: string
          created_at: string | null
          email_notified_at: string | null
          id: string
          read_at: string | null
          reminder_sent_at: string | null
          sender: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string | null
          email_notified_at?: string | null
          id?: string
          read_at?: string | null
          reminder_sent_at?: string | null
          sender: string
          session_id: string
        }
        Update: {
          body?: string
          created_at?: string | null
          email_notified_at?: string | null
          id?: string
          read_at?: string | null
          reminder_sent_at?: string | null
          sender?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_sessions: {
        Row: {
          bot_active: boolean | null
          bot_stage: string | null
          created_at: string | null
          id: string
          is_resolved: boolean | null
          last_msg_at: string | null
          page: string | null
          seller_id: string | null
          session_key: string
          session_type: string | null
          status: string | null
          topic: string | null
          unread_admin: number | null
          visitor_email: string | null
          visitor_name: string | null
        }
        ComputedFields: never
        Insert: {
          bot_active?: boolean | null
          bot_stage?: string | null
          created_at?: string | null
          id?: string
          is_resolved?: boolean | null
          last_msg_at?: string | null
          page?: string | null
          seller_id?: string | null
          session_key: string
          session_type?: string | null
          status?: string | null
          topic?: string | null
          unread_admin?: number | null
          visitor_email?: string | null
          visitor_name?: string | null
        }
        Update: {
          bot_active?: boolean | null
          bot_stage?: string | null
          created_at?: string | null
          id?: string
          is_resolved?: boolean | null
          last_msg_at?: string | null
          page?: string | null
          seller_id?: string | null
          session_key?: string
          session_type?: string | null
          status?: string | null
          topic?: string | null
          unread_admin?: number | null
          visitor_email?: string | null
          visitor_name?: string | null
        }
        Relationships: []
      }
      company_profiles: {
        Row: {
          company_name: string
          company_type: string
          created_at: string
          description: string | null
          duplicate_match_profile_id: string | null
          duplicate_review_required: boolean
          logo_url: string | null
          profile_id: string
          registration_number: string | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          company_name: string
          company_type: string
          created_at?: string
          description?: string | null
          duplicate_match_profile_id?: string | null
          duplicate_review_required?: boolean
          logo_url?: string | null
          profile_id: string
          registration_number?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          company_name?: string
          company_type?: string
          created_at?: string
          description?: string | null
          duplicate_match_profile_id?: string | null
          duplicate_review_required?: boolean
          logo_url?: string | null
          profile_id?: string
          registration_number?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_profiles_duplicate_match_profile_id_fkey"
            columns: ["duplicate_match_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_profiles_duplicate_match_profile_id_fkey"
            columns: ["duplicate_match_profile_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_profiles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_profiles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string | null
          email: string | null
          id: string
          message: string | null
          name: string | null
          phone: string | null
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          id?: string
          message?: string | null
          name?: string | null
          phone?: string | null
          subject?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string
          message?: string | null
          name?: string | null
          phone?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      contact_reveals: {
        Row: {
          channel: string
          created_at: string
          device_id: string
          id: string
          listing_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          device_id: string
          id?: string
          listing_id?: string | null
        }
        Update: {
          channel?: string
          created_at?: string
          device_id?: string
          id?: string
          listing_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_reveals_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      email_log: {
        Row: {
          created_at: string
          created_by: string | null
          error: string | null
          id: number
          payload: NonNullable<Json>
          recipient: string | null
          resent_of: number | null
          status: string
          subject: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: never
          payload?: NonNullable<Json>
          recipient?: string | null
          resent_of?: number | null
          status?: string
          subject?: string | null
          type: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: never
          payload?: NonNullable<Json>
          recipient?: string | null
          resent_of?: number | null
          status?: string
          subject?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_log_resent_of_fkey"
            columns: ["resent_of"]
            isOneToOne: false
            referencedRelation: "email_log"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiries: {
        Row: {
          admin_read_at: string | null
          buyer_email: string | null
          buyer_id: string | null
          buyer_name: string
          buyer_phone: string | null
          buyer_token: string | null
          created_at: string | null
          first_reply_at: string | null
          id: string
          listing_id: string | null
          message: string | null
          read_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_read_at?: string | null
          buyer_email?: string | null
          buyer_id?: string | null
          buyer_name: string
          buyer_phone?: string | null
          buyer_token?: string | null
          created_at?: string | null
          first_reply_at?: string | null
          id?: string
          listing_id?: string | null
          message?: string | null
          read_at?: string | null
        }
        Update: {
          admin_read_at?: string | null
          buyer_email?: string | null
          buyer_id?: string | null
          buyer_name?: string
          buyer_phone?: string | null
          buyer_token?: string | null
          created_at?: string | null
          first_reply_at?: string | null
          id?: string
          listing_id?: string | null
          message?: string | null
          read_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enquiries_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      export_requests: {
        Row: {
          categories: string[]
          created_at: string
          format: string
          from_ts: string | null
          id: string
          row_count: number | null
          to_ts: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          categories?: string[]
          created_at?: string
          format?: string
          from_ts?: string | null
          id?: string
          row_count?: number | null
          to_ts?: string | null
          user_id: string
        }
        Update: {
          categories?: string[]
          created_at?: string
          format?: string
          from_ts?: string | null
          id?: string
          row_count?: number | null
          to_ts?: string | null
          user_id?: string
        }
        Relationships: []
      }
      lister_availability: {
        Row: {
          buffer_minutes: number
          created_at: string
          end_time: string
          id: string
          lister_id: string
          slot_minutes: number
          start_time: string
          timezone: string
          updated_at: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          buffer_minutes?: number
          created_at?: string
          end_time: string
          id?: string
          lister_id: string
          slot_minutes?: number
          start_time: string
          timezone?: string
          updated_at?: string
          weekday: number
        }
        Update: {
          buffer_minutes?: number
          created_at?: string
          end_time?: string
          id?: string
          lister_id?: string
          slot_minutes?: number
          start_time?: string
          timezone?: string
          updated_at?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "lister_availability_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_availability_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lister_handle_history: {
        Row: {
          handle: string
          id: string
          profile_id: string
          replaced_at: string
          replaced_by: string | null
        }
        ComputedFields: never
        Insert: {
          handle: string
          id?: string
          profile_id: string
          replaced_at?: string
          replaced_by?: string | null
        }
        Update: {
          handle?: string
          id?: string
          profile_id?: string
          replaced_at?: string
          replaced_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lister_handle_history_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_handle_history_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lister_page_events: {
        Row: {
          created_at: string
          event: string
          id: string
          lister_id: string
          listing_id: string | null
          session_id: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event: string
          id?: string
          lister_id: string
          listing_id?: string | null
          session_id?: string | null
          source: string
        }
        Update: {
          created_at?: string
          event?: string
          id?: string
          lister_id?: string
          listing_id?: string | null
          session_id?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "lister_page_events_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_page_events_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_page_events_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      lister_quick_answers: {
        Row: {
          answer: string
          id: string
          lister_id: string
          listing_id: string | null
          question_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          id?: string
          lister_id: string
          listing_id?: string | null
          question_key: string
          updated_at?: string
        }
        Update: {
          answer?: string
          id?: string
          lister_id?: string
          listing_id?: string | null
          question_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lister_quick_answers_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_quick_answers_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_quick_answers_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      lister_social_click_seen: {
        Row: {
          day: string
          visitor_hash: string
        }
        ComputedFields: never
        Insert: {
          day: string
          visitor_hash: string
        }
        Update: {
          day?: string
          visitor_hash?: string
        }
        Relationships: []
      }
      lister_social_clicks: {
        Row: {
          clicks: number
          day: string
          platform: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clicks?: number
          day: string
          platform: string
          user_id: string
        }
        Update: {
          clicks?: number
          day?: string
          platform?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lister_social_clicks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_social_clicks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lister_social_links: {
        Row: {
          created_at: string
          display_order: number
          handle: string
          id: string
          is_visible: boolean
          platform: string
          updated_at: string
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          handle: string
          id?: string
          is_visible?: boolean
          platform: string
          updated_at?: string
          url: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_order?: number
          handle?: string
          id?: string
          is_visible?: boolean
          platform?: string
          updated_at?: string
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lister_social_links_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_social_links_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lister_stats: {
        Row: {
          day: string
          enquiries: number
          lister_id: string
          source: string
          updated_at: string
          viewings: number
          views: number
        }
        ComputedFields: never
        Insert: {
          day: string
          enquiries?: number
          lister_id: string
          source: string
          updated_at?: string
          viewings?: number
          views?: number
        }
        Update: {
          day?: string
          enquiries?: number
          lister_id?: string
          source?: string
          updated_at?: string
          viewings?: number
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "lister_stats_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_stats_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lister_terms: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          listing_id: string | null
          owner_id: string
          short_text: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          listing_id?: string | null
          owner_id: string
          short_text?: string | null
          version?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          listing_id?: string | null
          owner_id?: string
          short_text?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "lister_terms_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_terms_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_terms_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lister_terms_fields: {
        Row: {
          field_type: string
          id: string
          label: string
          options: Json | null
          position: number
          required: boolean
          terms_id: string
        }
        ComputedFields: never
        Insert: {
          field_type: string
          id?: string
          label: string
          options?: Json | null
          position?: number
          required?: boolean
          terms_id: string
        }
        Update: {
          field_type?: string
          id?: string
          label?: string
          options?: Json | null
          position?: number
          required?: boolean
          terms_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lister_terms_fields_terms_id_fkey"
            columns: ["terms_id"]
            isOneToOne: false
            referencedRelation: "lister_terms"
            referencedColumns: ["id"]
          },
        ]
      }
      lister_viewing_slots: {
        Row: {
          buyer_note: string | null
          buyer_timezone: string
          created_at: string
          hold_expires_at: string
          id: string
          lister_id: string
          listing_id: string
          slot_start: string
          source: string | null
          status: string
          viewing_request_id: string | null
        }
        ComputedFields: never
        Insert: {
          buyer_note?: string | null
          buyer_timezone?: string
          created_at?: string
          hold_expires_at?: string
          id?: string
          lister_id: string
          listing_id: string
          slot_start: string
          source?: string | null
          status?: string
          viewing_request_id?: string | null
        }
        Update: {
          buyer_note?: string | null
          buyer_timezone?: string
          created_at?: string
          hold_expires_at?: string
          id?: string
          lister_id?: string
          listing_id?: string
          slot_start?: string
          source?: string | null
          status?: string
          viewing_request_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lister_viewing_slots_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_viewing_slots_lister_id_fkey"
            columns: ["lister_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_viewing_slots_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lister_viewing_slots_viewing_request_id_fkey"
            columns: ["viewing_request_id"]
            isOneToOne: false
            referencedRelation: "viewing_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_alert_matches: {
        Row: {
          alert_email: string | null
          alert_id: string
          alert_name: string | null
          created_at: string
          id: string
          listing_area: string | null
          listing_id: string
          listing_price: number | null
          listing_title: string | null
          notified: boolean
          notified_at: string | null
          price_type: string | null
        }
        ComputedFields: never
        Insert: {
          alert_email?: string | null
          alert_id: string
          alert_name?: string | null
          created_at?: string
          id?: string
          listing_area?: string | null
          listing_id: string
          listing_price?: number | null
          listing_title?: string | null
          notified?: boolean
          notified_at?: string | null
          price_type?: string | null
        }
        Update: {
          alert_email?: string | null
          alert_id?: string
          alert_name?: string | null
          created_at?: string
          id?: string
          listing_area?: string | null
          listing_id?: string
          listing_price?: number | null
          listing_title?: string | null
          notified?: boolean
          notified_at?: string | null
          price_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_alert_matches_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "listing_alerts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_alert_matches_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_alerts: {
        Row: {
          active: boolean
          area: string | null
          bedrooms: number | null
          budget_max: number | null
          budget_min: number | null
          category: string | null
          county: string | null
          county_areas: string[] | null
          created_at: string
          custom_area: string | null
          email: string | null
          full_name: string
          id: string
          is_active: boolean
          notes: string | null
          phone: string | null
          price_type: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          area?: string | null
          bedrooms?: number | null
          budget_max?: number | null
          budget_min?: number | null
          category?: string | null
          county?: string | null
          county_areas?: string[] | null
          created_at?: string
          custom_area?: string | null
          email?: string | null
          full_name: string
          id?: string
          is_active?: boolean
          notes?: string | null
          phone?: string | null
          price_type?: string | null
        }
        Update: {
          active?: boolean
          area?: string | null
          bedrooms?: number | null
          budget_max?: number | null
          budget_min?: number | null
          category?: string | null
          county?: string | null
          county_areas?: string[] | null
          created_at?: string
          custom_area?: string | null
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          phone?: string | null
          price_type?: string | null
        }
        Relationships: []
      }
      listing_drafts: {
        Row: {
          draft_data: NonNullable<Json>
          seller_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          draft_data: NonNullable<Json>
          seller_id: string
          updated_at?: string
        }
        Update: {
          draft_data?: NonNullable<Json>
          seller_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_drafts_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_drafts_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: true
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_photos: {
        Row: {
          created_at: string | null
          id: string
          is_cover: boolean | null
          listing_id: string | null
          phash: string | null
          position: number | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_cover?: boolean | null
          listing_id?: string | null
          phash?: string | null
          position?: number | null
          url: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_cover?: boolean | null
          listing_id?: string | null
          phash?: string | null
          position?: number | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_photos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_price_history: {
        Row: {
          changed_at: string
          id: string
          listing_id: string
          new_price: number
          old_price: number
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          id?: string
          listing_id: string
          new_price: number
          old_price: number
        }
        Update: {
          changed_at?: string
          id?: string
          listing_id?: string
          new_price?: number
          old_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "listing_price_history_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_units: {
        Row: {
          bathrooms: number | null
          bedrooms: number | null
          created_at: string
          id: number
          listing_id: string
          price: number
          quantity_available: number
          quantity_total: number
          size_sqm: number | null
          split_rent_available: boolean | null
          split_rent_occupants: number | null
          unit_label: string
        }
        ComputedFields: never
        Insert: {
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string
          id?: never
          listing_id: string
          price: number
          quantity_available?: number
          quantity_total?: number
          size_sqm?: number | null
          split_rent_available?: boolean | null
          split_rent_occupants?: number | null
          unit_label: string
        }
        Update: {
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string
          id?: never
          listing_id?: string
          price?: number
          quantity_available?: number
          quantity_total?: number
          size_sqm?: number | null
          split_rent_available?: boolean | null
          split_rent_occupants?: number | null
          unit_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_units_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_videos: {
        Row: {
          aspect_ratio: number | null
          created_at: string
          created_by: string | null
          duration_seconds: number | null
          embed_url: string | null
          file_size_bytes: number | null
          height: number | null
          id: number
          listing_id: string
          mime_type: string | null
          orientation: string | null
          position: number
          poster_url: string | null
          provider: string | null
          source: string
          status: string
          storage_path: string | null
          url: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          aspect_ratio?: number | null
          created_at?: string
          created_by?: string | null
          duration_seconds?: number | null
          embed_url?: string | null
          file_size_bytes?: number | null
          height?: number | null
          id?: never
          listing_id: string
          mime_type?: string | null
          orientation?: string | null
          position?: number
          poster_url?: string | null
          provider?: string | null
          source?: string
          status?: string
          storage_path?: string | null
          url: string
          width?: number | null
        }
        Update: {
          aspect_ratio?: number | null
          created_at?: string
          created_by?: string | null
          duration_seconds?: number | null
          embed_url?: string | null
          file_size_bytes?: number | null
          height?: number | null
          id?: never
          listing_id?: string
          mime_type?: string | null
          orientation?: string | null
          position?: number
          poster_url?: string | null
          provider?: string | null
          source?: string
          status?: string
          storage_path?: string | null
          url?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_videos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_viewing_fees: {
        Row: {
          listing_id: string
          updated_at: string
          viewing_fee: number
        }
        ComputedFields: never
        Insert: {
          listing_id: string
          updated_at?: string
          viewing_fee?: number
        }
        Update: {
          listing_id?: string
          updated_at?: string
          viewing_fee?: number
        }
        Relationships: [
          {
            foreignKeyName: "listing_viewing_fees_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          address: string | null
          amenities: string[] | null
          area: string
          bathrooms: number | null
          bedrooms: number | null
          category: string | null
          contact_email: string | null
          contact_hidden: boolean
          contact_name: string | null
          county: string | null
          coverage_plan_key: string | null
          covered_at: string | null
          covered_by_plan: boolean
          created_at: string | null
          deleted_at: string | null
          description: string | null
          details: Json | null
          disabled_at: string | null
          disabled_by_subscription: boolean | null
          disabled_by_suspension: boolean
          disabled_reason: string | null
          expires_at: string | null
          expiry_email_sent_at: string | null
          expiry_override: string | null
          featured_until: string | null
          first_month_discount: boolean | null
          furnished: boolean | null
          has_backup_power: boolean | null
          has_balcony: boolean | null
          has_gym: boolean | null
          has_parking: boolean | null
          has_pool: boolean | null
          has_security: boolean | null
          has_water: boolean | null
          has_wifi: boolean | null
          id: string
          is_disabled: boolean | null
          is_featured: boolean | null
          is_live: boolean
          is_multi_unit: boolean | null
          is_scheduled: boolean | null
          is_trial: boolean | null
          latitude: number | null
          listed_by_type: string | null
          listing_number: number
          longitude: number | null
          num_buildings: number | null
          occupied_at: string | null
          payment_due_amount: number | null
          payment_method: string | null
          payment_ref: string | null
          payment_status: string | null
          phone: string | null
          post_as_role: string | null
          price: number
          price_frequency: string | null
          price_max: number | null
          price_min: number | null
          price_negotiable: boolean | null
          price_type: string | null
          publish_at: string | null
          purge_at: string | null
          recycle_bin: boolean | null
          scheduled_by_seller: boolean | null
          seller_id: string | null
          size_sqm: number | null
          status: string | null
          sub_area: string | null
          title: string
          total_units: number | null
          trial_expires_at: string | null
          unread_messages: number | null
          updated_at: string | null
          videos: Json | null
          views: number | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          amenities?: string[] | null
          area: string
          bathrooms?: number | null
          bedrooms?: number | null
          category?: string | null
          contact_email?: string | null
          contact_hidden?: boolean
          contact_name?: string | null
          county?: string | null
          coverage_plan_key?: string | null
          covered_at?: string | null
          covered_by_plan?: boolean
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          details?: Json | null
          disabled_at?: string | null
          disabled_by_subscription?: boolean | null
          disabled_by_suspension?: boolean
          disabled_reason?: string | null
          expires_at?: string | null
          expiry_email_sent_at?: string | null
          expiry_override?: string | null
          featured_until?: string | null
          first_month_discount?: boolean | null
          furnished?: boolean | null
          has_backup_power?: boolean | null
          has_balcony?: boolean | null
          has_gym?: boolean | null
          has_parking?: boolean | null
          has_pool?: boolean | null
          has_security?: boolean | null
          has_water?: boolean | null
          has_wifi?: boolean | null
          id?: string
          is_disabled?: boolean | null
          is_featured?: boolean | null
          is_live?: boolean
          is_multi_unit?: boolean | null
          is_scheduled?: boolean | null
          is_trial?: boolean | null
          latitude?: number | null
          listed_by_type?: string | null
          listing_number?: number
          longitude?: number | null
          num_buildings?: number | null
          occupied_at?: string | null
          payment_due_amount?: number | null
          payment_method?: string | null
          payment_ref?: string | null
          payment_status?: string | null
          phone?: string | null
          post_as_role?: string | null
          price: number
          price_frequency?: string | null
          price_max?: number | null
          price_min?: number | null
          price_negotiable?: boolean | null
          price_type?: string | null
          publish_at?: string | null
          purge_at?: string | null
          recycle_bin?: boolean | null
          scheduled_by_seller?: boolean | null
          seller_id?: string | null
          size_sqm?: number | null
          status?: string | null
          sub_area?: string | null
          title: string
          total_units?: number | null
          trial_expires_at?: string | null
          unread_messages?: number | null
          updated_at?: string | null
          videos?: Json | null
          views?: number | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          amenities?: string[] | null
          area?: string
          bathrooms?: number | null
          bedrooms?: number | null
          category?: string | null
          contact_email?: string | null
          contact_hidden?: boolean
          contact_name?: string | null
          county?: string | null
          coverage_plan_key?: string | null
          covered_at?: string | null
          covered_by_plan?: boolean
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          details?: Json | null
          disabled_at?: string | null
          disabled_by_subscription?: boolean | null
          disabled_by_suspension?: boolean
          disabled_reason?: string | null
          expires_at?: string | null
          expiry_email_sent_at?: string | null
          expiry_override?: string | null
          featured_until?: string | null
          first_month_discount?: boolean | null
          furnished?: boolean | null
          has_backup_power?: boolean | null
          has_balcony?: boolean | null
          has_gym?: boolean | null
          has_parking?: boolean | null
          has_pool?: boolean | null
          has_security?: boolean | null
          has_water?: boolean | null
          has_wifi?: boolean | null
          id?: string
          is_disabled?: boolean | null
          is_featured?: boolean | null
          is_live?: boolean
          is_multi_unit?: boolean | null
          is_scheduled?: boolean | null
          is_trial?: boolean | null
          latitude?: number | null
          listed_by_type?: string | null
          listing_number?: number
          longitude?: number | null
          num_buildings?: number | null
          occupied_at?: string | null
          payment_due_amount?: number | null
          payment_method?: string | null
          payment_ref?: string | null
          payment_status?: string | null
          phone?: string | null
          post_as_role?: string | null
          price?: number
          price_frequency?: string | null
          price_max?: number | null
          price_min?: number | null
          price_negotiable?: boolean | null
          price_type?: string | null
          publish_at?: string | null
          purge_at?: string | null
          recycle_bin?: boolean | null
          scheduled_by_seller?: boolean | null
          seller_id?: string | null
          size_sqm?: number | null
          status?: string | null
          sub_area?: string | null
          title?: string
          total_units?: number | null
          trial_expires_at?: string | null
          unread_messages?: number | null
          updated_at?: string | null
          videos?: Json | null
          views?: number | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listings_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_requests: {
        Row: {
          bnb_property_id: string | null
          cost: number | null
          created_at: string | null
          id: number
          notes: string | null
          rental_unit_id: string | null
          reported_date: string | null
          resolved_date: string | null
          seller_id: string
          status: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          bnb_property_id?: string | null
          cost?: number | null
          created_at?: string | null
          id?: never
          notes?: string | null
          rental_unit_id?: string | null
          reported_date?: string | null
          resolved_date?: string | null
          seller_id: string
          status?: string | null
          title: string
        }
        Update: {
          bnb_property_id?: string | null
          cost?: number | null
          created_at?: string | null
          id?: never
          notes?: string | null
          rental_unit_id?: string | null
          reported_date?: string | null
          resolved_date?: string | null
          seller_id?: string
          status?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_requests_bnb_property_id_fkey"
            columns: ["bnb_property_id"]
            isOneToOne: false
            referencedRelation: "bnb_properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_requests_rental_unit_id_fkey"
            columns: ["rental_unit_id"]
            isOneToOne: false
            referencedRelation: "rental_units"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          admin_read_at: string | null
          buyer_id: string | null
          buyer_name: string | null
          buyer_phone: string | null
          buyer_token: string | null
          content: string
          created_at: string | null
          id: string
          is_ai_reply: boolean | null
          listing_id: string | null
          notified_at: string | null
          read_at: string | null
          sender: string
          sent_by_admin_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_read_at?: string | null
          buyer_id?: string | null
          buyer_name?: string | null
          buyer_phone?: string | null
          buyer_token?: string | null
          content: string
          created_at?: string | null
          id?: string
          is_ai_reply?: boolean | null
          listing_id?: string | null
          notified_at?: string | null
          read_at?: string | null
          sender: string
          sent_by_admin_id?: string | null
        }
        Update: {
          admin_read_at?: string | null
          buyer_id?: string | null
          buyer_name?: string | null
          buyer_phone?: string | null
          buyer_token?: string | null
          content?: string
          created_at?: string | null
          id?: string
          is_ai_reply?: boolean | null
          listing_id?: string | null
          notified_at?: string | null
          read_at?: string | null
          sender?: string
          sent_by_admin_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sent_by_admin_id_fkey"
            columns: ["sent_by_admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sent_by_admin_id_fkey"
            columns: ["sent_by_admin_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string | null
          id: number
          is_read: boolean | null
          link: string | null
          seller_id: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string | null
          id?: never
          is_read?: boolean | null
          link?: string | null
          seller_id?: string | null
          title: string
          type: string
        }
        Update: {
          body?: string | null
          created_at?: string | null
          id?: never
          is_read?: boolean | null
          link?: string | null
          seller_id?: string | null
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      page_views: {
        Row: {
          created_at: string | null
          id: string
          path: string | null
          referrer: string | null
          session_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          path?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          path?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      payment_adjustments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          created_by_name: string | null
          id: number
          kind: string
          method: string | null
          payment_id: string | null
          payment_ref: string | null
          reason: string
          reference: string | null
          seller_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: never
          kind: string
          method?: string | null
          payment_id?: string | null
          payment_ref?: string | null
          reason: string
          reference?: string | null
          seller_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: never
          kind?: string
          method?: string | null
          payment_id?: string | null
          payment_ref?: string | null
          reason?: string
          reference?: string | null
          seller_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_adjustments_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_adjustments_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          amount_paid: number | null
          billing_period: string | null
          bnb_property_id: string | null
          checkout_request_id: string | null
          created_at: string | null
          expected_amount: number | null
          id: string
          listing_id: string | null
          merchant_request_id: string | null
          method: string | null
          mpesa_checkout_id: string | null
          mpesa_receipt: string | null
          mpesa_ref: string | null
          plan_key: string | null
          price_snapshot: Json | null
          pricing_role: string | null
          reference: string | null
          result_code: number | null
          result_desc: string | null
          seller_id: string | null
          status: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          amount_paid?: number | null
          billing_period?: string | null
          bnb_property_id?: string | null
          checkout_request_id?: string | null
          created_at?: string | null
          expected_amount?: number | null
          id?: string
          listing_id?: string | null
          merchant_request_id?: string | null
          method?: string | null
          mpesa_checkout_id?: string | null
          mpesa_receipt?: string | null
          mpesa_ref?: string | null
          plan_key?: string | null
          price_snapshot?: Json | null
          pricing_role?: string | null
          reference?: string | null
          result_code?: number | null
          result_desc?: string | null
          seller_id?: string | null
          status?: string | null
          type?: string | null
        }
        Update: {
          amount?: number
          amount_paid?: number | null
          billing_period?: string | null
          bnb_property_id?: string | null
          checkout_request_id?: string | null
          created_at?: string | null
          expected_amount?: number | null
          id?: string
          listing_id?: string | null
          merchant_request_id?: string | null
          method?: string | null
          mpesa_checkout_id?: string | null
          mpesa_receipt?: string | null
          mpesa_ref?: string | null
          plan_key?: string | null
          price_snapshot?: Json | null
          pricing_role?: string | null
          reference?: string | null
          result_code?: number | null
          result_desc?: string | null
          seller_id?: string | null
          status?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_bnb_property_id_fkey"
            columns: ["bnb_property_id"]
            isOneToOne: false
            referencedRelation: "bnb_properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_seller_videos: {
        Row: {
          created_at: string
          id: string
          listing_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          seller_id: string | null
          status: string
          youtube_url: string
          youtube_video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listing_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          seller_id?: string | null
          status?: string
          youtube_url: string
          youtube_video_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          seller_id?: string | null
          status?: string
          youtube_url?: string
          youtube_video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pending_seller_videos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_seller_videos_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_seller_videos_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_seller_videos_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_seller_videos_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_unlocks: {
        Row: {
          active: boolean
          elite_value: NonNullable<Json>
          feature_key: string
          free_value: NonNullable<Json>
          kind: string
          label: string
          premium_value: NonNullable<Json>
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          elite_value?: NonNullable<Json>
          feature_key: string
          free_value?: NonNullable<Json>
          kind: string
          label: string
          premium_value?: NonNullable<Json>
          sort?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          elite_value?: NonNullable<Json>
          feature_key?: string
          free_value?: NonNullable<Json>
          kind?: string
          label?: string
          premium_value?: NonNullable<Json>
          sort?: number
          updated_at?: string
        }
        Relationships: []
      }
      platform_announcements: {
        Row: {
          audience: string | null
          category: string | null
          created_at: string | null
          created_by: string | null
          emails_failed: number | null
          emails_sent: number | null
          id: number
          link: string | null
          message: string
          notifications_sent: number | null
          recipient_count: number | null
          send_email: boolean | null
          send_notification: boolean | null
          title: string
          trigger_source: string | null
        }
        ComputedFields: never
        Insert: {
          audience?: string | null
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          emails_failed?: number | null
          emails_sent?: number | null
          id?: never
          link?: string | null
          message: string
          notifications_sent?: number | null
          recipient_count?: number | null
          send_email?: boolean | null
          send_notification?: boolean | null
          title: string
          trigger_source?: string | null
        }
        Update: {
          audience?: string | null
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          emails_failed?: number | null
          emails_sent?: number | null
          id?: never
          link?: string | null
          message?: string
          notifications_sent?: number | null
          recipient_count?: number | null
          send_email?: boolean | null
          send_notification?: boolean | null
          title?: string
          trigger_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_automation_log: {
        Row: {
          id: number
          rule_key: string
          seller_id: string | null
          sent_at: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          id?: never
          rule_key: string
          seller_id?: string | null
          sent_at?: string | null
          status?: string | null
        }
        Update: {
          id?: never
          rule_key?: string
          seller_id?: string | null
          sent_at?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_automation_log_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_automation_log_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_automation_rules: {
        Row: {
          audience_filter: Json | null
          category: string
          enabled: boolean | null
          id: number
          last_run_at: string | null
          link: string | null
          message: string
          rule_key: string
          send_email: boolean | null
          send_notification: boolean | null
          title: string
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          audience_filter?: Json | null
          category: string
          enabled?: boolean | null
          id?: never
          last_run_at?: string | null
          link?: string | null
          message: string
          rule_key: string
          send_email?: boolean | null
          send_notification?: boolean | null
          title: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          audience_filter?: Json | null
          category?: string
          enabled?: boolean | null
          id?: never
          last_run_at?: string | null
          link?: string | null
          message?: string
          rule_key?: string
          send_email?: boolean | null
          send_notification?: boolean | null
          title?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_automation_rules_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_automation_rules_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      pricing_change_log: {
        Row: {
          audience: Json | null
          changed_at: string
          changed_by: string | null
          changes: NonNullable<Json>
          failed_count: number | null
          id: string
          note: string | null
          notified_count: number | null
          notify_batch_id: string | null
        }
        ComputedFields: never
        Insert: {
          audience?: Json | null
          changed_at?: string
          changed_by?: string | null
          changes?: NonNullable<Json>
          failed_count?: number | null
          id?: string
          note?: string | null
          notified_count?: number | null
          notify_batch_id?: string | null
        }
        Update: {
          audience?: Json | null
          changed_at?: string
          changed_by?: string | null
          changes?: NonNullable<Json>
          failed_count?: number | null
          id?: string
          note?: string | null
          notified_count?: number | null
          notify_batch_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_roles: string[]
          account_type: string | null
          account_type_cooldown_until: string | null
          account_type_correction_used: boolean
          account_type_first_set_at: string | null
          account_type_set_at: string | null
          admin_role: string | null
          ai_concierge_enabled: boolean | null
          ai_concierge_enabled_at: string | null
          ai_listing_uses_count: number | null
          ai_listing_uses_month: string | null
          areas_covered: string[] | null
          avatar_url: string | null
          bio: string | null
          bnb_expires_at: string | null
          bnb_plan: string | null
          bnb_revenue_goal: number | null
          bnb_unit_limit: number | null
          concierge_enabled: boolean
          concierge_enabled_at: string | null
          created_at: string | null
          default_viewing_fee: number | null
          demand_digest_enabled: boolean | null
          disabled_reason: string | null
          display_name: string | null
          email: string | null
          extra_verification_docs: NonNullable<Json>
          extra_verification_reason: string | null
          extra_verification_status: string | null
          full_name: string | null
          handle: string | null
          handle_changed_at: string | null
          has_bnb_capacity: boolean | null
          has_rental_capacity: boolean | null
          hide_buyer_contact: boolean
          id: string
          is_admin: boolean | null
          is_disabled: boolean | null
          is_pro: boolean | null
          lister_page_visibility: string
          notif_approved: boolean | null
          notif_enquiry: boolean | null
          notif_expiring: boolean | null
          notif_payment: boolean | null
          notification_prefs: Json | null
          onboarding_completed: boolean
          phone: string | null
          plan_balance_carryover: number | null
          plan_category: string | null
          primary_role: string | null
          profile_location: string | null
          public_phone_visible: boolean
          public_roles: string[]
          rent_reminder_auto_enabled: boolean | null
          rent_reminder_days_before: number | null
          rent_roll_goal: number | null
          role: string | null
          role_badge_revoked: boolean
          signup_source: string | null
          sms_alerts_enabled: boolean | null
          storefront_slug: string | null
          subscription_disabled_notified: boolean | null
          subscription_expires_at: string | null
          subscription_plan: string | null
          subscription_started_at: string | null
          subscription_tier: string | null
          suspend_status: string | null
          suspended_at: string | null
          suspension_reason: string | null
          updated_at: string | null
          valuation_uses_count: number | null
          valuation_uses_month: string | null
          verification_enforced: boolean
          verification_id_url: string | null
          verification_id_url_2: string | null
          verification_is_owner: boolean | null
          verification_proof_type: string | null
          verification_proof_url: string | null
          verification_rejection_reason: string | null
          verification_reviewed_at: string | null
          verification_reviewed_by: string | null
          verification_status: string
          verification_submitted_at: string | null
          verified_role: string | null
          video_walkthrough_block_reason: string | null
          video_walkthrough_blocked: boolean
          viewing_auto_confirm: boolean
          viewing_fee_block_reason: string | null
          viewing_fee_blocked: boolean
          viewing_fee_policy_accepted_at: string | null
          viewing_fee_policy_version: string | null
          viewing_max_days_ahead: number
          viewing_min_notice_hours: number
        }
        ComputedFields: never
        Insert: {
          account_roles?: string[]
          account_type?: string | null
          account_type_cooldown_until?: string | null
          account_type_correction_used?: boolean
          account_type_first_set_at?: string | null
          account_type_set_at?: string | null
          admin_role?: string | null
          ai_concierge_enabled?: boolean | null
          ai_concierge_enabled_at?: string | null
          ai_listing_uses_count?: number | null
          ai_listing_uses_month?: string | null
          areas_covered?: string[] | null
          avatar_url?: string | null
          bio?: string | null
          bnb_expires_at?: string | null
          bnb_plan?: string | null
          bnb_revenue_goal?: number | null
          bnb_unit_limit?: number | null
          concierge_enabled?: boolean
          concierge_enabled_at?: string | null
          created_at?: string | null
          default_viewing_fee?: number | null
          demand_digest_enabled?: boolean | null
          disabled_reason?: string | null
          display_name?: string | null
          email?: string | null
          extra_verification_docs?: NonNullable<Json>
          extra_verification_reason?: string | null
          extra_verification_status?: string | null
          full_name?: string | null
          handle?: string | null
          handle_changed_at?: string | null
          has_bnb_capacity?: boolean | null
          has_rental_capacity?: boolean | null
          hide_buyer_contact?: boolean
          id: string
          is_admin?: boolean | null
          is_disabled?: boolean | null
          is_pro?: boolean | null
          lister_page_visibility?: string
          notif_approved?: boolean | null
          notif_enquiry?: boolean | null
          notif_expiring?: boolean | null
          notif_payment?: boolean | null
          notification_prefs?: Json | null
          onboarding_completed?: boolean
          phone?: string | null
          plan_balance_carryover?: number | null
          plan_category?: string | null
          primary_role?: string | null
          profile_location?: string | null
          public_phone_visible?: boolean
          public_roles?: string[]
          rent_reminder_auto_enabled?: boolean | null
          rent_reminder_days_before?: number | null
          rent_roll_goal?: number | null
          role?: string | null
          role_badge_revoked?: boolean
          signup_source?: string | null
          sms_alerts_enabled?: boolean | null
          storefront_slug?: string | null
          subscription_disabled_notified?: boolean | null
          subscription_expires_at?: string | null
          subscription_plan?: string | null
          subscription_started_at?: string | null
          subscription_tier?: string | null
          suspend_status?: string | null
          suspended_at?: string | null
          suspension_reason?: string | null
          updated_at?: string | null
          valuation_uses_count?: number | null
          valuation_uses_month?: string | null
          verification_enforced?: boolean
          verification_id_url?: string | null
          verification_id_url_2?: string | null
          verification_is_owner?: boolean | null
          verification_proof_type?: string | null
          verification_proof_url?: string | null
          verification_rejection_reason?: string | null
          verification_reviewed_at?: string | null
          verification_reviewed_by?: string | null
          verification_status?: string
          verification_submitted_at?: string | null
          verified_role?: string | null
          video_walkthrough_block_reason?: string | null
          video_walkthrough_blocked?: boolean
          viewing_auto_confirm?: boolean
          viewing_fee_block_reason?: string | null
          viewing_fee_blocked?: boolean
          viewing_fee_policy_accepted_at?: string | null
          viewing_fee_policy_version?: string | null
          viewing_max_days_ahead?: number
          viewing_min_notice_hours?: number
        }
        Update: {
          account_roles?: string[]
          account_type?: string | null
          account_type_cooldown_until?: string | null
          account_type_correction_used?: boolean
          account_type_first_set_at?: string | null
          account_type_set_at?: string | null
          admin_role?: string | null
          ai_concierge_enabled?: boolean | null
          ai_concierge_enabled_at?: string | null
          ai_listing_uses_count?: number | null
          ai_listing_uses_month?: string | null
          areas_covered?: string[] | null
          avatar_url?: string | null
          bio?: string | null
          bnb_expires_at?: string | null
          bnb_plan?: string | null
          bnb_revenue_goal?: number | null
          bnb_unit_limit?: number | null
          concierge_enabled?: boolean
          concierge_enabled_at?: string | null
          created_at?: string | null
          default_viewing_fee?: number | null
          demand_digest_enabled?: boolean | null
          disabled_reason?: string | null
          display_name?: string | null
          email?: string | null
          extra_verification_docs?: NonNullable<Json>
          extra_verification_reason?: string | null
          extra_verification_status?: string | null
          full_name?: string | null
          handle?: string | null
          handle_changed_at?: string | null
          has_bnb_capacity?: boolean | null
          has_rental_capacity?: boolean | null
          hide_buyer_contact?: boolean
          id?: string
          is_admin?: boolean | null
          is_disabled?: boolean | null
          is_pro?: boolean | null
          lister_page_visibility?: string
          notif_approved?: boolean | null
          notif_enquiry?: boolean | null
          notif_expiring?: boolean | null
          notif_payment?: boolean | null
          notification_prefs?: Json | null
          onboarding_completed?: boolean
          phone?: string | null
          plan_balance_carryover?: number | null
          plan_category?: string | null
          primary_role?: string | null
          profile_location?: string | null
          public_phone_visible?: boolean
          public_roles?: string[]
          rent_reminder_auto_enabled?: boolean | null
          rent_reminder_days_before?: number | null
          rent_roll_goal?: number | null
          role?: string | null
          role_badge_revoked?: boolean
          signup_source?: string | null
          sms_alerts_enabled?: boolean | null
          storefront_slug?: string | null
          subscription_disabled_notified?: boolean | null
          subscription_expires_at?: string | null
          subscription_plan?: string | null
          subscription_started_at?: string | null
          subscription_tier?: string | null
          suspend_status?: string | null
          suspended_at?: string | null
          suspension_reason?: string | null
          updated_at?: string | null
          valuation_uses_count?: number | null
          valuation_uses_month?: string | null
          verification_enforced?: boolean
          verification_id_url?: string | null
          verification_id_url_2?: string | null
          verification_is_owner?: boolean | null
          verification_proof_type?: string | null
          verification_proof_url?: string | null
          verification_rejection_reason?: string | null
          verification_reviewed_at?: string | null
          verification_reviewed_by?: string | null
          verification_status?: string
          verification_submitted_at?: string | null
          verified_role?: string | null
          video_walkthrough_block_reason?: string | null
          video_walkthrough_blocked?: boolean
          viewing_auto_confirm?: boolean
          viewing_fee_block_reason?: string | null
          viewing_fee_blocked?: boolean
          viewing_fee_policy_accepted_at?: string | null
          viewing_fee_policy_version?: string | null
          viewing_max_days_ahead?: number
          viewing_min_notice_hours?: number
        }
        Relationships: [
          {
            foreignKeyName: "profiles_verification_reviewed_by_fkey"
            columns: ["verification_reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_verification_reviewed_by_fkey"
            columns: ["verification_reviewed_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rent_payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          method: string | null
          notes: string | null
          paid_date: string | null
          period_month: string
          reconciled: boolean | null
          rent_due: number | null
          status: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          method?: string | null
          notes?: string | null
          paid_date?: string | null
          period_month: string
          reconciled?: boolean | null
          rent_due?: number | null
          status?: string
          tenant_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          method?: string | null
          notes?: string | null
          paid_date?: string | null
          period_month?: string
          reconciled?: boolean | null
          rent_due?: number | null
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rent_payments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      rent_reminder_log: {
        Row: {
          channel: string | null
          id: number
          sent_at: string | null
          stage: string
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel?: string | null
          id?: never
          sent_at?: string | null
          stage: string
          tenant_id?: string | null
        }
        Update: {
          channel?: string | null
          id?: never
          sent_at?: string | null
          stage?: string
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rent_reminder_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      rental_units: {
        Row: {
          created_at: string
          escalation_frequency_months: number | null
          escalation_percent: number | null
          id: string
          last_escalation_date: string | null
          late_fee_percent: number | null
          listing_id: string | null
          monthly_rent: number
          notes: string | null
          seller_id: string
          unit_label: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          escalation_frequency_months?: number | null
          escalation_percent?: number | null
          id?: string
          last_escalation_date?: string | null
          late_fee_percent?: number | null
          listing_id?: string | null
          monthly_rent?: number
          notes?: string | null
          seller_id: string
          unit_label: string
        }
        Update: {
          created_at?: string
          escalation_frequency_months?: number | null
          escalation_percent?: number | null
          id?: string
          last_escalation_date?: string | null
          late_fee_percent?: number | null
          listing_id?: string | null
          monthly_rent?: number
          notes?: string | null
          seller_id?: string
          unit_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "rental_units_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rental_units_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rental_units_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          admin_notes: string | null
          created_at: string
          details: string | null
          fee_report_valid: boolean
          id: string
          reason: string
          reporter_contact: string | null
          reporter_id: string | null
          reporter_name: string | null
          resolved_at: string | null
          status: string
          target_id: string | null
          target_type: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          details?: string | null
          fee_report_valid?: boolean
          id?: string
          reason: string
          reporter_contact?: string | null
          reporter_id?: string | null
          reporter_name?: string | null
          resolved_at?: string | null
          status?: string
          target_id?: string | null
          target_type: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          details?: string | null
          fee_report_valid?: boolean
          id?: string
          reason?: string
          reporter_contact?: string | null
          reporter_id?: string | null
          reporter_name?: string | null
          resolved_at?: string | null
          status?: string
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          is_anonymous: boolean
          listing_id: string | null
          rating: number
          responded_at: string | null
          responded_by: string | null
          response_text: string | null
          review_type: string
          reviewer_contact: string | null
          reviewer_name: string | null
          reviewer_role: string
          status: string
          target_seller_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          is_anonymous?: boolean
          listing_id?: string | null
          rating: number
          responded_at?: string | null
          responded_by?: string | null
          response_text?: string | null
          review_type: string
          reviewer_contact?: string | null
          reviewer_name?: string | null
          reviewer_role: string
          status?: string
          target_seller_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          is_anonymous?: boolean
          listing_id?: string | null
          rating?: number
          responded_at?: string | null
          responded_by?: string | null
          response_text?: string | null
          review_type?: string
          reviewer_contact?: string | null
          reviewer_name?: string | null
          reviewer_role?: string
          status?: string
          target_seller_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_target_seller_id_fkey"
            columns: ["target_seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_target_seller_id_fkey"
            columns: ["target_seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      risk_signals: {
        Row: {
          created_at: string
          dedupe_key: string | null
          details: NonNullable<Json>
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          severity: string
          signal_code: string
          source: string
          status: string
          subject_id: string
          subject_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dedupe_key?: string | null
          details?: NonNullable<Json>
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity: string
          signal_code: string
          source: string
          status?: string
          subject_id: string
          subject_type: string
        }
        Update: {
          created_at?: string
          dedupe_key?: string | null
          details?: NonNullable<Json>
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
          signal_code?: string
          source?: string
          status?: string
          subject_id?: string
          subject_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "risk_signals_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "risk_signals_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          changed_by_name: string | null
          id: number
          new_account_type: string
          previous_account_type: string | null
          profile_id: string
          roles_after: string[] | null
          roles_before: string[] | null
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          changed_by_name?: string | null
          id?: never
          new_account_type: string
          previous_account_type?: string | null
          profile_id: string
          roles_after?: string[] | null
          roles_before?: string[] | null
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          changed_by_name?: string | null
          id?: never
          new_account_type?: string
          previous_account_type?: string | null
          profile_id?: string
          roles_after?: string[] | null
          roles_before?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "role_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_history_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_history_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_verification_submissions: {
        Row: {
          account_type: string
          admin_note: string | null
          applicant_note: string | null
          document_paths: string[]
          id: string
          profile_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          account_type: string
          admin_note?: string | null
          applicant_note?: string | null
          document_paths: string[]
          id?: string
          profile_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
        }
        Update: {
          account_type?: string
          admin_note?: string | null
          applicant_note?: string | null
          document_paths?: string[]
          id?: string
          profile_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_verification_submissions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_verification_submissions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_verification_submissions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_verification_submissions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_listings: {
        Row: {
          created_at: string | null
          id: string
          listing_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          listing_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          listing_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saved_listings_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_searches: {
        Row: {
          area: string | null
          bedrooms: number | null
          buyer_id: string | null
          category: string | null
          county: string | null
          created_at: string | null
          id: string
          max_price: number | null
          min_price: number | null
          price_type: string | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          bedrooms?: number | null
          buyer_id?: string | null
          category?: string | null
          county?: string | null
          created_at?: string | null
          id?: string
          max_price?: number | null
          min_price?: number | null
          price_type?: string | null
        }
        Update: {
          area?: string | null
          bedrooms?: number | null
          buyer_id?: string | null
          category?: string | null
          county?: string | null
          created_at?: string | null
          id?: string
          max_price?: number | null
          min_price?: number | null
          price_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saved_searches_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_searches_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_broadcasts: {
        Row: {
          created_at: string
          created_by: string | null
          id: number
          link: string | null
          message: string
          result: Json | null
          segment: NonNullable<Json>
          send_at: string
          send_email: boolean
          send_inapp: boolean
          sent_at: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: never
          link?: string | null
          message: string
          result?: Json | null
          segment?: NonNullable<Json>
          send_at: string
          send_email?: boolean
          send_inapp?: boolean
          sent_at?: string | null
          status?: string
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: never
          link?: string | null
          message?: string
          result?: Json | null
          segment?: NonNullable<Json>
          send_at?: string
          send_email?: boolean
          send_inapp?: boolean
          sent_at?: string | null
          status?: string
          title?: string
        }
        Relationships: []
      }
      search_events: {
        Row: {
          created_at: string
          filters: Json | null
          id: string
          path: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filters?: Json | null
          id?: string
          path?: string | null
        }
        Update: {
          created_at?: string
          filters?: Json | null
          id?: string
          path?: string | null
        }
        Relationships: []
      }
      seller_demand_notices: {
        Row: {
          area: string | null
          category: string | null
          created_at: string | null
          id: number
          listing_id: string | null
          match_count: number | null
          read_at: string | null
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          category?: string | null
          created_at?: string | null
          id?: never
          listing_id?: string | null
          match_count?: number | null
          read_at?: string | null
          seller_id: string
        }
        Update: {
          area?: string | null
          category?: string | null
          created_at?: string | null
          id?: never
          listing_id?: string | null
          match_count?: number | null
          read_at?: string | null
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_demand_notices_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_demand_notices_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_demand_notices_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_follows: {
        Row: {
          created_at: string | null
          follower_email: string | null
          follower_token: string
          id: string
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          follower_email?: string | null
          follower_token: string
          id?: string
          seller_id: string
        }
        Update: {
          created_at?: string | null
          follower_email?: string | null
          follower_token?: string
          id?: string
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_follows_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_follows_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      social_link_moderation: {
        Row: {
          created_at: string
          hidden_by: string | null
          id: string
          link_id: string
          reason: string
          released_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hidden_by?: string | null
          id?: string
          link_id: string
          reason: string
          released_at?: string | null
        }
        Update: {
          created_at?: string
          hidden_by?: string | null
          id?: string
          link_id?: string
          reason?: string
          released_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_link_moderation_hidden_by_fkey"
            columns: ["hidden_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_link_moderation_hidden_by_fkey"
            columns: ["hidden_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_link_moderation_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "lister_social_links"
            referencedColumns: ["id"]
          },
        ]
      }
      social_oauth_tokens: {
        Row: {
          access_token: string
          expires_at: string
          open_id: string | null
          platform: string
          refresh_expires_at: string | null
          refresh_token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          expires_at: string
          open_id?: string | null
          platform: string
          refresh_expires_at?: string | null
          refresh_token: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          expires_at?: string
          open_id?: string | null
          platform?: string
          refresh_expires_at?: string | null
          refresh_token?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_posts: {
        Row: {
          created_at: string
          error_message: string | null
          external_post_id: string | null
          id: string
          listing_id: string
          platform: string
          posted_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          external_post_id?: string | null
          id?: string
          listing_id: string
          platform: string
          posted_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          external_post_id?: string | null
          id?: string
          listing_id?: string
          platform?: string
          posted_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_posts_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_posts_posted_by_fkey"
            columns: ["posted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_posts_posted_by_fkey"
            columns: ["posted_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      support_messages: {
        Row: {
          admin_reply: string | null
          created_at: string | null
          id: string
          message: string | null
          read_at: string | null
          seller_name: string | null
          sender: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_reply?: string | null
          created_at?: string | null
          id?: string
          message?: string | null
          read_at?: string | null
          seller_name?: string | null
          sender?: string | null
          user_id?: string | null
        }
        Update: {
          admin_reply?: string | null
          created_at?: string | null
          id?: string
          message?: string | null
          read_at?: string | null
          seller_name?: string | null
          sender?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      team_members: {
        Row: {
          can_edit_social_links: boolean
          can_view_activity: boolean
          id: number
          invite_token: string
          invited_at: string | null
          joined_at: string | null
          member_email: string
          member_id: string | null
          owner_id: string
          show_on_lister_page: boolean
          status: string
        }
        ComputedFields: never
        Insert: {
          can_edit_social_links?: boolean
          can_view_activity?: boolean
          id?: never
          invite_token?: string
          invited_at?: string | null
          joined_at?: string | null
          member_email: string
          member_id?: string | null
          owner_id: string
          show_on_lister_page?: boolean
          status?: string
        }
        Update: {
          can_edit_social_links?: boolean
          can_view_activity?: boolean
          id?: never
          invite_token?: string
          invited_at?: string | null
          joined_at?: string | null
          member_email?: string
          member_id?: string | null
          owner_id?: string
          show_on_lister_page?: boolean
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_documents: {
        Row: {
          doc_type: string | null
          file_name: string | null
          file_path: string | null
          file_url: string
          id: number
          rental_unit_id: number | null
          seller_id: string
          tenant_id: string | null
          uploaded_at: string | null
        }
        ComputedFields: never
        Insert: {
          doc_type?: string | null
          file_name?: string | null
          file_path?: string | null
          file_url: string
          id?: never
          rental_unit_id?: number | null
          seller_id: string
          tenant_id?: string | null
          uploaded_at?: string | null
        }
        Update: {
          doc_type?: string | null
          file_name?: string | null
          file_path?: string | null
          file_url?: string
          id?: never
          rental_unit_id?: number | null
          seller_id?: string
          tenant_id?: string | null
          uploaded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tenant_documents_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          created_at: string
          deposit_amount: number | null
          deposit_deduction_notes: string | null
          deposit_refund_date: string | null
          deposit_refunded_amount: number | null
          deposit_status: string | null
          email: string | null
          full_name: string
          id: string
          last_reminder_sent_at: string | null
          lease_end_date: string | null
          move_in_date: string | null
          move_out_date: string | null
          phone: string | null
          reminder_stage: string | null
          rental_unit_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deposit_amount?: number | null
          deposit_deduction_notes?: string | null
          deposit_refund_date?: string | null
          deposit_refunded_amount?: number | null
          deposit_status?: string | null
          email?: string | null
          full_name: string
          id?: string
          last_reminder_sent_at?: string | null
          lease_end_date?: string | null
          move_in_date?: string | null
          move_out_date?: string | null
          phone?: string | null
          reminder_stage?: string | null
          rental_unit_id: string
          status?: string
        }
        Update: {
          created_at?: string
          deposit_amount?: number | null
          deposit_deduction_notes?: string | null
          deposit_refund_date?: string | null
          deposit_refunded_amount?: number | null
          deposit_status?: string | null
          email?: string | null
          full_name?: string
          id?: string
          last_reminder_sent_at?: string | null
          lease_end_date?: string | null
          move_in_date?: string | null
          move_out_date?: string | null
          phone?: string | null
          reminder_stage?: string | null
          rental_unit_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenants_rental_unit_id_fkey"
            columns: ["rental_unit_id"]
            isOneToOne: false
            referencedRelation: "rental_units"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_expenses: {
        Row: {
          amount: number
          bnb_property_id: string | null
          category: string
          created_at: string | null
          description: string | null
          expense_date: string
          id: number
          rental_unit_id: string | null
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          bnb_property_id?: string | null
          category: string
          created_at?: string | null
          description?: string | null
          expense_date?: string
          id?: never
          rental_unit_id?: string | null
          seller_id: string
        }
        Update: {
          amount?: number
          bnb_property_id?: string | null
          category?: string
          created_at?: string | null
          description?: string | null
          expense_date?: string
          id?: never
          rental_unit_id?: string | null
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "unit_expenses_bnb_property_id_fkey"
            columns: ["bnb_property_id"]
            isOneToOne: false
            referencedRelation: "bnb_properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unit_expenses_rental_unit_id_fkey"
            columns: ["rental_unit_id"]
            isOneToOne: false
            referencedRelation: "rental_units"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_occupancy_log: {
        Row: {
          action: string
          created_at: string
          door_number: string | null
          floor: string | null
          id: number
          listing_id: string
          listing_unit_id: number
          position: string | null
        }
        ComputedFields: never
        Insert: {
          action?: string
          created_at?: string
          door_number?: string | null
          floor?: string | null
          id?: never
          listing_id: string
          listing_unit_id: number
          position?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          door_number?: string | null
          floor?: string | null
          id?: never
          listing_id?: string
          listing_unit_id?: number
          position?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "unit_occupancy_log_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unit_occupancy_log_listing_unit_id_fkey"
            columns: ["listing_unit_id"]
            isOneToOne: false
            referencedRelation: "listing_units"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_activity_log: {
        Row: {
          action: string
          admin_id: string | null
          created_at: string
          detail: string | null
          id: string
          seller_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          seller_id?: string | null
        }
        Update: {
          action?: string
          admin_id?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          seller_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verification_activity_log_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verification_activity_log_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verification_activity_log_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verification_activity_log_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      viewing_engagements: {
        Row: {
          buyer_name: string | null
          buyer_phone: string | null
          buyer_token: string | null
          confirm_deadline: string | null
          confirmed_at: string | null
          created_at: string
          dispute_report_id: string | null
          fee_snapshot: number
          first_listing_id: string | null
          first_request_id: string | null
          id: string
          secured_at: string | null
          secured_listing_id: string | null
          seller_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          buyer_name?: string | null
          buyer_phone?: string | null
          buyer_token?: string | null
          confirm_deadline?: string | null
          confirmed_at?: string | null
          created_at?: string
          dispute_report_id?: string | null
          fee_snapshot?: number
          first_listing_id?: string | null
          first_request_id?: string | null
          id?: string
          secured_at?: string | null
          secured_listing_id?: string | null
          seller_id: string
          status?: string
        }
        Update: {
          buyer_name?: string | null
          buyer_phone?: string | null
          buyer_token?: string | null
          confirm_deadline?: string | null
          confirmed_at?: string | null
          created_at?: string
          dispute_report_id?: string | null
          fee_snapshot?: number
          first_listing_id?: string | null
          first_request_id?: string | null
          id?: string
          secured_at?: string | null
          secured_listing_id?: string | null
          seller_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "viewing_engagements_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viewing_engagements_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      viewing_fee_feedback: {
        Row: {
          created_at: string
          details: string | null
          id: number
          listing_id: string
          viewing_request_id: string
          was_as_listed: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          id?: never
          listing_id: string
          viewing_request_id: string
          was_as_listed: boolean
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: never
          listing_id?: string
          viewing_request_id?: string
          was_as_listed?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "viewing_fee_feedback_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viewing_fee_feedback_viewing_request_id_fkey"
            columns: ["viewing_request_id"]
            isOneToOne: true
            referencedRelation: "viewing_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      viewing_fee_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: number
          new_fee: number | null
          object_id: string
          object_type: string
          old_fee: number | null
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: never
          new_fee?: number | null
          object_id: string
          object_type: string
          old_fee?: number | null
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: never
          new_fee?: number | null
          object_id?: string
          object_type?: string
          old_fee?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "viewing_fee_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viewing_fee_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "public_account_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      viewing_requests: {
        Row: {
          admin_read_at: string | null
          buyer_name: string
          buyer_phone: string
          buyer_token: string | null
          created_at: string
          engagement_id: string | null
          fee_at_request: number | null
          fee_charged: number
          id: string
          listing_id: string
          notes: string | null
          requested_date: string
          requested_time: string
          seller_read_at: string | null
          status: string
          viewing_fee_acknowledged: boolean
          viewing_fee_snapshot: number | null
        }
        ComputedFields: never
        Insert: {
          admin_read_at?: string | null
          buyer_name: string
          buyer_phone: string
          buyer_token?: string | null
          created_at?: string
          engagement_id?: string | null
          fee_at_request?: number | null
          fee_charged?: number
          id?: string
          listing_id: string
          notes?: string | null
          requested_date: string
          requested_time: string
          seller_read_at?: string | null
          status?: string
          viewing_fee_acknowledged?: boolean
          viewing_fee_snapshot?: number | null
        }
        Update: {
          admin_read_at?: string | null
          buyer_name?: string
          buyer_phone?: string
          buyer_token?: string | null
          created_at?: string
          engagement_id?: string | null
          fee_at_request?: number | null
          fee_charged?: number
          id?: string
          listing_id?: string
          notes?: string | null
          requested_date?: string
          requested_time?: string
          seller_read_at?: string | null
          status?: string
          viewing_fee_acknowledged?: boolean
          viewing_fee_snapshot?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "viewing_requests_engagement_id_fkey"
            columns: ["engagement_id"]
            isOneToOne: false
            referencedRelation: "viewing_engagements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viewing_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      viewing_terms_responses: {
        Row: {
          accepted_at: string
          answers: NonNullable<Json>
          buyer_token: string | null
          client_user_id: string | null
          id: string
          listing_id: string
          purge_after: string
          request_id: string
          seller_id: string
          terms_id: string | null
          terms_version: number | null
          typed_name: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          answers?: NonNullable<Json>
          buyer_token?: string | null
          client_user_id?: string | null
          id?: string
          listing_id: string
          purge_after: string
          request_id: string
          seller_id: string
          terms_id?: string | null
          terms_version?: number | null
          typed_name: string
        }
        Update: {
          accepted_at?: string
          answers?: NonNullable<Json>
          buyer_token?: string | null
          client_user_id?: string | null
          id?: string
          listing_id?: string
          purge_after?: string
          request_id?: string
          seller_id?: string
          terms_id?: string | null
          terms_version?: number | null
          typed_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "viewing_terms_responses_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "viewing_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      viewings: {
        Row: {
          buyer_key: string
          buyer_name: string | null
          buyer_phone: string | null
          created_at: string
          created_by: string | null
          id: string
          listing_id: string
          listing_title: string | null
          note: string | null
          seller_id: string
          starts_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_key: string
          buyer_name?: string | null
          buyer_phone?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          listing_id: string
          listing_title?: string | null
          note?: string | null
          seller_id: string
          starts_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          buyer_key?: string
          buyer_name?: string | null
          buyer_phone?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          listing_id?: string
          listing_title?: string | null
          note?: string | null
          seller_id?: string
          starts_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_account_profiles: {
        Row: {
          account_type: string | null
          created_at: string | null
          full_name: string | null
          id: string | null
          identity_verified: boolean | null
          page_handle: string | null
          page_visibility: string | null
          verified_role: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_bnb_availability: {
        Row: {
          bnb_property_id: string | null
          check_in: string | null
          check_out: string | null
        }
        ComputedFields: never
        Insert: {
          bnb_property_id?: string | null
          check_in?: string | null
          check_out?: string | null
        }
        Update: {
          bnb_property_id?: string | null
          check_in?: string | null
          check_out?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bnb_bookings_bnb_property_id_fkey"
            columns: ["bnb_property_id"]
            isOneToOne: false
            referencedRelation: "bnb_properties"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      accept_team_invite: {
        Args: { p_invite_id: number; p_member_email: string }
        Returns: boolean
      }
      accept_viewing_fee_policy: {
        Args: { p_policy_version: string }
        Returns: string
      }
      activity_rows: {
        Args: {
          p_categories: string[]
          p_count_only: boolean
          p_cursor: Json
          p_from: string
          p_limit: number
          p_to: string
          p_user: string
        }
        Returns: {
          action: string
          category: string
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          meta: Json
          source: string
          summary: string
        }[]
      }
      admin_approve_account_role: {
        Args: { p_approved: boolean; p_profile_id: string }
        Returns: string
      }
      admin_get_terms_response: {
        Args: { p_id: string; p_reason: string }
        Returns: {
          accepted_at: string
          answers: NonNullable<Json>
          buyer_token: string | null
          client_user_id: string | null
          id: string
          listing_id: string
          purge_after: string
          request_id: string
          seller_id: string
          terms_id: string | null
          terms_version: number | null
          typed_name: string
        }
        SetofOptions: {
          from: "*"
          to: "viewing_terms_responses"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_get_user_activity: {
        Args: {
          p_categories?: string[]
          p_cursor?: Json
          p_from?: string
          p_limit?: number
          p_reason: string
          p_to?: string
          p_user: string
        }
        Returns: {
          action: string
          category: string
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          meta: Json
          source: string
          summary: string
        }[]
      }
      admin_list_orphan_videos: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          name: string
          size: number
        }[]
      }
      admin_review_account_type_change_request: {
        Args: {
          p_admin_note?: string
          p_approved: boolean
          p_request_id: string
        }
        Returns: string
      }
      admin_review_company_duplicate: {
        Args: { p_clear_flag: boolean; p_profile_id: string }
        Returns: undefined
      }
      admin_review_listing_video: {
        Args: { p_approve: boolean; p_video_id: number }
        Returns: undefined
      }
      admin_review_role_verification: {
        Args: {
          p_admin_note?: string
          p_approved: boolean
          p_submission_id: string
        }
        Returns: string
      }
      admin_save_plan_unlocks: { Args: { p_rows: Json }; Returns: undefined }
      admin_set_listing_viewing_fee: {
        Args: { p_listing_id: string; p_reason: string; p_viewing_fee: number }
        Returns: undefined
      }
      admin_set_role_badge_revoked: {
        Args: { p_profile_id: string; p_reason: string; p_revoked: boolean }
        Returns: undefined
      }
      admin_set_social_link_hidden: {
        Args: {
          p_hidden: boolean
          p_platform: string
          p_reason: string
          p_user: string
        }
        Returns: undefined
      }
      admin_set_viewing_fee_privilege: {
        Args: { p_blocked: boolean; p_profile_id: string; p_reason: string }
        Returns: undefined
      }
      admin_video_storage_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      begin_activity_export: {
        Args: {
          p_categories: string[]
          p_format?: string
          p_from: string
          p_to: string
        }
        Returns: Json
      }
      block_contact_device: {
        Args: { p_device_id: string; p_reason?: string }
        Returns: undefined
      }
      calc_listing_fee: {
        Args: { p_category: string; p_featured?: boolean }
        Returns: number
      }
      can_create_listing: { Args: { p_profile_id: string }; Returns: boolean }
      can_manage_listing_video: {
        Args: { p_listing_id: string }
        Returns: boolean
      }
      can_set_viewing_fee: { Args: { p_profile_id: string }; Returns: boolean }
      can_upload_listing_video: {
        Args: { p_listing_id: string }
        Returns: boolean
      }
      change_account_type: {
        Args: { p_account_type: string }
        Returns: {
          account_type: string
          account_type_set_at: string
          onboarding_completed: boolean
        }[]
      }
      count_company_activity: {
        Args: { p_categories?: string[]; p_from?: string; p_to?: string }
        Returns: {
          category: string
          n: number
        }[]
      }
      count_my_activity: {
        Args: { p_categories?: string[]; p_from?: string; p_to?: string }
        Returns: {
          category: string
          n: number
        }[]
      }
      current_viewing_fee_policy_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      delete_lister_quick_answer: {
        Args: { p_listing_id: string; p_question_key: string }
        Returns: undefined
      }
      delete_lister_terms: { Args: { p_listing: string }; Returns: undefined }
      delete_listing_atomic: {
        Args: { p_listing_id: string }
        Returns: boolean
      }
      delete_listing_video: { Args: { p_video_id: number }; Returns: Json }
      disable_expired_subscriber_listings: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      effective_seller_id: { Args: Record<PropertyKey, never>; Returns: string }
      email_registered: { Args: { p_email: string }; Returns: boolean }
      expire_overdue_listings: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      expire_overdue_trials: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      finish_activity_export: {
        Args: { p_id: string; p_rows: number }
        Returns: undefined
      }
      get_blocked_devices: {
        Args: Record<PropertyKey, never>
        Returns: {
          blocked_at: string
          blocked_by_name: string
          device_id: string
          reason: string
        }[]
      }
      get_buyer_conversations: {
        Args: { p_pairs: Json }
        Returns: {
          buyer_token: string
          cover_url: string
          last_message: string
          last_message_at: string
          listing_area: string
          listing_id: string
          listing_title: string
          seller_name: string
          unread_count: number
        }[]
      }
      get_company_activity: {
        Args: {
          p_categories?: string[]
          p_cursor?: Json
          p_from?: string
          p_limit?: number
          p_to?: string
        }
        Returns: {
          action: string
          category: string
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          meta: Json
          source: string
          summary: string
        }[]
      }
      get_completed_viewing_fee_feedback: {
        Args: { p_buyer_token: string; p_listing_id: string }
        Returns: {
          fee_at_request: number
          viewing_request_id: string
        }[]
      }
      get_contact_reveal_detail: {
        Args: { p_device_id: string }
        Returns: {
          channel: string
          listing_id: string
          listing_title: string
          revealed_at: string
        }[]
      }
      get_contact_reveal_summary: {
        Args: { p_hours?: number }
        Returns: {
          device_id: string
          is_blocked: boolean
          last_reveal: string
          listings_contacted: number
          reveals: number
        }[]
      }
      get_effective_verification_policy: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_entitlements: { Args: { p_user?: string }; Returns: Json }
      get_invite_by_token: {
        Args: { p_token: string }
        Returns: {
          id: number
          member_email: string
          owner_id: string
          status: string
        }[]
      }
      get_lister_engagements: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_lister_open_slots: {
        Args: { p_from: string; p_handle: string; p_to: string }
        Returns: {
          slot_start: string
          timezone: string
        }[]
      }
      get_lister_page_handle: { Args: { p_lookup: string }; Returns: string }
      get_lister_page_handle_by_slug: {
        Args: { p_slug: string }
        Returns: string
      }
      get_lister_reply_speed: { Args: { p_seller: string }; Returns: Json }
      get_lister_roster: { Args: { p_owner_id: string }; Returns: Json }
      get_lister_social_links: { Args: { p_handle: string }; Returns: Json }
      get_listing_price_drops: {
        Args: { p_listing_ids: string[] }
        Returns: {
          changed_at: string
          listing_id: string
          new_price: number
          old_price: number
        }[]
      }
      get_listing_terms: { Args: { p_listing: string }; Returns: Json }
      get_my_activity: {
        Args: {
          p_categories?: string[]
          p_cursor?: Json
          p_from?: string
          p_limit?: number
          p_to?: string
        }
        Returns: {
          action: string
          category: string
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          meta: Json
          source: string
          summary: string
        }[]
      }
      get_my_listing_viewing_fees: {
        Args: { p_listing_ids: string[] }
        Returns: {
          listing_id: string
          viewing_fee: number
        }[]
      }
      get_my_pricing: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_social_click_totals: {
        Args: Record<PropertyKey, never>
        Returns: {
          clicks: number
          platform: string
        }[]
      }
      get_my_social_links: { Args: Record<PropertyKey, never>; Returns: Json }
      get_public_account_profile: {
        Args: { p_profile_id: string }
        Returns: {
          account_type: string
          bio: string
          company_description: string
          company_logo_url: string
          company_name: string
          company_type: string
          company_website: string
          created_at: string
          full_name: string
          id: string
          identity_verified: boolean
          verified_role: string
        }[]
      }
      get_public_lister_page: { Args: { p_handle: string }; Returns: Json }
      get_public_plan_matrix: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_public_pricing: { Args: { p_role: string }; Returns: Json }
      get_public_profile: {
        Args: { profile_id: string }
        Returns: {
          bio: string
          created_at: string
          full_name: string
          id: string
          role: string
        }[]
      }
      get_public_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_public_storefront_profile: {
        Args: { p_lookup: string }
        Returns: {
          account_type: string
          bio: string
          company_description: string
          company_logo_url: string
          company_name: string
          company_type: string
          company_website: string
          created_at: string
          full_name: string
          id: string
          identity_verified: boolean
          profile_location: string
          public_phone: string
          storefront_available: boolean
          storefront_slug: string
          verified_role: string
        }[]
      }
      get_public_viewing_fees: {
        Args: { p_listing_ids: string[] }
        Returns: {
          listing_id: string
          viewing_fee: number
        }[]
      }
      get_seller_viewing_requests: {
        Args: Record<PropertyKey, never>
        Returns: {
          buyer_name: string
          buyer_phone: string
          created_at: string
          fee_acknowledged: boolean
          fee_at_request: number
          listing_id: string
          listing_title: string
          notes: string
          request_id: string
          request_status: string
          requested_date: string
          requested_time: string
        }[]
      }
      get_sellers_with_stats: {
        Args: { p_limit?: number; p_offset?: number; p_search?: string }
        Returns: {
          created_at: string
          disabled_reason: string
          email: string
          full_name: string
          id: string
          is_disabled: boolean
          listing_count: number
          phone: string
          role: string
          unread_from_seller: number
          verification_status: string
        }[]
      }
      get_sitemap_lister_pages: {
        Args: Record<PropertyKey, never>
        Returns: {
          handle: string
          lastmod: string
        }[]
      }
      get_trial_slots_left: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_unread_reply_reminders: {
        Args: Record<PropertyKey, never>
        Returns: {
          buyer_email: string
          buyer_name: string
          buyer_token: string
          listing_id: string
          listing_title: string
          message_content: string
          message_id: string
        }[]
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_public_lister: { Args: { p_profile_id: string }; Returns: boolean }
      is_seller_suspended: { Args: { seller: string }; Returns: boolean }
      lister_handle_edit_distance: {
        Args: { p_left: string; p_right: string }
        Returns: number
      }
      lister_page_is_visible: {
        Args: { p_profile_id: string }
        Returns: boolean
      }
      listing_coverage: {
        Args: { p_category: string; p_exclude?: string; p_seller: string }
        Returns: string
      }
      listing_poster_role: {
        Args: { p_post_as: string; p_profile: string }
        Returns: string
      }
      log_activity: {
        Args: {
          p_action: string
          p_category: string
          p_entity_id?: string
          p_entity_type?: string
          p_meta?: Json
          p_summary?: string
        }
        Returns: undefined
      }
      mark_all_notifications_read: {
        Args: { p_seller_id: string }
        Returns: number
      }
      mark_engagement_secured: {
        Args: { p_engagement: string; p_listing: string }
        Returns: string
      }
      mark_reminder_sent: { Args: { p_message_id: string }; Returns: undefined }
      mark_thread_read: {
        Args: { p_buyer_token: string; p_listing_id: string }
        Returns: undefined
      }
      mark_ticket_messages_read: {
        Args: { p_session_id: string }
        Returns: number
      }
      mark_unit_available: { Args: { p_unit_id: number }; Returns: number }
      mark_unit_occupied: {
        Args: {
          p_door?: string
          p_floor?: string
          p_position?: string
          p_unit_id: number
        }
        Returns: number
      }
      match_listing_alerts: {
        Args: { p_listing_id: string }
        Returns: undefined
      }
      my_company_activity_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      my_social_edit_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      nk_caller_owns_listing: {
        Args: { p_listing_id: string }
        Returns: boolean
      }
      nk_finalize_engagements: { Args: { p_seller?: string }; Returns: number }
      nk_is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      nk_listing_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      nk_log_activity: {
        Args: {
          p_action: string
          p_actor: string
          p_category: string
          p_entity_id: string
          p_entity_type: string
          p_meta?: Json
          p_summary: string
          p_user: string
        }
        Returns: undefined
      }
      nk_parse_social_link: {
        Args: { p_input: string; p_platform: string }
        Returns: {
          handle: string
          url: string
        }[]
      }
      nk_plan_of: { Args: { p_user: string }; Returns: string }
      nk_plan_unlock: { Args: { p_key: string; p_plan: string }; Returns: Json }
      nk_pricing_json: {
        Args: { p_role: string; p_roles: string[] }
        Returns: Json
      }
      nk_setting_bool: { Args: { p_key: string }; Returns: boolean }
      nk_setting_num: { Args: { p_key: string }; Returns: number }
      nk_terms_label_blocked: { Args: { p_label: string }; Returns: boolean }
      nk_truthy: { Args: { p: Json }; Returns: boolean }
      nk_valid_roles: { Args: { p_roles: string[] }; Returns: boolean }
      nk_video_provider: { Args: { p_url: string }; Returns: string }
      notify_unread_buyer_messages: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      ny_is_seller_or_member: { Args: { p_seller: string }; Returns: boolean }
      plan_price: {
        Args: { p_period: string; p_role: string; p_tier: string }
        Returns: number
      }
      prune_lister_page_analytics: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      purge_activity_events: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      purge_recycle_bin: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      purge_viewing_terms_responses: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      record_lister_page_event: {
        Args: {
          p_event: string
          p_handle: string
          p_listing_id?: string
          p_session_id?: string
          p_source: string
        }
        Returns: boolean
      }
      record_social_click: {
        Args: { p_handle: string; p_platform: string; p_visitor: string }
        Returns: undefined
      }
      request_lister_viewing_slot: {
        Args: {
          p_buyer_name: string
          p_buyer_phone: string
          p_buyer_timezone?: string
          p_fee_acknowledged?: boolean
          p_listing_id: string
          p_note?: string
          p_slot_start: string
          p_source?: string
        }
        Returns: string
      }
      requires_identity:
        | { Args: { p_feature: string }; Returns: boolean }
        | { Args: { p_feature: string; p_profile: string }; Returns: boolean }
      resolve_pricing_role: { Args: { p_roles: string[] }; Returns: string }
      respond_engagement_secured: {
        Args: {
          p_advance?: boolean
          p_buyer_token: string
          p_confirm: boolean
          p_engagement: string
          p_note?: string
        }
        Returns: string
      }
      reveal_seller_contact:
        | {
            Args: {
              p_buyer_token: string
              p_channel: string
              p_device_id: string
              p_listing_id: string
            }
            Returns: string
          }
        | {
            Args: {
              p_channel: string
              p_device_id: string
              p_listing_id: string
            }
            Returns: string
          }
      save_company_profile: {
        Args: {
          p_company_name: string
          p_company_type: string
          p_description?: string
          p_logo_url?: string
          p_registration_number?: string
          p_website?: string
        }
        Returns: undefined
      }
      save_lister_quick_answer: {
        Args: { p_answer: string; p_listing_id: string; p_question_key: string }
        Returns: string
      }
      save_lister_terms: {
        Args: { p_fields: Json; p_listing: string; p_short_text: string }
        Returns: string
      }
      save_listing_video: {
        Args: {
          p_listing_id: string
          p_meta?: Json
          p_source: string
          p_storage_path: string
          p_url: string
        }
        Returns: {
          aspect_ratio: number | null
          created_at: string
          created_by: string | null
          duration_seconds: number | null
          embed_url: string | null
          file_size_bytes: number | null
          height: number | null
          id: number
          listing_id: string
          mime_type: string | null
          orientation: string | null
          position: number
          poster_url: string | null
          provider: string | null
          source: string
          status: string
          storage_path: string | null
          url: string
          width: number | null
        }
        SetofOptions: {
          from: "*"
          to: "listing_videos"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      search_public_listing_ids: {
        Args: {
          p_amenities: string[]
          p_areas: string[]
          p_bedrooms: string
          p_category: string
          p_county: string
          p_frequency: string
          p_furnished: string
          p_include_occupied: boolean
          p_limit: number
          p_lister_filter: string
          p_map_ids: string[]
          p_max_price: number
          p_min_price: number
          p_offset: number
          p_search: string
          p_sort: string
          p_viewing_fee_filter: string
        }
        Returns: {
          listing_id: string
          total_count: number
        }[]
      }
      send_admin_unread_reminders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      set_account_roles: {
        Args: { p_roles: string[] }
        Returns: {
          account_roles: string[]
          account_type: string
          onboarding_completed: boolean
          primary_role: string
        }[]
      }
      set_account_type: {
        Args: { p_account_type: string }
        Returns: {
          account_type: string
          account_type_set_at: string
          onboarding_completed: boolean
        }[]
      }
      set_admin_access: {
        Args: { p_grant: boolean; p_target: string }
        Returns: undefined
      }
      set_lister_handle: { Args: { p_handle: string }; Returns: string }
      set_lister_social_links: { Args: { links: Json }; Returns: Json }
      set_listing_video_ratio: {
        Args: { p_height: number; p_video_id: number; p_width: number }
        Returns: undefined
      }
      set_listing_viewing_fees: {
        Args: { p_listing_ids: string[]; p_viewing_fee: number }
        Returns: number
      }
      set_my_roster_visibility: {
        Args: { p_show: boolean }
        Returns: undefined
      }
      submit_account_type_change_request: {
        Args: { p_account_type: string; p_reason: string }
        Returns: string
      }
      submit_enquiry: {
        Args: {
          p_buyer_token: string
          p_email: string
          p_listing_id: string
          p_message: string
          p_name: string
          p_phone: string
        }
        Returns: Json
      }
      submit_role_verification: {
        Args: { p_applicant_note?: string; p_document_paths: string[] }
        Returns: string
      }
      submit_viewing_fee_feedback: {
        Args: {
          p_buyer_token: string
          p_details?: string
          p_viewing_request_id: string
          p_was_as_listed: boolean
        }
        Returns: undefined
      }
      submit_viewing_terms: {
        Args: {
          p_accepted: boolean
          p_answers: Json
          p_buyer_token: string
          p_request: string
          p_typed_name: string
        }
        Returns: string
      }
      unblock_contact_device: {
        Args: { p_device_id: string }
        Returns: undefined
      }
      unfeature_overdue_listings: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_viewing_request_status: {
        Args: { p_request_id: string; p_status: string }
        Returns: {
          buyer_email: string
          buyer_name: string
          fee_at_request: number
          listing_title: string
          request_status: string
          requested_date: string
          requested_time: string
        }[]
      }
      viewing_fee_lister_can_charge: {
        Args: { p_profile_id: string }
        Returns: boolean
      }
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
