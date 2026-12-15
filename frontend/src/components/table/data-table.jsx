/**
 * @param {object} props
 * @param {TableColumn[]} props.columns
 * @param {Array<any>} props.rows
 * @param {(row: any, index: number) => string | number} props.getRowKey
 * @param {(row: any, index: number) => string | undefined} [props.getRowClassName]
 * @param {boolean} [props.loading=false]
 * @param {string} [props.emptyMessage='No records found.']
 * @param {string} [props.tableClass='is-fullwidth is-hoverable has-background-light has-text-dark']
 * @param {string} [props.thRowBgClass='is-info']
 * @param {string} [props.rowBgClass='has-background-info-light']
 * @param {string} [props.borderColor='#06b6d4']
 * @param {boolean} [props.bordered=false]
 * @param {string} [props.cellFontSize='clamp(0.75rem, 2.2vw, 0.925rem)']
 */
export function DataTable({
  columns,
  rows,
  getRowKey,
  getRowClassName,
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

        <tbody className="has-text-dark">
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
            rows.map((row, rowIndex) => {
              const customBgClass = getRowClassName?.(row, rowIndex);
              const activeRowClass = customBgClass || rowBgClass;

              return (
                <tr key={getRowKey(row, rowIndex)} className={activeRowClass}>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`${getAlignClass(col.align)} is-vcentered ${activeRowClass} has-text-dark`}
                      style={{
                        ...cellBorderStyle,
                        fontSize: col.cellFontSize ?? cellFontSize,
                      }}
                    >
                      {col.render(row, rowIndex)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
