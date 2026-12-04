import { createResourceApi } from "./createResourceApi";
import type { Education, EducationInput } from "@/types/profile";
import type { Skill, SkillInput } from "@/types/profile";
import type { Project, ProjectInput } from "@/types/profile";
import type { Experience, ExperienceInput } from "@/types/profile";
import type { Certification, CertificationInput } from "@/types/profile";

export const educationApi = createResourceApi<Education, EducationInput>("/api/profile/education");
export const skillsApi = createResourceApi<Skill, SkillInput>("/api/profile/skills");
export const projectsApi = createResourceApi<Project, ProjectInput>("/api/profile/projects");
export const experienceApi = createResourceApi<Experience, ExperienceInput>("/api/profile/experience");
export const certificationsApi = createResourceApi<Certification, CertificationInput>("/api/profile/certifications");
