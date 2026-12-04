export interface Education {
  id: string;
  user_id: string;
  institution: string;
  degree: string | null;
  branch: string | null;
  start_year: number | null;
  graduation_year: number | null;
  cgpa: number | null;
  coursework: string[];
  created_at: string;
  updated_at: string;
}
export type EducationInput = Omit<Education, "id" | "user_id" | "created_at" | "updated_at">;

export interface Skill {
  id: string;
  user_id: string;
  skill_name: string;
  category: string | null;
  proficiency: "beginner" | "intermediate" | "advanced" | "expert" | null;
  years_experience: number | null;
  created_at: string;
  updated_at: string;
}
export type SkillInput = Omit<Skill, "id" | "user_id" | "created_at" | "updated_at">;

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  technologies: string[];
  contribution: string | null;
  impact: string | null;
  github_url: string | null;
  live_url: string | null;
  created_at: string;
  updated_at: string;
}
export type ProjectInput = Omit<Project, "id" | "user_id" | "created_at" | "updated_at">;

export interface Experience {
  id: string;
  user_id: string;
  company: string;
  role: string;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  technologies: string[];
  created_at: string;
  updated_at: string;
}
export type ExperienceInput = Omit<Experience, "id" | "user_id" | "created_at" | "updated_at">;

export interface Certification {
  id: string;
  user_id: string;
  name: string;
  issuer: string | null;
  issue_date: string | null;
  credential_url: string | null;
  created_at: string;
  updated_at: string;
}
export type CertificationInput = Omit<Certification, "id" | "user_id" | "created_at" | "updated_at">;
