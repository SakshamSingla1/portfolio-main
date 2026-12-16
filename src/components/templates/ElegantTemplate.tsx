import { useColors } from "../../utils/theme";
import ElegantHero from "../sections/hero/ElegantHero";
import TemplateShell from "./TemplateShell";
import type { PortfolioTemplateProps } from "./types";

/** "Elegant" shell: one continuous calm surface (no bands), generous
 * vertical rhythm, and a thin accent-tinted hairline between sections. */
const ElegantTemplate = (props: PortfolioTemplateProps) => {
  const colors = useColors();
  const divider = (
    <div className="flex justify-center">
      <div style={{ height: 1, width: 120, background: colors.accent400, opacity: 0.35 }} />
    </div>
  );

  return (
    <TemplateShell
      template={props}
      hero={<ElegantHero profile={props.profile} socialLinks={props.activeSocialLinks} />}
      mainClassName="px-4"
      renderSection={(s) =>
        s.key === "contact" ? (
          <div className="py-24 mb-16">{s.node}</div>
        ) : (
          <>
            <div className="py-20">{s.node}</div>
            {divider}
          </>
        )
      }
    />
  );
};

export default ElegantTemplate;
