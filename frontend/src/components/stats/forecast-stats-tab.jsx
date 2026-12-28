import { useMemo } from "react";
import { HorizontalBarChart } from "./horizontal-bar-chart";
import { SEA_THEME } from "./sea-theme";
import { StatsEmptyState } from "./stats-empty-state";
import { StatsTable } from "./stats-table";

const FORECAST_COLUMNS = [
   {
      key: "rank",
      label: "Rank",
      render: (boat) => (
         <span
            className="tag is-rounded"
            style={{
               backgroundColor: "#e0f2fe",
               color: SEA_THEME.oceanBlue,
               fontWeight: 600,
            }}
         >
            #{boat.rank}
         </span>
      ),
   },
   {
      key: "name",
      label: "Boat",
      render: (boat) => (
         <span className="has-text-link has-text-weight-semibold">{boat.name}</span>
      ),
   },
   {
      key: "club",
      label: "Club",
      cellStyle: () => ({ color: SEA_THEME.slate }),
   },
   {
      key: "top3Prob",
      label: "Top-3 Prob",
      align: "right",
      cellStyle: () => ({ color: SEA_THEME.cyan }),
      render: (boat) => (
         <span className="has-text-weight-medium">
            {Number(boat.top3Prob ?? 0).toFixed(1)}%
         </span>
      ),
   },
   {
      key: "score",
      label: "Score",
      align: "right",
      cellStyle: () => ({ color: SEA_THEME.amber }),
      render: (boat) => (
         <span className="has-text-weight-medium">
            {Number(boat.score ?? 0).toFixed(1)}
         </span>
      ),
   },
];

export function ForecastStatsTab({ dataset, seasonLabel }) {
   const boats = dataset?.boats ?? [];

   const maxScore = useMemo(() => {
      if (!boats.length) return 100;
      return Math.max(...boats.map((b) => Number(b.score ?? 0)), 1);
   }, [boats]);

   if (!boats.length) {
      return (
         <StatsEmptyState
            title="No forecast available yet"
            description={`${seasonLabel ?? "This season"} does not have projected rankings yet.`}
         />
      );
   }

   return (
      <>
         <div className="columns is-multiline mb-5">
            <div className="column is-6">
               <HorizontalBarChart
                  title="Top-3 Probability"
                  subtitle="Estimated likelihood of finishing on the podium"
                  rows={boats}
                  valueKey="top3Prob"
                  maxValue={100}
                  formatValue={(v) => `${v.toFixed(1)}%`}
                  barColor={SEA_THEME.cyan}
               />
            </div>
            <div className="column is-6">
               <HorizontalBarChart
                  title="Projected Score"
                  subtitle="Composite stage ranking score"
                  rows={boats}
                  valueKey="score"
                  maxValue={maxScore}
                  formatValue={(v) => v.toFixed(1)}
                  barColor={SEA_THEME.amber}
               />
            </div>
         </div>

         <StatsTable columns={FORECAST_COLUMNS} rows={boats} rowKey="shipId" />
      </>
   );
}
