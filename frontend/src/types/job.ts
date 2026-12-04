export interface JobAnalysis {
  job_title: string;
  company: string;
  location: string;
  employment_type: string;
  required_skills: string[];
  preferred_skills: string[];
  responsibilities: string[];
  education_requirements: string[];
  experience_requirements: string[];
  certifications: string[];
  soft_skills: string[];
  keywords: string[];
}

export interface MatchBreakdown {
  overall_match: number;
  breakdown: {
    skills_match: number;
    project_match: number;
    education_match: number;
    experience_match: number;
    keyword_match: number;
    role_alignment: number;
  };
  matched_required_skills: string[];
  missing_required_skills: string[];
  matched_preferred_skills: string[];
}

export interface SkillGap {
  skill: string;
  status: "strong" | "missing";
  importance: "critical" | "important" | "useful";
  recommendation: string | null;
}

export interface LearningPlanStep {
  day: number;
  focus: string;
}

export interface JobRecord {
  id: string;
  user_id: string;
  url: string | null;
  source: "url" | "pasted" | "uploaded";
  job_title: string;
  company: string;
  location: string;
  employment_type: string;
  description: string | null;
  created_at: string;
  analysis: JobAnalysis;
  match: MatchBreakdown;
  skill_gaps: SkillGap[];
}
