export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      competitions: {
        Row: {
          url: string;
          data: string;
        };
        Insert: {
          url: string;
          data: string;
        };
        Update: {
          url: string;
          data: string;
        };
        Relationships: [];
      };
      filtersubscriptions: {
        Row: {
          id: string;
          data: string;
        };
        Insert: {
          id: string;
          data: string;
        };
        Update: {
          id: string;
          data: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
