import { Link, useNavigate } from "react-router-dom";
import { LogOut, Sparkles, FileText, Compass, MessageCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import BasicInfoSection from "@/components/profile/BasicInfoSection";
import CrudListSection from "@/components/profile/CrudListSection";
import { educationApi, skillsApi, projectsApi, experienceApi, certificationsApi } from "@/services/api/profileItemsApi";
import { authApi } from "@/services/api/authApi";
import type { FieldConfig } from "@/components/profile/field-config";

const educationFields: FieldConfig[] = [
  { name: "institution", label: "Institution", type: "text", required: true },
  { name: "degree", label: "Degree", type: "text", placeholder: "B.Tech" },
  { name: "branch", label: "Branch", type: "text", placeholder: "Computer Science" },
  { name: "start_year", label: "Start year", type: "number" },
  { name: "graduation_year", label: "Graduation year", type: "number" },
  { name: "cgpa", label: "CGPA", type: "number" },
  { name: "coursework", label: "Coursework", type: "tags", hint: "Comma-separated" },
];

const skillFields: FieldConfig[] = [
  { name: "skill_name", label: "Skill", type: "text", required: true, placeholder: "Python" },
  { name: "category", label: "Category", type: "text", placeholder: "Language, Framework, Tool…" },
  {
    name: "proficiency",
    label: "Proficiency",
    type: "select",
    options: [
      { value: "beginner", label: "Beginner" },
      { value: "intermediate", label: "Intermediate" },
      { value: "advanced", label: "Advanced" },
      { value: "expert", label: "Expert" },
    ],
  },
  { name: "years_experience", label: "Years of experience", type: "number" },
];

const projectFields: FieldConfig[] = [
  { name: "name", label: "Project name", type: "text", required: true },
  { name: "description", label: "Description", type: "textarea" },
  { name: "technologies", label: "Technologies", type: "tags", hint: "Comma-separated" },
  { name: "contribution", label: "Your contribution", type: "textarea" },
  { name: "impact", label: "Impact", type: "textarea", hint: "Metrics if you have them" },
  { name: "github_url", label: "GitHub URL", type: "url" },
  { name: "live_url", label: "Live URL", type: "url" },
];

const experienceFields: FieldConfig[] = [
  { name: "company", label: "Company", type: "text", required: true },
  { name: "role", label: "Role", type: "text", required: true },
  { name: "start_date", label: "Start date", type: "date" },
  { name: "end_date", label: "End date", type: "date", hint: "Leave blank if current" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "technologies", label: "Technologies", type: "tags", hint: "Comma-separated" },
];

const certificationFields: FieldConfig[] = [
  { name: "name", label: "Certification name", type: "text", required: true },
  { name: "issuer", label: "Issuer", type: "text" },
  { name: "issue_date", label: "Issue date", type: "date" },
  { name: "credential_url", label: "Credential URL", type: "url" },
];

export default function Profile() {
  const navigate = useNavigate();

  async function handleSignOut() {
    await authApi.signOut();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <Link to="/profile" className="font-display text-xl text-ink">
            Overture
          </Link>
          <nav className="flex flex-wrap items-center gap-2">
            <Link to="/jobs">
              <Button variant="ghost" size="sm">
                <Compass className="h-4 w-4" /> Recommended
              </Button>
            </Link>
            <Link to="/email-opportunities">
              <Button variant="ghost" size="sm">
                <Mail className="h-4 w-4" /> Email
              </Button>
            </Link>
            <Link to="/assistant">
              <Button variant="ghost" size="sm">
                <MessageCircle className="h-4 w-4" /> Assistant
              </Button>
            </Link>
            <Link to="/resumes">
              <Button variant="outline" size="sm">
                <FileText className="h-4 w-4" /> Your resumes
              </Button>
            </Link>
            <Link to="/analyze-job">
              <Button variant="signal" size="sm">
                <Sparkles className="h-4 w-4" /> Analyze a job
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-6 py-10">
        <div>
          <h1 className="font-display text-2xl text-ink">Your profile</h1>
          <p className="mt-1 text-sm text-ink-500">
            Everything here is only ever added to a resume with your say-so — nothing is invented.
          </p>
        </div>

        <BasicInfoSection />

        <CrudListSection
          title="Education"
          description="Your degrees and coursework."
          queryKey="education"
          api={educationApi}
          fields={educationFields}
          emptyLabel="No education added yet."
          renderItem={(item) => (
            <>
              <p className="font-medium text-ink">{item.institution}</p>
              <p className="text-sm text-ink-500">
                {[item.degree, item.branch].filter(Boolean).join(" · ")}
                {item.graduation_year ? ` · Class of ${item.graduation_year}` : ""}
              </p>
            </>
          )}
        />

        <CrudListSection
          title="Skills"
          description="What you can actually do — used to calculate every job match."
          queryKey="skills"
          api={skillsApi}
          fields={skillFields}
          emptyLabel="No skills added yet."
          renderItem={(item) => (
            <div className="flex items-center gap-2">
              <span className="font-medium text-ink">{item.skill_name}</span>
              {item.proficiency && (
                <span className="rounded-full bg-ink/5 px-2 py-0.5 text-xs text-ink-500">{item.proficiency}</span>
              )}
            </div>
          )}
        />

        <CrudListSection
          title="Projects"
          description="Prioritized and reordered per job — never fabricated."
          queryKey="projects"
          api={projectsApi}
          fields={projectFields}
          emptyLabel="No projects added yet."
          renderItem={(item) => (
            <>
              <p className="font-medium text-ink">{item.name}</p>
              {item.technologies?.length > 0 && (
                <p className="mt-0.5 font-mono text-xs text-ink-300">{item.technologies.join(" · ")}</p>
              )}
            </>
          )}
        />

        <CrudListSection
          title="Experience"
          description="Internships and jobs."
          queryKey="experience"
          api={experienceApi}
          fields={experienceFields}
          emptyLabel="No experience added yet."
          renderItem={(item) => (
            <>
              <p className="font-medium text-ink">
                {item.role} · {item.company}
              </p>
              <p className="text-sm text-ink-500">
                {item.start_date ?? "—"} to {item.end_date ?? "Present"}
              </p>
            </>
          )}
        />

        <CrudListSection
          title="Certifications"
          description="Credentials worth surfacing to recruiters."
          queryKey="certifications"
          api={certificationsApi}
          fields={certificationFields}
          emptyLabel="No certifications added yet."
          renderItem={(item) => (
            <>
              <p className="font-medium text-ink">{item.name}</p>
              <p className="text-sm text-ink-500">{item.issuer}</p>
            </>
          )}
        />
      </main>
    </div>
  );
}
