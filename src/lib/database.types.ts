export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          phone: string | null
          location: string | null
          latitude: number | null
          longitude: number | null
          is_admin: boolean
          notification_preferences: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          phone?: string | null
          location?: string | null
          latitude?: number | null
          longitude?: number | null
          is_admin?: boolean
          notification_preferences?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          phone?: string | null
          location?: string | null
          latitude?: number | null
          longitude?: number | null
          is_admin?: boolean
          notification_preferences?: Json
          created_at?: string
          updated_at?: string
        }
      }
      disaster_alerts: {
        Row: {
          id: string
          title: string
          description: string
          severity: 'info' | 'warning' | 'severe' | 'critical'
          disaster_type: string
          location: string
          latitude: number
          longitude: number
          radius_km: number
          status: 'active' | 'expired' | 'resolved'
          issued_by: string | null
          issued_at: string
          expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          severity: 'info' | 'warning' | 'severe' | 'critical'
          disaster_type: string
          location: string
          latitude: number
          longitude: number
          radius_km?: number
          status?: 'active' | 'expired' | 'resolved'
          issued_by?: string | null
          issued_at?: string
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          severity?: 'info' | 'warning' | 'severe' | 'critical'
          disaster_type?: string
          location?: string
          latitude?: number
          longitude?: number
          radius_km?: number
          status?: 'active' | 'expired' | 'resolved'
          issued_by?: string | null
          issued_at?: string
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      alert_subscriptions: {
        Row: {
          id: string
          user_id: string
          disaster_type: string
          location: string
          latitude: number
          longitude: number
          radius_km: number
          active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          disaster_type: string
          location: string
          latitude: number
          longitude: number
          radius_km?: number
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          disaster_type?: string
          location?: string
          latitude?: number
          longitude?: number
          radius_km?: number
          active?: boolean
          created_at?: string
        }
      }
      alert_notifications: {
        Row: {
          id: string
          alert_id: string
          user_id: string
          read: boolean
          notified_at: string
          created_at: string
        }
        Insert: {
          id?: string
          alert_id: string
          user_id: string
          read?: boolean
          notified_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          alert_id?: string
          user_id?: string
          read?: boolean
          notified_at?: string
          created_at?: string
        }
      }
    }
  }
}
