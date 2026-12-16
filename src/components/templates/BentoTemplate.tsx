import { motion } from "framer-motion";
import { useColors } from "../../utils/theme";
import BentoHero from "../sections/hero/BentoHero";
import TemplateShell from "./TemplateShell";
import type { PortfolioTemplateProps } from "./types";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** "Bento" shell: the hero is a grid of tiles, and every section below sits in
 * its own rounded tile that rises into place the first time it scrolls into
 * view, so the whole page reads as one consistent tile system. */
const BentoTemplate = (props: PortfolioTemplateProps) => {
  const colors = useColors();
  const { profile, data, displayExperience, totalProjects, activeSocialLinks } = props;

  return (
    <TemplateShell
      template={props}
      hero={
        <BentoHero
          profile={profile}
          socialLinks={activeSocialLinks}
          skills={data.skills}
          experiences={data.experiences}
          displayExperience={displayExperience}
          totalProjects={totalProjects}
        />
      }
      mainClassName="pb-10"
      renderSection={(s) => (
        <motion.div
          className="max-w-[76rem] mx-auto px-3 sm:px-6 mb-4 sm:mb-5"
          initial={{ opacity: 0, y: 40, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "0px 0px -80px 0px" }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <div
            className="rounded-[2rem] overflow-hidden"
            style={{
              background: `linear-gradient(180deg, ${colors.neutral800}99, ${colors.neutral800}4d)`,
              border: `1px solid ${colors.neutral700}80`,
              boxShadow: `0 1px 0 ${colors.neutral600}25 inset`,
            }}
          >
            {s.node}
          </div>
        </motion.div>
      )}
    />
  );
};

export default BentoTemplate;
