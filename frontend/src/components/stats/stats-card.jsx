import { STATS_CARD_STYLE } from "./sea-theme";

export function StatsCard({ children, className = "", style = {} }) {
   return (
      <div className={className} style={{ ...STATS_CARD_STYLE, ...style }}>
         {children}
      </div>
   );
}
