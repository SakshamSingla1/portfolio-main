import { useColors } from "../../utils/theme";
import CreativeHero from "../sections/hero/CreativeHero";
import TemplateShell from "./TemplateShell";
import type { PortfolioTemplateProps } from "./types";

/** Static, low-opacity organic blob fixed behind the whole page — never
 * animated (a prior perpetual-loop decoration caused a real perf regression). */
const PageBlob = ({ style }: { style: React.CSSProperties }) => (
  <div
    className="fixed pointer-events-none"
    style={{ borderRadius: "60% 40% 30% 70% / 60% 30% 70% 40%", filter: "blur(90px)", zIndex: 0, ...style }}
  />
);

/** "Creative" shell: playful, organic, color-forward — blob backdrop, a
 * distinct hero, and generously rounded section "cards" in three tints. */
const CreativeTemplate = (props: PortfolioTemplateProps) => {
  const colors = useColors();
  const bands = ["transparent", `${colors.primary400}0d`, `${colors.accent400}0d`];

  return (
    <TemplateShell
      template={props}
      backdrop={
        <>
          <PageBlob style={{ width: 560, height: 560, top: "10%", left: -220, opacity: 0.14, background: `linear-gradient(135deg, ${colors.primary400}, ${colors.accent400})` }} />
          <PageBlob
            style={{
              width: 620, height: 560, bottom: "5%", right: -240, opacity: 0.12,
              borderRadius: "30% 70% 70% 30% / 30% 30% 70% 70%",
              background: `linear-gradient(135deg, ${colors.accent500}, ${colors.primary400})`,
            }}
          />
        </>
      }
      layered
      hero={<CreativeHero profile={props.profile} socialLinks={props.activeSocialLinks} skills={props.data.skills} />}
      renderSection={(s, i) => (
        <div
          className={`${s.key === "contact" ? "mb-16" : "mb-15"} mx-3 sm:mx-6 rounded-[2rem] overflow-hidden`}
          style={{ background: bands[i % bands.length] }}
        >
          {s.node}
        </div>
      )}
    />
  );
};

export default CreativeTemplate;
