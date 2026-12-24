import { useMemo, useState } from "react";
import {
   ActualStatsTab,
   ForecastStatsTab,
   SEA_THEME,
   StatsCard,
   StatsEmptyState,
} from "../components/stats";
import { TabTitle } from "../components/table/table-title";
import { useSeasons } from "../hooks/use-seasons";
import { useStats } from "../hooks/use-stats";

export function Statistics() {
   const [activeTab, setActiveTab] = useState("actual");
   const [selectedSeasonId, setSelectedSeasonId] = useState("");

   const {
      seasons,
      loading: seasonsLoading,
      error: seasonsError,
      refetch: refetchSeasons,
   } = useSeasons({ limit: 50, sortBy: "season_year", sortOrder: "DESC" });

   const {
      actual: realDataset,
      forecast: predictedDataset,
      loading: statsLoading,
      error: statsError,
      refetch: refetchStats,
   } = useStats(selectedSeasonId);

   const seasonOptions = useMemo(
      () =>
         seasons.map((season) => {
            const id = season.season_id ?? season.id;
            const yearSuffix = season.season_year ? ` (${season.season_year})` : "";
            return {
               id,
               label: `${season.season_name ?? `Season #${id}`}${yearSuffix}`,
               status: season.status,
            };
         }),
      [seasons]
   );

   const selectedSeason = useMemo(
      () =>
         seasonOptions.find((s) => String(s.id) === String(selectedSeasonId)) ??
         null,
      [seasonOptions, selectedSeasonId]
   );

   const tabButtonStyle = (isActive) => ({
      border: "none",
      background: "transparent",
      cursor: "pointer",
      padding: "0.75rem 1.25rem",
      fontSize: "0.95rem",
      fontWeight: isActive ? 700 : 500,
      color: isActive ? SEA_THEME.oceanBlue : SEA_THEME.slate,
      borderBottom: isActive
         ? `3px solid ${SEA_THEME.oceanBlue}`
         : "3px solid transparent",
      transition: "all 0.2s ease",
   });

   const forecastSubtitle = predictedDataset?.stageLabel
      ? `Showing projected standings for ${predictedDataset.stageLabel}${predictedDataset.source === "sql_projection"
         ? " (projected from current standings)."
         : "."
      }`
      : "Select a season to view projected standings and top-3 probabilities.";

   return (
      <section
         className="section py-5 px-0"
         style={{ backgroundColor: SEA_THEME.pageBg, minHeight: "100%" }}
      >
         <style>{`
        @media screen and (max-width: 768px) {
          .stats-table th,
          .stats-table td {
            font-size: 0.75rem !important;
            padding: 0.45rem 0.4rem !important;
            white-space: nowrap;
          }
          .stats-table .tag {
            font-size: 0.6875rem !important;
            padding: 0.15rem 0.45rem !important;
          }
        }
      `}</style>

         <div className="container">
            <TabTitle badgeText="Championship Stats" title="Statistics" />

            <StatsCard className="p-5 mt-5">
               <div className="columns is-vcentered">
                  <div className="column is-7">
                     <h2 className="title is-5 mb-1" style={{ color: SEA_THEME.navy }}>
                        {activeTab === "actual" ? "Recorded Standings" : "Forecast Preview"}
                     </h2>
                     <p className="is-size-7" style={{ color: SEA_THEME.slate }}>
                        {activeTab === "actual"
                           ? "Select a season to view verified boat points, podium rates, and standings."
                           : forecastSubtitle}
                     </p>
                     {seasonsError && (
                        <div
                           className="is-flex is-align-items-center mt-2"
                           style={{ gap: "0.5rem" }}
                        >
                           <span className="is-size-7 has-text-danger">
                              {typeof seasonsError === "string"
                                 ? seasonsError
                                 : "Could not load seasons."}
                           </span>
                           <button
                              type="button"
                              className="button is-small is-light"
                              onClick={refetchSeasons}
                           >
                              Retry
                           </button>
                        </div>
                     )}
                  </div>
                  <div className="column is-5">
                     <div className="field mb-0">
                        <label
                           className="label is-small"
                           htmlFor="season-filter"
                           style={{ color: SEA_THEME.navy }}
                        >
                           Season
                        </label>
                        <div className="control">
                           <div
                              className={`select is-fullwidth ${seasonsLoading ? "is-loading" : ""}`}
                           >
                              <select
                                 id="season-filter"
                                 value={selectedSeasonId}
                                 disabled={seasonsLoading}
                                 onChange={(e) => setSelectedSeasonId(e.target.value)}
                                 style={{
                                    backgroundColor: "#ffffff",
                                    color: SEA_THEME.navy,
                                    borderColor: SEA_THEME.border,
                                 }}
                              >
                                 <option value="">
                                    {seasonsLoading
                                       ? "Loading seasons..."
                                       : "-- Choose a season --"}
                                 </option>
                                 {seasonOptions.map((season) => (
                                    <option key={season.id} value={season.id}>
                                       {season.label}
                                    </option>
                                 ))}
                              </select>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </StatsCard>

            <nav
               className="is-flex mt-4 mb-5"
               style={{ borderBottom: `1px solid ${SEA_THEME.border}` }}
               aria-label="Statistics view"
            >
               <button
                  type="button"
                  style={tabButtonStyle(activeTab === "actual")}
                  onClick={() => setActiveTab("actual")}
               >
                  Actual
               </button>
               <button
                  type="button"
                  style={tabButtonStyle(activeTab === "forecast")}
                  onClick={() => setActiveTab("forecast")}
               >
                  Forecast
               </button>
            </nav>

            {!selectedSeasonId ? (
               <StatsEmptyState
                  title="No season selected"
                  description={
                     activeTab === "actual"
                        ? "Choose a season above to display the charts and boat breakdown."
                        : "Choose a season above to display the forecast charts and projected rankings."
                  }
               />
            ) : statsLoading ? (
               <StatsEmptyState
                  title="Loading statistics..."
                  description={`Fetching latest data for ${selectedSeason?.label ?? "this season"}.`}
               />
            ) : statsError ? (
               <StatsEmptyState
                  title="Could not load statistics"
                  description={statsError}
                  error
                  onRetry={refetchStats}
               />
            ) : activeTab === "actual" ? (
               <ActualStatsTab
                  dataset={realDataset}
                  seasonLabel={selectedSeason?.label}
               />
            ) : (
               <ForecastStatsTab
                  dataset={predictedDataset}
                  seasonLabel={selectedSeason?.label}
               />
            )}
         </div>
      </section>
   );
}

export default Statistics;
