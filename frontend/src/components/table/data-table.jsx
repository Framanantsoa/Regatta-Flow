/**
 * @typedef {object} TableColumn
 * @property {string} key - Unique column key
 * @property {string} label - Column header text
 * @property {string} [align='left'] - 'left' | 'center' | 'right'
 * @property {string} [width] - Optional CSS width (e.g., '8rem')
 * @property {string} [cellFontSize] - Optional CSS font-size override for this column's cells
 * @property {(row: any, index: number) => import('react').ReactNode} render - Cell renderer
 */

/**
 * Reusable Bulma responsive data table with a single uniform row background,
 * dark text, and customizable border color.
 *
 * @param {object} props
 * @param {TableColumn[]} props.columns
 * @param {Array<any>} props.rows
 * @param {(row: any, index: number) => string | number} props.getRowKey
 * @param {boolean} [props.loading=false]
 * @param {string} [props.emptyMessage='No records found.']
 * @param {string} [props.tableClass='is-fullwidth is-hoverable has-background-light has-text-dark']
 * @param {string} [props.thRowBgClass='is-info']
 * @param {string} [props.rowBgClass='has-background-info-light']
 * @param {string} [props.borderColor='#06b6d4'] - CSS border color for cells/outer border
 * @param {boolean} [props.bordered=false] - Whether to draw full cell & outer borders (`is-bordered`)
 * @param {string} [props.cellFontSize='clamp(0.75rem, 2.2vw, 0.925rem)'] - Responsive font-size for row cells
 */
export function DataTable({
  columns,
  rows,
  getRowKey,
  loading = false,
  emptyMessage = 'No records found.',
  tableClass = 'is-fullwidth is-hoverable has-background-light has-text-dark',
  thRowBgClass = 'is-info',
  rowBgClass = 'has-background-info-light',
  borderColor = '#06b6d4',
  bordered = false,
  cellFontSize = 'clamp(0.75rem, 2.2vw, 0.925rem)',
}) {
  const getAlignClass = (align) => {
    if (align === 'right') return 'has-text-right';
    if (align === 'center') return 'has-text-centered';
    return '';
  };

  const cellBorderStyle = bordered
    ? { borderColor }
    : { borderColor, borderWidth: '0 0 1px', borderStyle: 'solid' };

  const tableBorderStyle = bordered ? { borderColor } : undefined;

  return (
    <div className="table-container">
      <table
        className={`table ${bordered ? 'is-bordered' : ''} ${tableClass}`}
        style={tableBorderStyle}
      >
        <thead className={thRowBgClass}>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`${getAlignClass(col.align)} ${thRowBgClass} has-text-dark`}
                style={{
                  ...(col.width ? { width: col.width } : {}),
                  ...cellBorderStyle,
                }}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className={`${rowBgClass} has-text-dark`}>
          {loading ? (
            <tr className={rowBgClass}>
              <td
                colSpan={columns.length}
                className={`has-text-centered py-5 ${rowBgClass} has-text-dark`}
                style={{
                  ...cellBorderStyle,
                  fontSize: cellFontSize,
                }}
              >
                Loading records...
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr className={rowBgClass}>
              <td
                colSpan={columns.length}
                className={`has-text-centered py-5 ${rowBgClass} has-text-dark`}
                style={{
                  ...cellBorderStyle,
                  fontSize: cellFontSize,
                }}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, rowIndex) => (
              <tr key={getRowKey(row, rowIndex)} className={rowBgClass}>
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`${getAlignClass(col.align)} is-vcentered ${rowBgClass} has-text-dark`}
                    style={{
                      ...cellBorderStyle,
                      fontSize: col.cellFontSize ?? cellFontSize,
                    }}
                  >
                    {col.render(row, rowIndex)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
