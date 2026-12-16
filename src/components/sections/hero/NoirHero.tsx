import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, Download } from "lucide-react";
import { useColors } from "../../../utils/theme";
import type { ProfileRequest, SkillResponse, SocialLinkResponse } from "../../../utils/types";
import { getSocialIcon } from "../../../utils/socialIcons";
import { usePublicResumeService } from "../../../services/usePublicResumeService";
import { getOptimizedImageUrl } from "../../../utils/helper";
import SafeImage from "../../atoms/SafeImage/SafeImage";

interface Props {
  profile: ProfileRequest;
  socialLinks: SocialLinkResponse[];
  skills?: SkillResponse[];
}

const EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** "Noir" hero: full-viewport, cinematic. The name is painted immediately (good
 * for LCP) and a coloured curtain per word slides away to reveal it, then a
 * grayscale portrait drifts with scroll and an oversized outlined ticker of
 * skills runs along the bottom edge. */
const NoirHero = ({ profile, socialLinks, skills = [] }: Props) => {
  const colors = useColors();
  const reduce = useReducedMotion();
  const publicResumeService = usePublicResumeService();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const portraitY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const nameY = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);

  const words = (profile.fullName || "").trim().split(/\s+/).filter(Boolean);
  const ticker = skills.map((s) => s.logoName).filter(Boolean).slice(0, 14);
  const year = new Date().getFullYear();

  const onMove = (e: React.MouseEvent) => {
    const el = sectionRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--sx", `${e.clientX - r.left}px`);
    el.style.setProperty("--sy", `${e.clientY - r.top}px`);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onMouseMove={onMove}
      className="relative overflow-hidden min-h-[80svh] lg:min-h-[100svh] flex flex-col"
    >
      {/* cursor spotlight */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(600px circle at var(--sx, 70%) var(--sy, 30%), ${colors.primary500}1c, transparent 60%)` }}
      />

      {/* top meta rail */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.2 }}
        className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-28 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.25em]"
        style={{ color: colors.neutral400 }}
      >
        <span>Portfolio &mdash; &copy;{year}</span>
        <span className="hidden sm:inline">{profile.location}</span>
      </motion.div>
      <motion.div
        aria-hidden
        className="relative z-10 max-w-7xl w-[calc(100%-2.5rem)] sm:w-[calc(100%-4rem)] mx-auto mt-4 h-px origin-left"
        style={{ background: colors.neutral700 }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.3 }}
      />

      <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 items-end pt-12 pb-10">
        <motion.div className="lg:col-span-8" style={reduce ? undefined : { y: nameY }}>
          {profile.profileImageUrl && (
            <motion.div
              className="lg:hidden mb-8 w-24 h-28 rounded-t-full rounded-b-2xl overflow-hidden"
              initial={{ opacity: 0, clipPath: "inset(100% 0 0 0)" }}
              animate={{ opacity: 1, clipPath: "inset(0% 0 0 0)" }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}
            >
              <SafeImage
                src={getOptimizedImageUrl(profile.profileImageUrl, { width: 700 })}
                alt=""
                className="w-full h-full object-cover grayscale contrast-125"
                loading="eager"
              />
            </motion.div>
          )}
          {profile.title && (
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.9 }}
              className="font-mono text-xs sm:text-sm uppercase tracking-[0.3em] mb-6"
              style={{ color: colors.primary300 }}
            >
              {profile.title}
            </motion.p>
          )}

          <h1 className="font-display font-black uppercase leading-[0.86] tracking-[-0.04em] text-[16vw] sm:text-[12vw] lg:text-[9.5vw] xl:text-[8.6rem]" style={{ color: colors.neutral50 }}>
            {words.map((w, i) => (
              <span key={i} className="relative inline-block mr-[0.18em] overflow-hidden align-bottom">
                {i === words.length - 1 ? (
                  <span
                    style={{
                      backgroundImage: `linear-gradient(100deg, ${colors.neutral50} 20%, ${colors.primary300} 60%, ${colors.accent300})`,
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }}
                  >
                    {w}
                  </span>
                ) : (
                  w
                )}
                {/* curtain: text underneath is already painted, this just wipes off */}
                <motion.span
                  aria-hidden
                  className="absolute inset-0 origin-right"
                  style={{ background: i % 2 === 0 ? colors.primary500 : colors.accent500 }}
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.25 + i * 0.12 }}
                />
              </span>
            ))}
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 1.1 }}
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4"
          >
            <button
              onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
              className="group inline-flex items-center gap-3 text-base sm:text-lg font-semibold"
              style={{ color: colors.neutral50 }}
            >
              <span className="relative">
                Start a conversation
                <span
                  className="absolute left-0 -bottom-1 h-px w-full origin-left scale-x-100 transition-transform duration-500 group-hover:scale-x-0"
                  style={{ background: colors.neutral50 }}
                />
              </span>
              <span
                className="w-10 h-10 rounded-full flex items-center justify-center transition-transform duration-500 group-hover:rotate-[-45deg]"
                style={{ background: colors.neutral50, color: colors.neutral900 }}
              >
                <ArrowDownRight size={18} />
              </span>
            </button>
            <button
              onClick={() => window.open(publicResumeService.getDownloadResumeUrl(profile.userName), "_blank")}
              className="inline-flex items-center gap-2 text-sm font-mono uppercase tracking-[0.2em] transition-opacity hover:opacity-70"
              style={{ color: colors.neutral300 }}
            >
              <Download size={14} /> Resume
            </button>
            {profile.availableForWork && (
              <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em]" style={{ color: colors.success400 }}>
                <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: colors.success400 }} />
                Available
              </span>
            )}
          </motion.div>

          {socialLinks.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.35 }}
              className="mt-8 flex gap-5"
            >
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit my ${link.platform} profile`}
                  className="text-xl transition-all duration-300 hover:-translate-y-1"
                  style={{ color: colors.neutral400 }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = colors.neutral50)}
                  onMouseLeave={(e) => (e.currentTarget.style.color = colors.neutral400)}
                >
                  {getSocialIcon(link.platform)}
                </a>
              ))}
            </motion.div>
          )}
        </motion.div>

        {profile.profileImageUrl && (
          <motion.div
            className="lg:col-span-4 hidden lg:block"
            initial={{ opacity: 0, clipPath: "inset(100% 0 0 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0 0 0)" }}
            transition={{ duration: 1.3, ease: EASE, delay: 0.5 }}
          >
            <motion.div
              className="group relative aspect-[3/4] rounded-t-[999px] rounded-b-[2rem] overflow-hidden"
              style={reduce ? undefined : { y: portraitY }}
            >
              <SafeImage
                src={getOptimizedImageUrl(profile.profileImageUrl, { width: 700 })}
                alt={profile.fullName}
                className="w-full h-full object-cover grayscale contrast-125 transition-all duration-700 group-hover:grayscale-0 group-hover:scale-[1.03]"
                fetchPriority="high"
                loading="eager"
              />
              <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 55%, ${colors.neutral900})` }} />
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* scroll cue */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pb-6 flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.3em]" style={{ color: colors.neutral500 }}>
        <span className="relative block h-8 w-px overflow-hidden" style={{ background: colors.neutral700 }}>
          {!reduce && (
            <motion.span
              className="absolute left-0 top-0 w-px h-3"
              style={{ background: colors.neutral200 }}
              animate={{ y: ["-100%", "300%"] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
        </span>
        Scroll
      </div>

      {/* outlined ticker */}
      {ticker.length > 0 && (
        <div className="relative z-10 border-y py-5 overflow-hidden" style={{ borderColor: colors.neutral800 }}>
          <motion.div
            className="flex w-max gap-10 font-display font-black uppercase text-5xl sm:text-7xl leading-none"
            animate={reduce ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: Math.max(24, ticker.length * 3), ease: "linear", repeat: Infinity }}
            aria-hidden
          >
            {[...ticker, ...ticker].map((t, i) => (
              <span key={i} className="flex items-center gap-10 whitespace-nowrap">
                <span style={{ WebkitTextStroke: `1px ${colors.neutral500}`, color: "transparent" }}>{t}</span>
                <span style={{ color: colors.primary400 }}>&#10022;</span>
              </span>
            ))}
          </motion.div>
        </div>
      )}
    </section>
  );
};

export default NoirHero;
