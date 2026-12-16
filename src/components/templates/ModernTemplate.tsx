import { useColors } from "../../utils/theme";
import ModernHero from "../sections/hero/ModernHero";
import TemplateShell from "./TemplateShell";
import type { PortfolioTemplateProps } from "./types";

/** "Modern" shell: bold gradient hero, wider vertical rhythm, and a subtle
 * alternating section background wash. */
const ModernTemplate = (props: PortfolioTemplateProps) => {
  const colors = useColors();
  const band = (i: number) => (i % 2 === 0 ? "transparent" : `${colors.neutral800}60`);

  return (
    <TemplateShell
      template={props}
      hero={<ModernHero profile={props.profile} socialLinks={props.activeSocialLinks} skills={props.data.skills} />}
      renderSection={(s, i) => (
        <div className={s.key === "contact" ? "mb-16" : "mb-15"} style={{ background: band(i) }}>
          {s.node}
        </div>
      )}
    />
  );
};

export default ModernTemplate;
