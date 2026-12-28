import { SEA_THEME } from "./sea-theme";
import { StatsCard } from "./stats-card";

export function StatsTable({ columns = [], rows = [], rowKey = "shipId" }) {
   return (
      <StatsCard className="p-3 p-md-4 table-container">
         <table
            className="table is-fullwidth is-narrow stats-table mb-0"
            style={{ backgroundColor: "transparent", color: SEA_THEME.navy }}
         >
            <thead>
               <tr>
                  {columns.map((col) => (
                     <th
                        key={col.key}
                        className={col.align === "right" ? "has-text-right" : ""}
                        style={{ color: SEA_THEME.slate }}
                     >
                        {col.label}
                     </th>
                  ))}
               </tr>
            </thead>
            <tbody>
               {rows.map((row) => (
                  <tr key={row[rowKey]}>
                     {columns.map((col) => (
                        <td
                           key={col.key}
                           className={col.align === "right" ? "has-text-right" : ""}
                           style={col.cellStyle ? col.cellStyle(row) : undefined}
                        >
                           {col.render ? col.render(row) : row[col.key]}
                        </td>
                     ))}
                  </tr>
               ))}
            </tbody>
         </table>
      </StatsCard>
   );
}
