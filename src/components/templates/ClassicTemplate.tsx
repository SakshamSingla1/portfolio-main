import HeroSection from "../sections/HeroSection";
import MouseGlow from "../molecules/MouseGlow/MouseGlow";
import GridBackground from "../molecules/GridBackground/GridBackground";
import TemplateShell from "./TemplateShell";
import type { PortfolioTemplateProps } from "./types";

// The original (and still default) portfolio layout — every existing user
// defaults to CLASSIC. Animated grid backdrop + mouse glow, generous gaps.
const ClassicTemplate = (props: PortfolioTemplateProps) => (
  <TemplateShell
    template={props}
    backdrop={<GridBackground />}
    layered
    beforeNavbar={<MouseGlow />}
    hero={
      <div className="mb-15">
        <HeroSection profile={props.profile} socialLinks={props.activeSocialLinks} skills={props.data.skills} />
      </div>
    }
    mainClassName="px-4"
    renderSection={(s) => <div className={s.key === "contact" ? "mb-40" : "mb-15"}>{s.node}</div>}
  />
);

export default ClassicTemplate;
