import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import type { ProfileMaster, ProfileRequest } from "../../../utils/types";
import { getOptimizedImageUrl } from "../../../utils/helper";

interface Props {
  data: ProfileMaster & { profile: ProfileRequest };
  /** Width the active template's hero requests, or null if it shows no photo. */
  heroImageWidth: number | null;
}

/** <head> tags for the portfolio page: title/description/keywords (SEO
 * settings from the admin win over generated defaults), Open Graph + Twitter
 * cards, canonical URL, favicon from the logo, a high-priority preload for the
 * hero photo, and a schema.org Person JSON-LD block. */
const PortfolioSeo = ({ data, heroImageWidth }: Props) => {
  const [canonicalUrl, setCanonicalUrl] = useState("");
  useEffect(() => {
    setCanonicalUrl(window.location.href);
  }, []);

  const { profile } = data;

  const seo = useMemo(() => {
    const fullName = profile.fullName || "Portfolio";
    const title = profile.title || "Full Stack Developer";
    const skills = data.skills?.map((s) => s.logoName).slice(0, 10).join(", ");
    const meta = data.seoMeta;

    const defaultTitle = `${fullName} | ${title}`;
    const defaultDescription = profile.aboutMe
      ? profile.aboutMe.substring(0, 155) + "..."
      : `Professional portfolio of ${fullName}, a ${title} specializing in modern web technologies.`;
    const defaultKeywords = `${fullName}, ${title}, ${skills}, web development, portfolio, software engineer`;

    const resolvedTitle = meta?.title || defaultTitle;
    const resolvedDescription = meta?.description || defaultDescription;

    return {
      title: resolvedTitle,
      description: resolvedDescription,
      keywords: meta?.keywords?.join(", ") || defaultKeywords,
      ogTitle: meta?.ogTitle || resolvedTitle,
      ogDescription: meta?.ogDescription || resolvedDescription,
      image: meta?.ogImageUrl || profile.profileImageUrl || "/og-image.jpg",
      author: fullName,
      siteUrl: meta?.canonicalUrl || canonicalUrl,
      robots: `${meta?.indexable !== false ? "index" : "noindex"}, ${meta?.followLinks !== false ? "follow" : "nofollow"}`,
    };
  }, [data, profile, canonicalUrl]);

  const jsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "Person",
      name: profile.fullName,
      jobTitle: profile.title,
      url: canonicalUrl,
      image: profile.profileImageUrl,
      sameAs: data.socialLinks.map((l) => l.url),
      description: profile.aboutMe,
      knowsAbout: data.skills.map((s) => s.logoName),
    }),
    [data, profile, canonicalUrl],
  );

  return (
    <Helmet>
      <title>{seo.title}</title>
      <meta name="description" content={seo.description} />
      <meta name="keywords" content={seo.keywords} />
      <meta name="author" content={seo.author} />
      <meta name="robots" content={seo.robots} />

      <meta property="og:type" content="website" />
      <meta property="og:title" content={seo.ogTitle} />
      <meta property="og:description" content={seo.ogDescription} />
      <meta property="og:image" content={seo.image} />
      <meta property="og:url" content={seo.siteUrl} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={seo.ogTitle} />
      <meta name="twitter:description" content={seo.ogDescription} />
      <meta name="twitter:image" content={seo.image} />

      {seo.siteUrl && <link rel="canonical" href={seo.siteUrl} />}

      {profile.logoUrl && (
        <>
          <link rel="icon" href={profile.logoUrl} />
          <link rel="apple-touch-icon" href={profile.logoUrl} />
        </>
      )}

      {profile.profileImageUrl && heroImageWidth !== null && (
        <link
          rel="preload"
          as="image"
          href={getOptimizedImageUrl(profile.profileImageUrl, { width: heroImageWidth })}
          fetchPriority="high"
        />
      )}

      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  );
};

export default PortfolioSeo;
