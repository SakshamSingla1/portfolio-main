import { motion } from "framer-motion";
import { useColors } from "../../../utils/theme";
import type { ProfileRequest, SocialLinkResponse } from "../../../utils/types";
import { getSocialIcon } from "../../../utils/socialIcons";
import { usePublicResumeService } from "../../../services/usePublicResumeService";
import { getOptimizedImageUrl } from "../../../utils/helper";
import SafeImage from "../../atoms/SafeImage/SafeImage";
import { firstSentence } from "./heroText";

interface Props {
  profile: ProfileRequest;
  socialLinks: SocialLinkResponse[];
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const item = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

/** "— ✦ —" divider: the template's signature ornament. */
const Ornament = ({ color, accent }: { color: string; accent: string }) => (
  <motion.div variants={item} className="flex items-center gap-3" aria-hidden>
    <motion.span
      className="h-px w-10 origin-right"
      style={{ background: color }}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 1, ease: EASE, delay: 0.5 }}
    />
    <span style={{ color: accent, fontSize: 10 }}>&#10022;</span>
    <motion.span
      className="h-px w-10 origin-left"
      style={{ background: color }}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 1, ease: EASE, delay: 0.5 }}
    />
  </motion.div>
);

/** "Elegant" hero: quiet luxury. Monogram, a measured two-column composition,
 * an arch-framed portrait whose fine double frame draws itself in once, small
 * caps tracking, an italic one-line statement and understated links.
 * Everything plays once on mount and then sits still. */
const ElegantHero = ({ profile, socialLinks }: Props) => {
  const colors = useColors();
  const publicResumeService = usePublicResumeService();
  const statement = firstSentence(profile.aboutMe, 140);
  const initials = (profile.fullName || "?").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  const handleDownloadResume = () => {
    window.open(publicResumeService.getDownloadResumeUrl(profile.userName), "_blank");
  };

  return (
    <section id="hero" className="relative overflow-hidden" style={{ background: colors.neutral900 }}>
      {/* faint vignette for depth */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse 70% 60% at 70% 40%, ${colors.accent500}0d, transparent 70%)` }}
      />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }}
        className="relative max-w-6xl mx-auto px-6 sm:px-10 pt-32 pb-24 lg:pt-40 lg:pb-32 grid lg:grid-cols-12 gap-14 lg:gap-10 items-center"
      >
        <div className={`${profile.profileImageUrl ? "lg:col-span-7" : "lg:col-span-12 lg:items-center lg:text-center"} flex flex-col items-center text-center lg:items-start lg:text-left`}>
          <motion.div
            variants={item}
            className="mb-10 flex items-center justify-center rounded-full font-display text-sm tracking-[0.2em]"
            style={{ width: 54, height: 54, border: `1px solid ${colors.neutral600}`, color: colors.neutral200 }}
          >
            {initials}
          </motion.div>

          {profile.title && (
            <motion.p
              variants={item}
              className="text-[11px] uppercase tracking-[0.4em] mb-6"
              style={{ color: colors.accent300 }}
            >
              {profile.title}
            </motion.p>
          )}

          {/* Plain (non-animated) so the LCP text paints immediately. */}
          <h1
            className="font-display font-medium tracking-[-0.03em] leading-[1.02] text-5xl sm:text-6xl lg:text-7xl mb-8"
            style={{ color: colors.neutral50 }}
          >
            {profile.fullName}
          </h1>

          <Ornament color={colors.neutral600} accent={colors.accent400} />

          {statement && (
            <motion.p
              variants={item}
              className="mt-8 max-w-md text-lg sm:text-xl italic font-light leading-relaxed"
              style={{ color: colors.neutral300 }}
            >
              &ldquo;{statement}&rdquo;
            </motion.p>
          )}

          {profile.location && (
            <motion.p variants={item} className="mt-5 text-xs uppercase tracking-[0.3em]" style={{ color: colors.neutral500 }}>
              {profile.location}
            </motion.p>
          )}

          <motion.div variants={item} className="mt-10 flex items-center gap-8 flex-wrap justify-center lg:justify-start">
            <button
              onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
              className="group relative text-sm font-medium tracking-wide pb-1.5"
              style={{ color: colors.neutral50 }}
            >
              Get in touch
              <span className="absolute left-0 bottom-0 h-px w-full" style={{ background: colors.neutral600 }} />
              <span
                className="absolute left-0 bottom-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                style={{ background: colors.accent400 }}
              />
            </button>
            <button
              onClick={handleDownloadResume}
              className="text-sm tracking-wide transition-colors duration-300"
              style={{ color: colors.neutral400 }}
              onMouseEnter={(e) => (e.currentTarget.style.color = colors.neutral100)}
              onMouseLeave={(e) => (e.currentTarget.style.color = colors.neutral400)}
            >
              Download résumé
            </button>
            {profile.availableForWork && (
              <span className="text-[11px] uppercase tracking-[0.3em]" style={{ color: colors.success400 }}>
                Accepting work
              </span>
            )}
          </motion.div>

          {socialLinks.length > 0 && (
            <motion.div variants={item} className="mt-10 flex gap-6">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit my ${link.platform} profile`}
                  className="text-base transition-colors duration-300"
                  style={{ color: colors.neutral500 }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = colors.neutral100)}
                  onMouseLeave={(e) => (e.currentTarget.style.color = colors.neutral500)}
                >
                  {getSocialIcon(link.platform)}
                </a>
              ))}
            </motion.div>
          )}
        </div>

        {profile.profileImageUrl && (
          <motion.div variants={item} className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-[240px] sm:w-[300px] lg:w-[340px] aspect-[4/5]">
              {/* offset outer frame, drawn as an SVG stroke so it can trace itself in */}
              <svg
                aria-hidden
                className="absolute -inset-4 w-[calc(100%+2rem)] h-[calc(100%+2rem)] overflow-visible"
                viewBox="0 0 100 125"
                preserveAspectRatio="none"
                fill="none"
              >
                <motion.path
                  d="M 2 123 L 2 50 A 48 48 0 0 1 98 50 L 98 123 Z"
                  stroke={colors.neutral600}
                  strokeWidth="0.35"
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2, ease: EASE, delay: 0.4 }}
                />
              </svg>
              <motion.div
                className="absolute inset-0 overflow-hidden rounded-t-[999px] rounded-b-md"
                style={{ border: `1px solid ${colors.neutral700}` }}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
              >
                <SafeImage
                  src={getOptimizedImageUrl(profile.profileImageUrl, { width: 600 })}
                  alt={profile.fullName}
                  className="w-full h-full object-cover"
                  fetchPriority="high"
                  loading="eager"
                />
                <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 60%, ${colors.neutral900}99)` }} />
              </motion.div>
              {/* small caption plate */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: EASE, delay: 1.2 }}
                className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-4 py-1.5 text-[10px] uppercase tracking-[0.35em]"
                style={{ background: colors.neutral900, border: `1px solid ${colors.neutral700}`, color: colors.neutral300 }}
              >
                {profile.userName ? `@${profile.userName}` : "Portfolio"}
              </motion.div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </section>
  );
};

export default ElegantHero;
