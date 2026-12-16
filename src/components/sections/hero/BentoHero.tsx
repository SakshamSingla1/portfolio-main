import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { MapPin, Download, ArrowUpRight, Briefcase, Sparkles } from "lucide-react";
import { TypewriterText } from "../../molecules/TypewriterText/TypewriterText";
import { useColors, type Colors } from "../../../utils/theme";
import type { ExperienceResponse, ProfileRequest, SkillResponse, SocialLinkResponse } from "../../../utils/types";
import { getSocialIcon } from "../../../utils/socialIcons";
import { usePublicResumeService } from "../../../services/usePublicResumeService";
import { getOptimizedImageUrl } from "../../../utils/helper";
import SafeImage from "../../atoms/SafeImage/SafeImage";

interface Props {
  profile: ProfileRequest;
  socialLinks: SocialLinkResponse[];
  skills?: SkillResponse[];
  experiences?: ExperienceResponse[];
  displayExperience: string;
  totalProjects: number;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const grid = { hidden: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } };
const tileIn = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: EASE } },
};

/** A bento tile with a soft spotlight that follows the cursor (CSS variables
 * updated on mousemove; no re-render). */
const Tile = ({
  className = "", children, colors, style,
}: { className?: string; children: React.ReactNode; colors: Colors; style?: React.CSSProperties }) => {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <motion.div
      ref={ref}
      variants={tileIn}
      onMouseMove={onMove}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25, ease: EASE }}
      className={`group relative overflow-hidden rounded-[1.75rem] ${className}`}
      style={{
        background: `linear-gradient(180deg, ${colors.neutral800}cc, ${colors.neutral800}80)`,
        border: `1px solid ${colors.neutral700}90`,
        boxShadow: `0 1px 0 ${colors.neutral600}30 inset, 0 30px 60px -40px #000`,
        ...style,
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), ${colors.primary400}1f, transparent 45%)` }}
      />
      <div className="relative h-full">{children}</div>
    </motion.div>
  );
};

/** Counts up once when it first scrolls into view. */
const CountUp = ({ to, suffix = "" }: { to: number; suffix?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce || to <= 0) { setN(to); return; }
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1200);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, reduce]);
  return <span ref={ref}>{n}{suffix}</span>;
};

const Label = ({ children, colors }: { children: React.ReactNode; colors: Colors }) => (
  <div className="text-[10px] font-mono uppercase tracking-[0.22em]" style={{ color: colors.neutral400 }}>
    {children}
  </div>
);

/** "Bento" hero: the intro is a grid of tiles (identity, portrait, stats,
 * location, current role, socials, tech strip) instead of a single banner. */
const BentoHero = ({ profile, socialLinks, skills = [], experiences = [], displayExperience, totalProjects }: Props) => {
  const colors = useColors();
  const reduce = useReducedMotion();
  const publicResumeService = usePublicResumeService();

  const current =
    experiences.find((e) => (e.employmentStatus || "").toUpperCase() === "CURRENT") ?? experiences[0];
  const years = parseInt(displayExperience, 10);
  const marquee = skills.filter((s) => s.logoName).slice(0, 16);

  return (
    <section id="hero" className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(${colors.neutral700}25 1px, transparent 1px), linear-gradient(90deg, ${colors.neutral700}25 1px, transparent 1px)`,
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at 50% 0%, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 0%, black 30%, transparent 75%)",
        }}
      />
      <div
        aria-hidden
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full blur-3xl"
        style={{ background: `radial-gradient(closest-side, ${colors.primary500}30, transparent)` }}
      />

      <motion.div
        variants={grid}
        initial="hidden"
        animate="visible"
        className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-16 lg:pt-32 grid grid-cols-2 lg:grid-cols-12 auto-rows-[minmax(120px,auto)] gap-3 sm:gap-4"
      >
        {/* Identity */}
        <Tile colors={colors} className="col-span-2 lg:col-span-7 lg:row-span-2 p-6 sm:p-9 flex flex-col justify-between">
          <div>
            {profile.availableForWork && (
              <div
                className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold mb-6"
                style={{ background: `${colors.success500}18`, color: colors.success400, border: `1px solid ${colors.success500}40` }}
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping" style={{ background: colors.success400 }} />
                  <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: colors.success400 }} />
                </span>
                {profile.availabilityNote || "Available for new projects"}
              </div>
            )}
            <p className="font-mono text-xs uppercase tracking-[0.3em] mb-3" style={{ color: colors.primary300 }}>
              Hello, I'm
            </p>
            {/* Plain h1 (no entrance animation) so the LCP text paints immediately. */}
            <h1
              className="font-display font-black leading-[0.95] text-5xl sm:text-6xl xl:text-7xl"
              style={{
                backgroundImage: `linear-gradient(180deg, #fff 30%, ${colors.neutral300})`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {profile.fullName}
            </h1>
            {profile.title && (
              <div className="mt-4 text-lg sm:text-xl h-8" style={{ color: colors.neutral200 }}>
                <TypewriterText words={[profile.title]} colors={colors} />
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 mt-8">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              style={{ background: `linear-gradient(135deg, ${colors.primary500}, ${colors.accent500})`, color: "#fff", boxShadow: `0 12px 30px -10px ${colors.primary500}` }}
            >
              Let's work together <ArrowUpRight size={16} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => window.open(publicResumeService.getDownloadResumeUrl(profile.userName), "_blank")}
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              style={{ border: `1px solid ${colors.neutral600}`, color: colors.neutral100, background: `${colors.neutral700}40` }}
            >
              <Download size={16} /> Resume
            </motion.button>
          </div>
        </Tile>

        {/* Portrait */}
        <Tile colors={colors} className="col-span-2 lg:col-span-5 lg:row-span-2 min-h-[320px]">
          {profile.profileImageUrl ? (
            <>
              <motion.div
                className="absolute inset-0"
                initial={{ scale: 1.12 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.4, ease: EASE }}
              >
                <SafeImage
                  src={getOptimizedImageUrl(profile.profileImageUrl, { width: 600 })}
                  alt={profile.fullName}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  fetchPriority="high"
                  loading="eager"
                />
              </motion.div>
              <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 45%, ${colors.neutral900}e6)` }} />
            </>
          ) : (
            <div
              className="absolute inset-0 flex items-center justify-center font-display font-black text-8xl"
              style={{ background: `linear-gradient(135deg, ${colors.primary600}, ${colors.accent600})`, color: "#ffffff30" }}
            >
              {(profile.fullName || "?").split(" ").map((w) => w[0]).join("").slice(0, 2)}
            </div>
          )}
          {profile.title && (
            <div className="absolute left-5 right-5 bottom-5 flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-[0.2em]" style={{ color: "#ffffffcc" }}>
                {profile.userName ? `@${profile.userName}` : ""}
              </span>
              <Sparkles size={18} color="#ffffffcc" />
            </div>
          )}
        </Tile>

        {/* Stats */}
        <Tile colors={colors} className="col-span-1 lg:col-span-3 p-5 sm:p-6 flex flex-col justify-between">
          <Label colors={colors}>Experience</Label>
          <div className="font-display font-black text-4xl sm:text-5xl mt-3" style={{ color: colors.neutral50 }}>
            {Number.isFinite(years) ? <CountUp to={years} suffix="+" /> : displayExperience}
          </div>
          <div className="text-xs mt-1" style={{ color: colors.neutral400 }}>
            {Number.isFinite(years) ? "years building" : "and eager to build"}
          </div>
        </Tile>

        <Tile colors={colors} className="col-span-1 lg:col-span-3 p-5 sm:p-6 flex flex-col justify-between">
          <Label colors={colors}>Projects</Label>
          <div
            className="font-display font-black text-4xl sm:text-5xl mt-3"
            style={{ backgroundImage: `linear-gradient(135deg, ${colors.primary300}, ${colors.accent300})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}
          >
            <CountUp to={totalProjects} suffix="+" />
          </div>
          <div className="text-xs mt-1" style={{ color: colors.neutral400 }}>shipped & showcased</div>
        </Tile>

        {/* Current role */}
        <Tile colors={colors} className="col-span-2 lg:col-span-3 p-5 sm:p-6 flex flex-col justify-between">
          <Label colors={colors}>{current && (current.employmentStatus || "").toUpperCase() === "CURRENT" ? "Currently" : "Most recently"}</Label>
          {current ? (
            <div className="mt-3">
              <div className="flex items-center gap-2 font-semibold" style={{ color: colors.neutral50 }}>
                <Briefcase size={16} style={{ color: colors.primary300 }} />
                <span className="truncate">{current.companyName}</span>
              </div>
              <div className="text-sm mt-1 truncate" style={{ color: colors.neutral400 }}>{current.jobTitle}</div>
            </div>
          ) : (
            <div className="mt-3 text-sm" style={{ color: colors.neutral400 }}>Open to opportunities</div>
          )}
        </Tile>

        <Tile colors={colors} className="col-span-2 lg:col-span-3 p-5 sm:p-6 flex flex-col justify-between">
          <Label colors={colors}>Based in</Label>
          <div className="mt-3 flex items-center gap-2 font-semibold" style={{ color: colors.neutral50 }}>
            <MapPin size={16} style={{ color: colors.accent300 }} />
            <span className="truncate">{profile.location || "Remote"}</span>
          </div>
          <div className="text-sm mt-1" style={{ color: colors.neutral400 }}>Working worldwide</div>
        </Tile>

        {/* Tech marquee */}
        {marquee.length > 0 && (
          <Tile colors={colors} className="col-span-2 lg:col-span-8 py-6 flex flex-col justify-center">
            <div className="px-6 mb-4"><Label colors={colors}>Toolbox</Label></div>
            <div
              className="relative overflow-hidden"
              style={{
                maskImage: "linear-gradient(90deg, transparent, black 10%, black 90%, transparent)",
                WebkitMaskImage: "linear-gradient(90deg, transparent, black 10%, black 90%, transparent)",
              }}
            >
              <motion.div
                className="flex gap-3 w-max"
                animate={reduce ? undefined : { x: ["0%", "-50%"] }}
                transition={{ duration: Math.max(18, marquee.length * 2.2), ease: "linear", repeat: Infinity }}
              >
                {[...marquee, ...marquee].map((s, i) => (
                  <div
                    key={`${s.id}-${i}`}
                    className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm whitespace-nowrap"
                    style={{ background: `${colors.neutral700}55`, border: `1px solid ${colors.neutral600}60`, color: colors.neutral200 }}
                    aria-hidden={i >= marquee.length}
                  >
                    {s.logoUrl && <img src={s.logoUrl} alt="" className="w-5 h-5 object-contain" loading="lazy" />}
                    {s.logoName}
                  </div>
                ))}
              </motion.div>
            </div>
          </Tile>
        )}

        {/* Socials */}
        {socialLinks.length > 0 && (
          <Tile colors={colors} className={`col-span-2 ${marquee.length > 0 ? "lg:col-span-4" : "lg:col-span-12"} p-5 sm:p-6 flex flex-col justify-between`}>
            <Label colors={colors}>Elsewhere</Label>
            <div className="flex flex-wrap gap-2.5 mt-4">
              {socialLinks.map((link) => (
                <motion.a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit my ${link.platform} profile`}
                  whileHover={{ y: -3, scale: 1.06 }}
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-lg"
                  style={{ background: `${colors.neutral700}60`, border: `1px solid ${colors.neutral600}70`, color: colors.neutral100 }}
                >
                  {getSocialIcon(link.platform)}
                </motion.a>
              ))}
            </div>
          </Tile>
        )}
      </motion.div>
    </section>
  );
};

export default BentoHero;
