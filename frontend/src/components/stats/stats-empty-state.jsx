import { SEA_THEME } from "./sea-theme";
import { StatsCard } from "./stats-card";

export function StatsEmptyState({
   title,
   description,
   error = false,
   onRetry,
}) {
   return (
      <StatsCard className="p-6 has-text-centered">
         <p
            className={`title is-6 mb-2 ${error ? "has-text-danger" : ""}`}
            style={error ? undefined : { color: SEA_THEME.navy }}
         >
            {title}
         </p>
         <p className="is-size-7 mb-3" style={{ color: SEA_THEME.slate }}>
            {description}
         </p>
         {onRetry && (
            <button
               type="button"
               className="button is-small is-info is-light"
               onClick={onRetry}
            >
               Retry
            </button>
         )}
      </StatsCard>
   );
}
