import { useCallback, useEffect, useRef, useState } from "react";
import type { ProfileMaster } from "../utils/types";
import { HTTP_STATUS } from "../utils/constants";
import { useDefaultColorTheme } from "./useDefaultColorTheme";
import useProfileMasterService, { storeProfileAccessToken } from "../services/useProfileMasterService";
import { usePublicBlogService } from "../services/usePublicBlogService";
import { trackPortfolioView } from "../services/useTrackingService";

const PROFILE_CACHE_KEY = "portfolio_data";
const PROFILE_CACHE_TIMESTAMP_KEY = "portfolio_data_fetched_at";
// Cached profile data younger than this is considered fresh enough to skip
// the network round trip entirely; older/missing data still triggers a fetch.
const PROFILE_CACHE_TTL_MS = 5 * 60 * 1000;
// A cached payload missing any of these (added over time) is from an older
// release and is discarded rather than rendered with holes.
const REQUIRED_KEYS = ["githubStats", "languages", "services", "githubRepos", "publications", "templateKey"] as const;

const writeCache = (data: ProfileMaster) => {
  try {
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(data));
    localStorage.setItem(PROFILE_CACHE_TIMESTAMP_KEY, String(Date.now()));
  } catch {
    // localStorage unavailable (private mode, quota, etc) — the data still
    // renders fine this load, it just won't warm the cache for later.
  }
};

const readInitialData = (): ProfileMaster | null => {
  // Server-injected via edge middleware (see /middleware.ts) so the page's own
  // data doesn't require a visible client-side fetch at all. Written to the
  // same cache the fetch path uses, so the mount effect sees it as fresh and
  // skips the network call too, not just this initial render.
  const injected = window.__INITIAL_PROFILE_DATA__;
  if (injected && typeof injected === "object" && "profile" in injected) {
    writeCache(injected);
    return injected;
  }

  try {
    const cached = localStorage.getItem(PROFILE_CACHE_KEY);
    if (!cached) return null;
    const parsed = JSON.parse(cached);
    if (REQUIRED_KEYS.some((k) => !(k in parsed))) {
      localStorage.removeItem(PROFILE_CACHE_KEY);
      localStorage.removeItem(PROFILE_CACHE_TIMESTAMP_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

const isCacheFresh = () => {
  const fetchedAt = Number(localStorage.getItem(PROFILE_CACHE_TIMESTAMP_KEY));
  return Number.isFinite(fetchedAt) && fetchedAt > 0 && Date.now() - fetchedAt < PROFILE_CACHE_TTL_MS;
};

/**
 * Everything the portfolio page needs to load: the profile payload
 * (stale-while-revalidate from server injection or localStorage, then a fetch
 * if the cache is older than 5 minutes), the private-profile access gate, a
 * cheap "does this profile have blog posts?" check for the nav, and one view
 * tracking ping per session.
 */
export const usePortfolioData = () => {
  const profileService = useProfileMasterService();
  const blogService = usePublicBlogService();
  const { setDefaultTheme } = useDefaultColorTheme();

  const [data, setData] = useState<ProfileMaster | null>(readInitialData);
  const [loading, setLoading] = useState(!data);
  const [accessRequired, setAccessRequired] = useState(false);
  // Resolved by a separate lightweight call so it never blocks the main
  // render; the Blog nav item simply appears once this turns true.
  const [hasBlogPosts, setHasBlogPosts] = useState(false);

  // Mirrors `data` without making it a dependency of the mount-time fetch
  // effect, which itself calls setData and must not re-trigger on it.
  const dataRef = useRef(data);
  dataRef.current = data;

  const applyFreshData = useCallback((newData: ProfileMaster) => {
    setData(newData);
    writeCache(newData);
    setDefaultTheme(newData?.colorTheme ?? null);
  }, [setDefaultTheme]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (dataRef.current) {
          if (isCacheFresh()) {
            // Applied here (an effect) rather than in the useState initializer,
            // since setting another component's context during render isn't safe.
            setDefaultTheme(dataRef.current.colorTheme ?? null);
            return;
          }
        } else {
          setLoading(true);
        }

        const res = await profileService.get();
        if (res?.status === HTTP_STATUS.OK) {
          applyFreshData(res.data.data);
        } else if (res?.status === HTTP_STATUS.UNAUTHORIZED && res?.data?.errorCode === "PROFILE_ACCESS_REQUIRED") {
          // PRIVATE profile and no valid access token yet: show the gate.
          setAccessRequired(true);
        }
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
    // Mount-once in practice: every dependency is referentially stable.
  }, [profileService, setDefaultTheme, applyFreshData]);

  /** Called by the access gate with the visitor's code. Resolves to whether the
   * portfolio unlocked, so the gate can show an inline error otherwise. */
  const unlock = useCallback(async (accessCode: string): Promise<boolean> => {
    const verifyRes = await profileService.verifyAccess(accessCode);
    const token = verifyRes?.data?.data?.accessToken;
    if (verifyRes?.status !== HTTP_STATUS.OK || !token) return false;
    storeProfileAccessToken(token);

    const res = await profileService.get();
    if (res?.status !== HTTP_STATUS.OK) return false;
    applyFreshData(res.data.data);
    setAccessRequired(false);
    return true;
  }, [profileService, applyFreshData]);

  const userName = data?.profile?.userName;
  useEffect(() => {
    if (!userName) return;
    let cancelled = false;
    blogService
      .getPosts(userName, { page: 0, size: 1 })
      .then((res) => {
        if (!cancelled && res?.status === HTTP_STATUS.OK) {
          setHasBlogPosts((res.data?.data?.content ?? []).length > 0);
        }
      })
      .catch(() => {
        // Worst case the Blog nav item doesn't appear.
      });
    return () => {
      cancelled = true;
    };
  }, [userName, blogService]);

  const profileId = data?.profile?.id;
  useEffect(() => {
    if (profileId) trackPortfolioView(profileId);
  }, [profileId]);

  return { data, loading, accessRequired, hasBlogPosts, unlock };
};
