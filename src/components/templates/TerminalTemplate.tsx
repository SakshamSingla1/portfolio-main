import { useColors } from "../../utils/theme";
import TerminalHero from "../sections/hero/TerminalHero";
import TemplateShell from "./TemplateShell";
import type { PortfolioTemplateProps } from "./types";

/** Code-comment label printed above each section, in addition to the
 * heading the section itself renders. Fixed per section key. */
const COMMENTS: Record<string, string> = {
  about: "// About",
  services: "// Services",
  skills: "/* Skills */",
  experience: "// Experience",
  projects: "/* Projects */",
  achievements: "// Achievements",
  certifications: "/* Certifications */",
  education: "// Education",
  testimonials: "/* Testimonials */",
  languages: "// Languages",
  publications: "/* Publications */",
  "open-source": "// Open Source",
  contact: "/* Contact */",
};

/** "Terminal" shell: developer/IDE-themed — terminal-window hero, a
 * code-comment label above each section, and a static dot-grid/scanline
 * texture over the whole page for a CRT feel. */
const TerminalTemplate = (props: PortfolioTemplateProps) => {
  const colors = useColors();
  const band = (i: number) => (i % 2 === 0 ? "transparent" : `${colors.neutral800}40`);

  return (
    <TemplateShell
      template={props}
      rootStyle={{
        backgroundImage:
          `repeating-linear-gradient(0deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 3px),` +
          `radial-gradient(${colors.neutral700}30 1px, transparent 1px)`,
        backgroundSize: "auto, 22px 22px",
      }}
      hero={<TerminalHero profile={props.profile} socialLinks={props.activeSocialLinks} skills={props.data.skills} />}
      renderSection={(s, i) => (
        <div className={s.key === "contact" ? "mb-16" : "mb-15"} style={{ background: band(i) }}>
          <div className="section-container pt-10">
            <span className="font-mono text-xs sm:text-sm select-none" style={{ color: `${colors.neutral500}90` }}>
              {COMMENTS[s.key]}
            </span>
          </div>
          {s.node}
        </div>
      )}
    />
  );
};

export default TerminalTemplate;
