import { useColors } from "../../utils/theme";
import MinimalHero from "../sections/hero/MinimalHero";
import TemplateShell from "./TemplateShell";
import type { PortfolioTemplateProps } from "./types";

/** "Minimal" shell: typography-first hero, no background effects, tighter
 * vertical rhythm, and a plain hairline divider between sections. */
const MinimalTemplate = (props: PortfolioTemplateProps) => {
  const colors = useColors();
  const divider = <div style={{ height: 1, background: colors.neutral800, maxWidth: 1100, margin: "0 auto" }} />;

  return (
    <TemplateShell
      template={props}
      hero={<MinimalHero profile={props.profile} socialLinks={props.activeSocialLinks} />}
      mainClassName="px-4"
      renderSection={(s) =>
        s.key === "contact" ? (
          <div className="py-20 mb-16">{s.node}</div>
        ) : (
          <>
            <div className="py-14">{s.node}</div>
            {divider}
          </>
        )
      }
    />
  );
};

export default MinimalTemplate;
