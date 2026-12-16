import { motion } from "framer-motion";
import { useColors } from "../../utils/theme";
import NoirHero from "../sections/hero/NoirHero";
import type { PortfolioTemplateProps } from "./types";
import TemplateShell from "./TemplateShell";

const EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

/** Static film-grain texture (inline SVG noise), fixed over the whole page.
 * Not animated; pointer-events none; very low opacity. */
const GRAIN = `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

/** Chapter marker printed above every section: "03 — Experience" with a
 * hairline that draws itself across when it scrolls into view. */
const Chapter = ({ index, label }: { index: number; label: string }) => {
  const colors = useColors();
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24">
      <div className="flex items-end gap-5">
        <motion.span
          className="font-display font-black leading-none text-6xl sm:text-8xl"
          style={{ WebkitTextStroke: `1px ${colors.neutral600}`, color: "transparent" }}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          {String(index).padStart(2, "0")}
        </motion.span>
        <motion.span
          className="pb-2 sm:pb-3 font-mono text-xs uppercase tracking-[0.3em]"
          style={{ color: colors.neutral300 }}
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, delay: 0.15 }}
        >
          {label}
        </motion.span>
      </div>
      <motion.div
        aria-hidden
        className="mt-5 h-px origin-left"
        style={{ background: `linear-gradient(90deg, ${colors.neutral600}, ${colors.neutral800} 70%, transparent)` }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}
      />
    </div>
  );
};

/** "Noir" shell: near-black, editorial, cinematic. Full-viewport hero, film
 * grain over the page, and each section introduced as a numbered chapter. */
const NoirTemplate = (props: PortfolioTemplateProps) => {
  const colors = useColors();
  const { profile, data, activeSocialLinks } = props;

  return (
    <TemplateShell
      template={props}
      rootStyle={{ background: `color-mix(in srgb, ${colors.neutral900} 55%, #000)` }}
      backdrop={
        <div
          aria-hidden
          className="fixed inset-0 pointer-events-none z-[60] mix-blend-overlay"
          style={{ backgroundImage: GRAIN, opacity: 0.07 }}
        />
      }
      hero={<NoirHero profile={profile} socialLinks={activeSocialLinks} skills={data.skills} />}
      mainClassName="pb-16"
      renderSection={(s, i) => (
        <>
          <Chapter index={i + 1} label={s.label} />
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -80px 0px" }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          >
            {s.node}
          </motion.div>
        </>
      )}
    />
  );
};

export default NoirTemplate;
