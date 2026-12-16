import { useColors } from "../../utils/theme";
import BoldHero from "../sections/hero/BoldHero";
import TemplateShell from "./TemplateShell";
import type { PortfolioTemplateProps } from "./types";

/** "Bold" shell: editorial split-screen hero plus punchy, high-contrast
 * alternating panels — solid primary poster bands against the base dark
 * neutral, so sections read as distinct printed panels. */
const BoldTemplate = (props: PortfolioTemplateProps) => {
  const colors = useColors();
  const band = (i: number) => (i % 2 === 0 ? colors.neutral900 : `${colors.primary900}E6`);

  return (
    <TemplateShell
      template={props}
      hero={<BoldHero profile={props.profile} socialLinks={props.activeSocialLinks} />}
      renderSection={(s, i) => (
        <div className={s.key === "contact" ? "mb-16" : "mb-15"} style={{ background: band(i) }}>
          {s.node}
        </div>
      )}
    />
  );
};

export default BoldTemplate;
