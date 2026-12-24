import { BOAT_PALETTE, SEA_THEME } from "./sea-theme";
import { StatsCard } from "./stats-card";

export function HorizontalBarChart({
   title,
   subtitle,
   rows = [],
   valueKey,
   maxValue,
   formatValue,
   useMultiColor = false,
   barColor = SEA_THEME.oceanBlue,
}) {
   return (
      <StatsCard className="p-5" style={{ height: "100%" }}>
         <div className="mb-4">
            <h3 className="title is-6 mb-1" style={{ color: SEA_THEME.navy }}>
               {title}
            </h3>
            <p className="is-size-7" style={{ color: SEA_THEME.slate }}>
               {subtitle}
            </p>
         </div>

         <div className="is-flex is-flex-direction-column" style={{ gap: "0.9rem" }}>
            {rows.map((row, idx) => {
               const val = Number(row[valueKey] ?? 0);
               const pct =
                  maxValue > 0
                     ? Math.max(val > 0 ? 4 : 0, Math.min(100, (val / maxValue) * 100))
                     : 0;
               const fill = useMultiColor
                  ? BOAT_PALETTE[idx % BOAT_PALETTE.length]
                  : barColor;

               return (
                  <div key={row.shipId}>
                     <div className="is-flex is-justify-content-space-between is-size-7 mb-1">
                        <span
                           className="has-text-weight-semibold"
                           style={{ color: SEA_THEME.navy }}
                        >
                           {row.name}
                        </span>
                        <span
                           className="has-text-weight-medium"
                           style={{ color: fill }}
                        >
                           {formatValue(val)}
                        </span>
                     </div>
                     <svg
                        viewBox="0 0 100 10"
                        preserveAspectRatio="none"
                        style={{
                           width: "100%",
                           height: "12px",
                           borderRadius: "999px",
                           backgroundColor: SEA_THEME.softTrack,
                           display: "block",
                        }}
                        aria-label={`${row.name}: ${formatValue(val)}`}
                     >
                        {pct > 0 && (
                           <rect x="0" y="0" width={pct} height="10" rx="5" fill={fill} />
                        )}
                     </svg>
                  </div>
               );
            })}
         </div>
      </StatsCard>
   );
}
