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
      users: {
        Row: {
          id: string
          full_name: string
          gender: 'male' | 'female' | 'other'
          date_of_birth: string
          country: string
          city: string
          religion: string | null
          education: string | null
          relationship_goal: 'dating' | 'marriage'
          bio: string | null
          avatar_url: string | null
          verified: boolean
          is_admin: boolean
          is_banned: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          gender: 'male' | 'female' | 'other'
          date_of_birth: string
          country: string
          city: string
          religion?: string | null
          education?: string | null
          relationship_goal: 'dating' | 'marriage'
          bio?: string | null
          avatar_url?: string | null
          verified?: boolean
          is_admin?: boolean
          is_banned?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          gender?: 'male' | 'female' | 'other'
          date_of_birth?: string
          country?: string
          city?: string
          religion?: string | null
          education?: string | null
          relationship_goal?: 'dating' | 'marriage'
          bio?: string | null
          avatar_url?: string | null
          verified?: boolean
          is_admin?: boolean
          is_banned?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      photos: {
        Row: {
          id: string
          user_id: string
          photo_url: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          photo_url: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          photo_url?: string
          created_at?: string
        }
      }
      likes: {
        Row: {
          id: string
          sender_id: string
          receiver_id: string
          created_at: string
        }
        Insert: {
          id?: string
          sender_id: string
          receiver_id: string
          created_at?: string
        }
        Update: {
          id?: string
          sender_id?: string
          receiver_id?: string
          created_at?: string
        }
      }
      matches: {
        Row: {
          id: string
          user1_id: string
          user2_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user1_id: string
          user2_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user1_id?: string
          user2_id?: string
          created_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          sender_id: string
          receiver_id: string
          message_text: string
          read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          sender_id: string
          receiver_id: string
          message_text: string
          read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          sender_id?: string
          receiver_id?: string
          message_text?: string
          read?: boolean
          created_at?: string
        }
      }
      reports: {
        Row: {
          id: string
          reporter_id: string
          reported_user_id: string
          reason: string
          status: 'pending' | 'reviewed' | 'resolved'
          created_at: string
        }
        Insert: {
          id?: string
          reporter_id: string
          reported_user_id: string
          reason: string
          status?: 'pending' | 'reviewed' | 'resolved'
          created_at?: string
        }
        Update: {
          id?: string
          reporter_id?: string
          reported_user_id?: string
          reason?: string
          status?: 'pending' | 'reviewed' | 'resolved'
          created_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          plan_type: 'free' | 'premium'
          status: 'active' | 'inactive' | 'cancelled'
          started_at: string
          expires_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          plan_type: 'free' | 'premium'
          status: 'active' | 'inactive' | 'cancelled'
          started_at?: string
          expires_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          plan_type?: 'free' | 'premium'
          status?: 'active' | 'inactive' | 'cancelled'
          started_at?: string
          expires_at?: string | null
          created_at?: string
        }
      }
      blocks: {
        Row: {
          id: string
          blocker_id: string
          blocked_id: string
          created_at: string
        }
        Insert: {
          id?: string
          blocker_id: string
          blocked_id: string
          created_at?: string
        }
        Update: {
          id?: string
          blocker_id?: string
          blocked_id?: string
          created_at?: string
        }
      }
      daily_likes: {
        Row: {
          id: string
          user_id: string
          likes_count: number
          date: string
        }
        Insert: {
          id?: string
          user_id: string
          likes_count?: number
          date?: string
        }
        Update: {
          id?: string
          user_id?: string
          likes_count?: number
          date?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
