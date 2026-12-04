export interface ProjectBlock {
  name: string;
  technologies: string[];
  github_url: string | null;
  live_url: string | null;
  bullets: string[];
}

export interface ExperienceBlock {
  company: string;
  role: string;
  start_date: string | null;
  end_date: string | null;
  technologies: string[];
  bullets: string[];
}

export interface EducationBlock {
  institution: string;
  degree: string;
  branch: string;
  graduation_year: number | null;
  cgpa: number | null;
}

export interface CertificationBlock {
  name: string;
  issuer: string;
  issue_date: string | null;
}

export interface ResumeContent {
  full_name: string;
  email: string;
  phone: string;
  location: string;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  summary: string;
  skills: string[];
  education: EducationBlock[];
  projects: ProjectBlock[];
  experience: ExperienceBlock[];
  certifications: CertificationBlock[];
}

export interface ATSScore {
  score: number;
  breakdown: Record<string, number>;
  weights: Record<string, number>;
}

export interface Resume {
  id: string;
  user_id: string;
  job_id: string;
  title: string;
  content: ResumeContent;
  ats_score: ATSScore;
  version: number;
  created_at: string;
  updated_at: string;
}

export type ImproveAction = "improve" | "shorten" | "impactful" | "add_metrics" | "rewrite";
