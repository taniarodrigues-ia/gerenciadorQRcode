export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      links: {
        Row: {
          id: string;
          slug: string;
          title: string | null;
          destination_url: string;
          created_at: string;
          expires_at: string | null;
          is_active: boolean;
          inactive_destination_url: string | null;
          expired_destination_url: string | null;
          click_count: number;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string | null;
          destination_url: string;
          created_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
          inactive_destination_url?: string | null;
          expired_destination_url?: string | null;
          click_count?: number;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          destination_url?: string;
          created_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
          inactive_destination_url?: string | null;
          expired_destination_url?: string | null;
          click_count?: number;
        };
        Relationships: [];
      };
      tags: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      link_tags: {
        Row: {
          link_id: string;
          tag_id: string;
          created_at: string;
        };
        Insert: {
          link_id: string;
          tag_id: string;
          created_at?: string;
        };
        Update: {
          link_id?: string;
          tag_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "link_tags_link_id_fkey";
            columns: ["link_id"];
            isOneToOne: false;
            referencedRelation: "links";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "link_tags_tag_id_fkey";
            columns: ["tag_id"];
            isOneToOne: false;
            referencedRelation: "tags";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      increment_link_click: {
        Args: { p_slug: string };
        Returns: undefined;
      };
      dashboard_total_clicks: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      dashboard_links_created_daily: {
        Args: { p_days?: number };
        Returns: { day: string; link_count: number }[];
      };
      dashboard_filtered_stats: {
        Args: {
          p_days?: number;
          p_filter_days?: string[] | null;
          p_statuses?: string[] | null;
          p_tag_ids?: string[] | null;
          p_tags_limit?: number;
          p_recent_limit?: number;
        };
        Returns: Json;
      };
      dashboard_top_tags: {
        Args: { p_limit?: number };
        Returns: { tag_name: string; link_count: number }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Link = Database["public"]["Tables"]["links"]["Row"];
export type Tag = Database["public"]["Tables"]["tags"]["Row"];
