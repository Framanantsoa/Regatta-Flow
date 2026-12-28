import { useMemo } from "react";
import { HorizontalBarChart } from "./horizontal-bar-chart";
import { SEA_THEME } from "./sea-theme";
import { StatsCard } from "./stats-card";
import { StatsEmptyState } from "./stats-empty-state";
import { StatsTable } from "./stats-table";

const ACTUAL_COLUMNS = [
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
      key: "points",
      label: "Points",
      align: "right",
      cellStyle: () => ({ color: SEA_THEME.oceanBlue }),
      render: (boat) => (
         <span className="has-text-weight-medium">{boat.points}</span>
      ),
   },
   {
      key: "top3Rate",
      label: "Top-3 Rate",
      align: "right",
      cellStyle: () => ({ color: SEA_THEME.teal }),
      render: (boat) => (
         <span className="has-text-weight-medium">
            {Number(boat.top3Rate ?? 0).toFixed(1)}%
         </span>
      ),
   },
];

export function ActualStatsTab({ dataset, seasonLabel }) {
   const boats = dataset?.boats ?? [];

   const maxPoints = useMemo(() => {
      if (!boats.length) return 1;
      return Math.max(...boats.map((b) => Number(b.points ?? 0)), 1);
   }, [boats]);

   if (!boats.length) {
      return (
         <StatsEmptyState
            title="No actual statistics yet"
            description={`${seasonLabel ?? "This season"} does not have recorded standings yet.`}
         />
      );
   }

   const summary = dataset?.summary ?? {};

   return (
      <>
         <div className="columns is-multiline mb-4">
            <div className="column is-4">
               <StatsCard className="p-4 has-text-centered">
                  <p className="heading" style={{ color: SEA_THEME.slate }}>
                     Stages Completed
                  </p>
                  <p className="title is-4" style={{ color: SEA_THEME.oceanBlue }}>
                     {summary.stagesCompleted ?? 0}
                  </p>
               </StatsCard>
            </div>
            <div className="column is-4">
               <StatsCard className="p-4 has-text-centered">
                  <p className="heading" style={{ color: SEA_THEME.slate }}>
                     Current Leader
                  </p>
                  <p className="title is-5" style={{ color: SEA_THEME.teal }}>
                     {summary.topBoat || "—"}
                  </p>
               </StatsCard>
            </div>
            <div className="column is-4">
               <StatsCard className="p-4 has-text-centered">
                  <p className="heading" style={{ color: SEA_THEME.slate }}>
                     Avg Points / Entry
                  </p>
                  <p className="title is-4" style={{ color: SEA_THEME.cyan }}>
                     {Number(summary.avgPoints ?? 0).toFixed(1)}
                  </p>
               </StatsCard>
            </div>
         </div>

         <div className="columns is-multiline mb-5">
            <div className="column is-6">
               <HorizontalBarChart
                  title="Total Points by Boat"
                  subtitle="Cumulative points across completed stages"
                  rows={boats}
                  valueKey="points"
                  maxValue={maxPoints}
                  formatValue={(v) => `${v} pts`}
                  useMultiColor
               />
            </div>
            <div className="column is-6">
               <HorizontalBarChart
                  title="Top-3 Finish Rate"
                  subtitle="Share of stages finished on the podium"
                  rows={boats}
                  valueKey="top3Rate"
                  maxValue={100}
                  formatValue={(v) => `${v.toFixed(1)}%`}
                  barColor={SEA_THEME.teal}
               />
            </div>
         </div>

         <StatsTable columns={ACTUAL_COLUMNS} rows={boats} rowKey="shipId" />
      </>
   );
}
