export interface EmailStatus {
  google_connected: boolean;
  microsoft_connected: boolean;
}

export interface EmailOpportunity {
  id: string;
  provider: string;
  company: string | null;
  job_title: string | null;
  job_url: string | null;
  deadline: string | null;
  match_score: number | null;
  status: string;
  created_at: string;
}
