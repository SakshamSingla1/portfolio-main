import { Suspense, useMemo } from "react";
import type { ProfileMaster, ProfileRequest } from "../../utils/types";
import { generateNavItems } from "../../utils/helper";
import { buildTemplateProps, displayExperience, totalExperienceYears } from "../../utils/portfolio";
import { usePortfolioData } from "../../hooks/usePortfolioData";
import { HERO_IMAGE_WIDTH, TEMPLATES, resolveTemplateKey } from "../templates/registry";
import PortfolioSeo from "./portfolio/PortfolioSeo";
import { PortfolioLoading, PortfolioNotFound } from "./portfolio/StatusScreens";
import PortfolioAccessGate from "../molecules/PortfolioAccessGate/PortfolioAccessGate";
import EngagementPanel from "../molecules/EngagementPanel/EngagementPanel";
import PointerEffects from "../molecules/PointerEffects/PointerEffects";

/**
 * The public portfolio page. Loads the profile (usePortfolioData), derives the
 * shared template props (utils/portfolio), and renders whichever template the
 * owner picked (templates/registry) plus the page-level extras.
 */
const Index = () => {
  const { data, loading, accessRequired, hasBlogPosts, unlock } = usePortfolioData();

  const experienceLabel = useMemo(
    () => displayExperience(totalExperienceYears(data?.experiences)),
    [data?.experiences],
  );
  const navItems = useMemo(() => generateNavItems(data, hasBlogPosts), [data, hasBlogPosts]);

  if (loading) return <PortfolioLoading />;
  if (accessRequired) return <PortfolioAccessGate onSubmit={unlock} />;
  if (!data?.profile) return <PortfolioNotFound />;

  const portfolio = data as ProfileMaster & { profile: ProfileRequest };
  const templateKey = resolveTemplateKey(portfolio.templateKey);
  const Template = TEMPLATES[templateKey];

  return (
    <>
      <PortfolioSeo data={portfolio} heroImageWidth={HERO_IMAGE_WIDTH[templateKey]} />

      <Suspense fallback={null}>
        <Template {...buildTemplateProps(portfolio, navItems, experienceLabel)} />
      </Suspense>

      <EngagementPanel profileId={portfolio.profile.id} />
      <PointerEffects />
    </>
  );
};

export default Index;
