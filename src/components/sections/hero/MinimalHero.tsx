import { motion } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import { useColors } from "../../../utils/theme";
import type { ProfileRequest, SocialLinkResponse } from "../../../utils/types";
import { getSocialIcon } from "../../../utils/socialIcons";
import { usePublicResumeService } from "../../../services/usePublicResumeService";
import { firstSentence } from "./heroText";

interface Props {
  profile: ProfileRequest;
  socialLinks: SocialLinkResponse[];
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const item = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

/** Hairline that draws itself in once (the Minimal template's only ornament). */
const Rule = ({ color, delay = 0 }: { color: string; delay?: number }) => (
  <motion.div
    aria-hidden
    className="h-px w-full origin-left"
    style={{ background: color }}
    initial={{ scaleX: 0 }}
    animate={{ scaleX: 1 }}
    transition={{ duration: 1.1, ease: EASE, delay }}
  />
);

/** "Minimal" hero, editorial edition: still no photo, no glow, no gradients.
 * Presence comes from scale and weight contrast (light first name, bold last
 * name), a one-line statement pulled from the About text, and a Swiss-style
 * grid of label/value pairs separated by hairlines. */
const MinimalHero = ({ profile, socialLinks }: Props) => {
  const colors = useColors();
  const publicResumeService = usePublicResumeService();
  const statement = firstSentence(profile.aboutMe);
  const [first, ...rest] = (profile.fullName || "").trim().split(/\s+/);
  const last = rest.join(" ");

  const handleDownloadResume = () => {
    window.open(publicResumeService.getDownloadResumeUrl(profile.userName), "_blank");
  };

  const label = (text: string) => (
    <div className="text-[10px] font-mono uppercase tracking-[0.3em] mb-3" style={{ color: colors.neutral500 }}>
      {text}
    </div>
  );

  return (
    <section id="hero" className="relative">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
        className="max-w-6xl mx-auto px-5 sm:px-8 pt-32 pb-20 lg:pt-40 lg:pb-28"
      >
        {/* index rail */}
        <motion.div variants={item} className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.3em] mb-4" style={{ color: colors.neutral500 }}>
          <span>Portfolio / {new Date().getFullYear()}</span>
          {profile.availableForWork ? (
            <span className="flex items-center gap-2" style={{ color: colors.neutral200 }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: colors.success400 }} />
              Available
            </span>
          ) : (
            <span>{profile.userName ? `@${profile.userName}` : ""}</span>
          )}
        </motion.div>
        <Rule color={colors.neutral700} delay={0.1} />

        {/* Plain (non-animated) so the LCP text paints immediately. */}
        <h1
          className="font-display mt-10 sm:mt-14 leading-[0.92] tracking-[-0.045em] text-[17vw] sm:text-[13vw] lg:text-[9.5rem]"
          style={{ color: colors.neutral100 }}
        >
          <span className="font-light block">{first}</span>
          {last && <span className="font-bold block">{last}</span>}
        </h1>

        <div className="mt-10 sm:mt-14 grid lg:grid-cols-12 gap-8 items-end">
          {statement && (
            <motion.p
              variants={item}
              className="lg:col-span-7 text-xl sm:text-2xl lg:text-[1.75rem] leading-snug font-light"
              style={{ color: colors.neutral300 }}
            >
              {statement}
            </motion.p>
          )}
          <motion.div variants={item} className={`${statement ? "lg:col-span-5 lg:justify-end" : "lg:col-span-12"} flex flex-wrap gap-3`}>
            <button
              onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
              className="group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors"
              style={{ background: colors.neutral100, color: colors.neutral900 }}
            >
              Get in touch
              <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <button
              onClick={handleDownloadResume}
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors"
              style={{ border: `1px solid ${colors.neutral600}`, color: colors.neutral100 }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = colors.neutral300)}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = colors.neutral600)}
            >
              <Download size={14} /> Resume
            </button>
          </motion.div>
        </div>

        <div className="mt-16 sm:mt-20">
          <Rule color={colors.neutral700} delay={0.5} />
          <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-y-8 gap-x-6 pt-6">
            {profile.title && (
              <div>
                {label("Role")}
                <div className="text-sm sm:text-base" style={{ color: colors.neutral100 }}>{profile.title}</div>
              </div>
            )}
            {profile.location && (
              <div>
                {label("Based in")}
                <div className="text-sm sm:text-base" style={{ color: colors.neutral100 }}>{profile.location}</div>
              </div>
            )}
            {profile.email && (
              <div className="min-w-0">
                {label("Email")}
                <a
                  href={`mailto:${profile.email}`}
                  className="text-sm sm:text-base underline-offset-4 hover:underline truncate block"
                  style={{ color: colors.neutral100 }}
                >
                  {profile.email}
                </a>
              </div>
            )}
            {socialLinks.length > 0 && (
              <div>
                {label("Elsewhere")}
                <div className="flex gap-4">
                  {socialLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit my ${link.platform} profile`}
                      className="text-lg transition-all duration-300 hover:-translate-y-0.5"
                      style={{ color: colors.neutral400 }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = colors.neutral100)}
                      onMouseLeave={(e) => (e.currentTarget.style.color = colors.neutral400)}
                    >
                      {getSocialIcon(link.platform)}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default MinimalHero;
