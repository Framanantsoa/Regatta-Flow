import { useMemo, useState } from "react";
import { TabTitle } from "../components/table/table-title";

const STATIC_SEASONS = [
   { id: 1, label: "Season 2025 (Regatta Cup)", year: 2025 },
   { id: 2, label: "Season 2026 (Antsirabe Series)", year: 2026 },
];

const REAL_DATA_BY_SEASON = {
   1: {
      summary: { stagesCompleted: 4, topBoat: "Lakana Spirit 09", avgPoints: 14.2 },
      boats: [
         { shipId: 9, name: "Lakana Spirit 09", club: "Regatta Club 09", points: 68, top3Rate: 0.75 },
         { shipId: 5, name: "Lakana Spirit 05", club: "Regatta Club 05", points: 59, top3Rate: 0.5 },
         { shipId: 14, name: "Lakana Spirit 14", club: "Regatta Club 14", points: 54, top3Rate: 0.5 },
         { shipId: 6, name: "Lakana Spirit 06", club: "Regatta Club 06", points: 47, top3Rate: 0.25 },
         { shipId: 1, name: "Lakana Spirit 01", club: "Regatta Club 01", points: 41, top3Rate: 0.25 },
      ],
   },
   2: {
      summary: { stagesCompleted: 3, topBoat: "Lakana Spirit 14", avgPoints: 15.8 },
      boats: [
         { shipId: 14, name: "Lakana Spirit 14", club: "Regatta Club 14", points: 61, top3Rate: 0.67 },
         { shipId: 9, name: "Lakana Spirit 09", club: "Regatta Club 09", points: 57, top3Rate: 0.67 },
         { shipId: 10, name: "Lakana Spirit 10", club: "Regatta Club 10", points: 46, top3Rate: 0.33 },
         { shipId: 5, name: "Lakana Spirit 05", club: "Regatta Club 05", points: 42, top3Rate: 0.33 },
         { shipId: 15, name: "Lakana Spirit 15", club: "Regatta Club 15", points: 35, top3Rate: 0.0 },
      ],
   },
};

const PREDICTED_DATA_BY_SEASON = {
   1: {
      stageLabel: "Final Stage #4",
      boats: [
         { shipId: 9, name: "Lakana Spirit 09", club: "Regatta Club 09", rank: 1, top3Prob: 0.84, score: 91.4 },
         { shipId: 5, name: "Lakana Spirit 05", club: "Regatta Club 05", rank: 2, top3Prob: 0.72, score: 85.2 },
         { shipId: 14, name: "Lakana Spirit 14", club: "Regatta Club 14", rank: 3, top3Prob: 0.66, score: 82.9 },
         { shipId: 6, name: "Lakana Spirit 06", club: "Regatta Club 06", rank: 4, top3Prob: 0.49, score: 74.1 },
         { shipId: 1, name: "Lakana Spirit 01", club: "Regatta Club 01", rank: 5, top3Prob: 0.38, score: 69.5 },
      ],
   },
   2: {
      stageLabel: "Semifinal Stage #3",
      boats: [
         { shipId: 14, name: "Lakana Spirit 14", club: "Regatta Club 14", rank: 1, top3Prob: 0.79, score: 89.0 },
         { shipId: 9, name: "Lakana Spirit 09", club: "Regatta Club 09", rank: 2, top3Prob: 0.75, score: 87.3 },
         { shipId: 10, name: "Lakana Spirit 10", club: "Regatta Club 10", rank: 3, top3Prob: 0.58, score: 78.6 },
         { shipId: 5, name: "Lakana Spirit 05", club: "Regatta Club 05", rank: 4, top3Prob: 0.44, score: 72.0 },
         { shipId: 15, name: "Lakana Spirit 15", club: "Regatta Club 15", rank: 5, top3Prob: 0.29, score: 64.2 },
      ],
   },
};

