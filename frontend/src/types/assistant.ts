export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface RecommendedJob {
  job_id: string;
  job_title: string;
  company: string;
  location: string;
  overall_match: number;
  why_it_matches: string[];
  whats_missing: string[];
}
