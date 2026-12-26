export type CitizenProfile = {
  user_id: string;
  citizen_identifier: string;
  display_name: string;
  registered_at: string;
  level: number;
  clearance: number;
  roles: string[];
};

export type CitizenOrientationProgress = {
  user_id: string;
  status: 'not_started' | 'in_progress' | 'completed';
  assessment_version: string | null;
  started_at: string | null;
  completed_at: string | null;
};

export type Database = {
  public: {
    Tables: {
      citizen_profiles: {
        Row: CitizenProfile;
        Insert: {
          user_id: string;
          display_name: string;
          citizen_identifier?: string;
          registered_at?: string;
          level?: number;
          clearance?: number;
          roles?: string[];
        };
        Update: {
          user_id?: never;
          citizen_identifier?: never;
          display_name?: never;
          registered_at?: never;
          level?: never;
          clearance?: never;
          roles?: never;
        };
        Relationships: [];
      };
      citizen_orientation_progress: {
        Row: CitizenOrientationProgress;
        Insert: {
          user_id: string;
          status?: CitizenOrientationProgress['status'];
          assessment_version?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
        };
        Update: {
          user_id?: never;
          status?: never;
          assessment_version?: never;
          started_at?: never;
          completed_at?: never;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