const SEA_THEME = {
   pageBg: "#f0f9ff",
   cardBg: "#ffffff",
   border: "#bae6fd",
   softTrack: "#e0f2fe",
   navy: "#0c4a6e",
   slate: "#475569",
   oceanBlue: "#0284c7",
   teal: "#0d9488",
   cyan: "#0891b2",
   amber: "#d97706",
};

const BOAT_PALETTE = ["#0284c7", "#0d9488", "#0891b2", "#2563eb", "#f59e0b"];

const cardStyle = {
   backgroundColor: SEA_THEME.cardBg,
   border: `1px solid ${SEA_THEME.border}`,
   borderRadius: "12px",
   boxShadow: "0 4px 16px rgba(2, 132, 199, 0.06)",
};

function HorizontalBarChart({
   title,
   subtitle,
   rows,
   valueKey,
   maxValue,
   formatValue,
   useMultiColor = false,
   barColor = SEA_THEME.oceanBlue,
}) {
   return (
      <div className="p-5" style={{ ...cardStyle, height: "100%" }}>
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
               const pct = maxValue > 0 ? Math.max(4, Math.min(100, (val / maxValue) * 100)) : 0;
               const fill = useMultiColor ? BOAT_PALETTE[idx % BOAT_PALETTE.length] : barColor;

               return (
                  <div key={row.shipId}>
                     <div className="is-flex is-justify-content-space-between is-size-7 mb-1">
                        <span className="has-text-weight-semibold" style={{ color: SEA_THEME.navy }}>
                           {row.name}
                        </span>
                        <span className="has-text-weight-medium" style={{ color: fill }}>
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
                        <rect x="0" y="0" width={pct} height="10" rx="5" fill={fill} />
                     </svg>
                  </div>
               );
            })}
         </div>
      </div>
   );
}

