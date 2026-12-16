import { Fragment, Suspense, type CSSProperties, type ReactNode } from "react";
import { useColors } from "../../utils/theme";
import Navbar from "../molecules/Navbar/Navbar";
import Footer from "../molecules/Footer/Footer";
import ScrollToTop from "../molecules/ScrollToTop/ScrollToTop";
import { ErrorBoundary } from "../atoms/ErrorBoundary/ErrorBoundary";
import type { PortfolioTemplateProps } from "./types";
import { buildSections, type TemplateSection } from "./sectionList";

interface TemplateShellProps {
  /** The props every template receives from the Index page. */
  template: PortfolioTemplateProps;
  /** The template's own hero. */
  hero: ReactNode;
  /**
   * Frames one section. `index` counts only the sections actually rendered,
   * so templates can alternate background bands by position.
   */
  renderSection: (section: TemplateSection, index: number) => ReactNode;
  /** Merged over the default page surface (neutral900 background, neutral100 text). */
  rootStyle?: CSSProperties;
  /** Page-level decoration rendered first, behind everything (grids, blobs, grain). */
  backdrop?: ReactNode;
  /** Wraps navbar → footer in a `relative z-10` layer so it sits above `backdrop`. */
  layered?: boolean;
  /** Rendered inside the content layer just before the navbar (e.g. Classic's MouseGlow). */
  beforeNavbar?: ReactNode;
  mainClassName?: string;
}

/**
 * The page skeleton every portfolio template shares: surface → navbar → hero →
 * the data-driven sections → footer → scroll-to-top. Templates differ only in
 * their hero and in how each section is framed, so that is all a template file
 * has to describe; section order and show/hide rules live in `buildSections`.
 */
const TemplateShell = ({
  template, hero, renderSection, rootStyle, backdrop, layered = false, beforeNavbar, mainClassName,
}: TemplateShellProps) => {
  const colors = useColors();
  const { profile, navItems, activeSocialLinks } = template;
  const sections = buildSections(template);

  const content = (
    <>
      {beforeNavbar}

      <ErrorBoundary fallback={null} key="navbar">
        <Navbar items={navItems || []} profileName={profile.fullName || ""} logoUrl={profile.logoUrl} userName={profile.userName} />
      </ErrorBoundary>

      <ErrorBoundary fallback={null} key="hero">
        {hero}
      </ErrorBoundary>

      <main className={mainClassName}>
        <Suspense fallback={null}>
          {sections.map((section, index) => (
            <ErrorBoundary fallback={null} key={section.key}>
              <Fragment>{renderSection(section, index)}</Fragment>
            </ErrorBoundary>
          ))}
        </Suspense>
      </main>

      <ErrorBoundary fallback={null} key="footer">
        <Footer profile={profile} socialLinks={activeSocialLinks} />
      </ErrorBoundary>

      <ScrollToTop />
    </>
  );

  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{ background: colors.neutral900, color: colors.neutral100, ...rootStyle }}
    >
      {backdrop}
      {layered ? <div className="relative z-10">{content}</div> : content}
    </div>
  );
};

export default TemplateShell;
