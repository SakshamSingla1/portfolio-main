import { Link } from "react-router-dom";
import { useColors } from "../../../utils/theme";

/** Full-screen spinner shown while the profile loads with nothing cached. */
export const PortfolioLoading = () => {
  const colors = useColors();
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: colors.neutral900 }}>
      <div className="flex flex-col items-center gap-6">
        <div
          className="w-12 h-12 rounded-full animate-spin"
          style={{ border: `3px solid ${colors.primary500}`, borderTopColor: "transparent" }}
        />
        <p className="font-mono text-sm tracking-wider animate-pulse" style={{ color: colors.neutral500 }}>
          Loading portfolio...
        </p>
      </div>
    </div>
  );
};

/** Shown when the API returned no profile for this portfolio. */
export const PortfolioNotFound = () => {
  const colors = useColors();
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: colors.neutral900 }}>
      <div className="text-center space-y-3">
        <h1 className="text-7xl font-bold" style={{ color: colors.primary500 }}>
          404
        </h1>
        <p className="text-sm tracking-wide" style={{ color: colors.neutral500 }}>
          Profile not found
        </p>
        <Link to="/" className="inline-block text-sm underline" style={{ color: colors.primary400 }}>
          Return to Home
        </Link>
      </div>
    </div>
  );
};