export function Statistics() {
   const [activeTab, setActiveTab] = useState("actual");
   const [selectedSeasonId, setSelectedSeasonId] = useState("");

   const realDataset = useMemo(
      () => (selectedSeasonId ? REAL_DATA_BY_SEASON[Number(selectedSeasonId)] : null),
      [selectedSeasonId]
   );

   const predictedDataset = useMemo(
      () => (selectedSeasonId ? PREDICTED_DATA_BY_SEASON[Number(selectedSeasonId)] : null),
      [selectedSeasonId]
   );

   const maxRealPoints = useMemo(() => {
      if (!realDataset) return 1;
      return Math.max(...realDataset.boats.map((b) => b.points), 1);
   }, [realDataset]);

   const tabButtonStyle = (isActive) => ({
      border: "none",
      background: "transparent",
      cursor: "pointer",
      padding: "0.75rem 1.25rem",
      fontSize: "0.95rem",
      fontWeight: isActive ? 700 : 500,
      color: isActive ? SEA_THEME.oceanBlue : SEA_THEME.slate,
      borderBottom: isActive ? `3px solid ${SEA_THEME.oceanBlue}` : "3px solid transparent",
      transition: "all 0.2s ease",
   });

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

            {/* Season Filter */}
            <div className="p-5 mt-5" style={cardStyle}>
               <div className="columns is-vcentered">
                  <div className="column is-7">
                     <h2 className="title is-5 mb-1" style={{ color: SEA_THEME.navy }}>
                        {activeTab === "actual" ? "Recorded Standings" : "Forecast Preview"}
                     </h2>
                     <p className="is-size-7" style={{ color: SEA_THEME.slate }}>
                        {activeTab === "actual"
                           ? "Select a season to view verified boat points, podium rates, and standings."
                           : predictedDataset
                              ? `Showing projected standings for ${predictedDataset.stageLabel}.`
                              : "Select a season to view projected standings and top-3 probabilities."}
                     </p>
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
                           <div className="select is-fullwidth">
                              <select
                                 id="season-filter"
                                 value={selectedSeasonId}
                                 onChange={(e) => setSelectedSeasonId(e.target.value)}
                                 style={{
                                    backgroundColor: "#ffffff",
                                    color: SEA_THEME.navy,
                                    borderColor: SEA_THEME.border,
                                 }}
                              >
                                 <option value="">-- Choose a season --</option>
                                 {STATIC_SEASONS.map((season) => (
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
            </div>

            {/* Navigation Tabs (Top, after filter) */}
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

            {/* Tab Content */}
            {/* Tab Content */}
            {!selectedSeasonId ? (
               <div className="p-6 has-text-centered" style={cardStyle}>
                  <p className="title is-6 mb-2" style={{ color: SEA_THEME.navy }}>
                     No season selected
                  </p>
                  <p className="is-size-7" style={{ color: SEA_THEME.slate }}>
                     {activeTab === "actual"
                        ? "Choose a season above to display the charts and boat breakdown."
                        : "Choose a season above to display the forecast charts and projected rankings."}
                  </p>
               </div>
            ) : activeTab === "actual" ? (
               !realDataset ? (
                  <div className="p-6 has-text-centered" style={cardStyle}>
                     <p className="title is-6 mb-2" style={{ color: SEA_THEME.navy }}>
                        No season selected
                     </p>
                     <p className="is-size-7" style={{ color: SEA_THEME.slate }}>
                        Choose a season above to display the charts and boat breakdown.
                     </p>
                  </div>
               ) : (
                  <>
                     <div className="columns is-multiline mb-4">
                        <div className="column is-4">
                           <div className="p-4 has-text-centered" style={cardStyle}>
                              <p className="heading" style={{ color: SEA_THEME.slate }}>
                                 Stages Completed
                              </p>
                              <p className="title is-4" style={{ color: SEA_THEME.oceanBlue }}>
                                 {realDataset.summary.stagesCompleted}
                              </p>
                           </div>
                        </div>
                        <div className="column is-4">
                           <div className="p-4 has-text-centered" style={cardStyle}>
                              <p className="heading" style={{ color: SEA_THEME.slate }}>
                                 Current Leader
                              </p>
                              <p className="title is-5" style={{ color: SEA_THEME.teal }}>
                                 {realDataset.summary.topBoat}
                              </p>
                           </div>
                        </div>
                        <div className="column is-4">
                           <div className="p-4 has-text-centered" style={cardStyle}>
                              <p className="heading" style={{ color: SEA_THEME.slate }}>
                                 Avg Points / Entry
                              </p>
                              <p className="title is-4" style={{ color: SEA_THEME.cyan }}>
                                 {realDataset.summary.avgPoints}
                              </p>
                           </div>
                        </div>
                     </div>

                     <div className="columns is-multiline mb-5">
                        <div className="column is-6">
                           <HorizontalBarChart
                              title="Total Points by Boat"
                              subtitle="Cumulative points across completed stages"
                              rows={realDataset.boats}
                              valueKey="points"
                              maxValue={maxRealPoints}
                              formatValue={(v) => `${v} pts`}
                              useMultiColor
                           />
                        </div>
                        <div className="column is-6">
                           <HorizontalBarChart
                              title="Top-3 Finish Rate"
                              subtitle="Share of stages finished on the podium"
                              rows={realDataset.boats}
                              valueKey="top3Rate"
                              maxValue={1}
                              formatValue={(v) => `${Math.round(v * 100)}%`}
                              barColor={SEA_THEME.teal}
                           />
                        </div>
                     </div>

                     <div className="p-4 table-container" style={cardStyle}>
                        <table
                           className="table is-fullwidth is-narrow stats-table mb-0"
                           style={{ backgroundColor: "transparent", color: SEA_THEME.navy }}
                        >
                           <thead>
                              <tr>
                                 <th style={{ color: SEA_THEME.slate }}>Boat</th>
                                 <th style={{ color: SEA_THEME.slate }}>Club</th>
                                 <th className="has-text-right" style={{ color: SEA_THEME.slate }}>
                                    Points
                                 </th>
                                 <th className="has-text-right" style={{ color: SEA_THEME.slate }}>
                                    Top-3 Rate
                                 </th>
                              </tr>
                           </thead>
                           <tbody>
                              {realDataset.boats.map((boat) => (
                                 <tr key={boat.shipId}>
                                    <td className="has-text-link has-text-weight-semibold">{boat.name}</td>
                                    <td style={{ color: SEA_THEME.slate }}>{boat.club}</td>
                                    <td className="has-text-right has-text-weight-medium" style={{ color: SEA_THEME.oceanBlue }}>
                                       {boat.points}
                                    </td>
                                    <td className="has-text-right has-text-weight-medium" style={{ color: SEA_THEME.teal }}>
                                       {Math.round(boat.top3Rate * 100)}%
                                    </td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  </>
               )
            ) : !predictedDataset ? (
               <div className="p-6 has-text-centered" style={cardStyle}>
                  <p className="title is-6 mb-2" style={{ color: SEA_THEME.navy }}>
                     No season selected
                  </p>
                  <p className="is-size-7" style={{ color: SEA_THEME.slate }}>
                     Choose a season above to display the forecast charts and projected rankings.
                  </p>
               </div>
            ) : (
               <>
                  <div className="columns is-multiline mb-5">
                     <div className="column is-6">
                        <HorizontalBarChart
                           title="Top-3 Probability"
                           subtitle="Estimated likelihood of finishing on the podium"
                           rows={predictedDataset.boats}
                           valueKey="top3Prob"
                           maxValue={1}
                           formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                           barColor={SEA_THEME.cyan}
                        />
                     </div>
                     <div className="column is-6">
                        <HorizontalBarChart
                           title="Projected Score"
                           subtitle="Composite stage ranking score"
                           rows={predictedDataset.boats}
                           valueKey="score"
                           maxValue={100}
                           formatValue={(v) => v.toFixed(1)}
                           barColor={SEA_THEME.amber}
                        />
                     </div>
                  </div>

                  <div className="p-4 table-container" style={cardStyle}>
                     <table
                        className="table is-fullwidth is-narrow stats-table mb-0"
                        style={{ backgroundColor: "transparent", color: SEA_THEME.navy }}
                     >
                        <thead>
                           <tr>
                              <th style={{ color: SEA_THEME.slate }}>Rank</th>
                              <th style={{ color: SEA_THEME.slate }}>Boat</th>
                              <th style={{ color: SEA_THEME.slate }}>Club</th>
                              <th className="has-text-right" style={{ color: SEA_THEME.slate }}>
                                 Top-3 Prob
                              </th>
                              <th className="has-text-right" style={{ color: SEA_THEME.slate }}>
                                 Score
                              </th>
                           </tr>
                        </thead>
                        <tbody>
                           {predictedDataset.boats.map((boat) => (
                              <tr key={boat.shipId}>
                                 <td>
                                    <span
                                       className="tag is-rounded"
                                       style={{ backgroundColor: "#e0f2fe", color: SEA_THEME.oceanBlue, fontWeight: 600 }}
                                    >
                                       #{boat.rank}
                                    </span>
                                 </td>
                                 <td className="has-text-link has-text-weight-semibold">{boat.name}</td>
                                 <td style={{ color: SEA_THEME.slate }}>{boat.club}</td>
                                 <td className="has-text-right has-text-weight-medium" style={{ color: SEA_THEME.cyan }}>
                                    {(boat.top3Prob * 100).toFixed(1)}%
                                 </td>
                                 <td className="has-text-right has-text-weight-medium" style={{ color: SEA_THEME.amber }}>
                                    {boat.score.toFixed(1)}
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </>
            )}
         </div>
      </section>
   );
}

export default Statistics;