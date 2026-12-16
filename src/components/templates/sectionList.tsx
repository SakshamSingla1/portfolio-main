import { lazy } from "react";
import type { ReactNode } from "react";
import type { PortfolioTemplateProps } from "./types";

const AboutSection = lazy(() => import("../sections/AboutSection"));
const SkillsSection = lazy(() => import("../sections/SkillSection"));
const ExperienceSection = lazy(() => import("../sections/ExperienceSection"));
const ProjectsSection = lazy(() => import("../sections/ProjectSection"));
const AchievementsSection = lazy(() => import("../sections/AchievementSection"));
const CertificationsSection = lazy(() => import("../sections/CertificationSection"));
const EducationSection = lazy(() => import("../sections/EducationSection"));
const TestimonialsSection = lazy(() => import("../sections/TestimonialSection"));
const ContactSection = lazy(() => import("../sections/ContactSection"));
const GitHubSection = lazy(() => import("../sections/GitHubSection"));
const LanguagesSection = lazy(() => import("../sections/LanguagesSection"));
const ServicesSection = lazy(() => import("../sections/ServicesSection"));
const PublicationsSection = lazy(() => import("../sections/PublicationsSection"));

export interface TemplateSection {
  key: string;
  /** Short human label, used by templates that print chapter markers. */
  label: string;
  node: ReactNode;
}

/** The ordered list of sections a template should render, already filtered by
 * the shared data-presence rules (visibleSections). Newer templates (Bento,
 * Noir) only decide how to *frame* each entry, so the section order and the
 * show/hide rules stay identical to every other template by construction. */
export const buildSections = ({
  profile, data, visibleSections, displayExperience, totalProjects,
  activeTestimonials, activeAchievements, activeCertifications,
}: PortfolioTemplateProps): TemplateSection[] => {
  const list: (TemplateSection | false)[] = [
    visibleSections.about && {
      key: "about",
      label: "About",
      node: (
        <AboutSection
          profile={profile}
          totalExp={{ value: displayExperience, label: displayExperience === "Fresher" ? "" : "Years of Experience" }}
          totalProjects={{ value: `${totalProjects}+`, label: "Projects Shipped" }}
        />
      ),
    },
    visibleSections.services && { key: "services", label: "Services", node: <ServicesSection services={data.services} /> },
    visibleSections.skills && { key: "skills", label: "Skills", node: <SkillsSection skills={data.skills} /> },
    visibleSections.experience && { key: "experience", label: "Experience", node: <ExperienceSection experiences={data.experiences} /> },
    visibleSections.projects && { key: "projects", label: "Selected work", node: <ProjectsSection projects={data.projects} /> },
    visibleSections.achievements && { key: "achievements", label: "Achievements", node: <AchievementsSection achievements={activeAchievements} /> },
    visibleSections.certifications && { key: "certifications", label: "Certifications", node: <CertificationsSection certifications={activeCertifications} /> },
    visibleSections.education && { key: "education", label: "Education", node: <EducationSection educations={data.educations} /> },
    visibleSections.testimonials && { key: "testimonials", label: "Kind words", node: <TestimonialsSection testimonials={activeTestimonials} /> },
    visibleSections.languages && { key: "languages", label: "Languages", node: <LanguagesSection languages={data.languages} /> },
    visibleSections.publications && { key: "publications", label: "Writing", node: <PublicationsSection publications={data.publications} /> },
    visibleSections.github && !!data.githubStats && {
      key: "open-source",
      label: "Open source",
      node: <GitHubSection githubStats={data.githubStats!} githubRepos={data.githubRepos ?? []} />,
    },
    { key: "contact", label: "Contact", node: <ContactSection profile={profile} /> },
  ];
  return list.filter((s): s is TemplateSection => !!s);
};
