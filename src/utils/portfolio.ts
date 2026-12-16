import type { ExperienceResponse, ProfileMaster, ProfileRequest } from "./types";
import { Status } from "./types";
import type { PortfolioTemplateProps, VisibleSections } from "../components/templates/types";

/** Total professional experience in years, one decimal ("6.3"). Current or
 * open-ended roles count up to today. */
export const totalExperienceYears = (experiences: ExperienceResponse[] | undefined): string => {
  if (!experiences?.length) return "0";
  const totalMonths = experiences.reduce((acc, exp) => {
    if (!exp.startDate) return acc;
    const start = new Date(exp.startDate);
    const isCurrent = !exp.endDate || exp.employmentStatus === "CURRENT";
    const end = isCurrent ? new Date() : new Date(exp.endDate || "");
    const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    return acc + Math.max(months, 0);
  }, 0);
  return (totalMonths / 12).toFixed(1);
};

/** "Fresher" under a year, otherwise "6.3+ Years". */
export const displayExperience = (years: string): string =>
  Number(years) < 1 ? "Fresher" : `${years}+ Years`;

/**
 * Turns the raw API payload into the props every template receives: only
 * ACTIVE social links / testimonials / achievements / certifications, and one
 * shared set of show/hide-by-data-presence rules, so templates never re-derive
 * them differently.
 */
export const buildTemplateProps = (
  data: ProfileMaster & { profile: ProfileRequest },
  navItems: PortfolioTemplateProps["navItems"],
  experienceLabel: string,
): PortfolioTemplateProps => {
  const profile = data.profile;
  const activeSocialLinks = data.socialLinks.filter((l) => l.status === Status.ACTIVE);
  const activeTestimonials = data.testimonials.filter((t) => t.status === Status.ACTIVE);
  const activeAchievements = data.achievements.filter((a) => a.status === Status.ACTIVE);
  const activeCertifications = data.certifications.filter((c) => c.status === Status.ACTIVE);

  const visibleSections: VisibleSections = {
    about: !!profile.aboutMe,
    services: (data.services?.length ?? 0) > 0,
    skills: data.skills.length > 0,
    experience: data.experiences.length > 0,
    projects: data.projects.length > 0,
    achievements: activeAchievements.length > 0,
    certifications: activeCertifications.length > 0,
    education: data.educations.length > 0,
    testimonials: activeTestimonials.length > 0,
    languages: (data.languages?.length ?? 0) > 0,
    publications: (data.publications?.length ?? 0) > 0,
    github: !!data.githubStats,
  };

  return {
    profile,
    data,
    navItems,
    visibleSections,
    displayExperience: experienceLabel,
    totalProjects: data.projects?.length || 0,
    activeSocialLinks,
    activeTestimonials,
    activeAchievements,
    activeCertifications,
  };
};
