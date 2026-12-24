import type { FinancialChartsModel, StoryView } from '../domain/index.ts'

type ChartsTableProps = {
  model: FinancialChartsModel
  view: StoryView
}

export function ChartsTable({ model, view }: ChartsTableProps) {
  const viewLabel = view === 'likely' ? 'Likely reading' : 'As filed'

  return (
    <div className="overflow-x-auto rounded-[6px] border border-line bg-surface">
      <table className="w-full border-collapse text-left text-[14px]">
        <caption className="sr-only">
          Revenue, profit, and margin by financial year ({viewLabel})
        </caption>
        <thead>
          <tr className="border-b border-line bg-wash/70 text-[13px] font-semibold text-ink">
            <th scope="col" className="px-3.5 py-2.5 whitespace-nowrap">
              Financial year
            </th>
            <th scope="col" className="px-3.5 py-2.5 whitespace-nowrap">
              Revenue
            </th>
            <th scope="col" className="px-3.5 py-2.5 whitespace-nowrap">
              Rev. change
            </th>
            <th scope="col" className="px-3.5 py-2.5 whitespace-nowrap">
              Profit / loss
            </th>
            <th scope="col" className="px-3.5 py-2.5 whitespace-nowrap">
              Profit change
            </th>
            <th scope="col" className="px-3.5 py-2.5 whitespace-nowrap">
              Margin
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {model.years.map((col) => (
            <tr key={col.financialYear}>
              <th
                scope="row"
                className="tabular-nums px-3.5 py-2.5 font-medium whitespace-nowrap text-ink"
              >
                <span>FY {col.financialYear}</span>
                {col.isRevised ? (
                  <span className="ml-2 text-[12px] font-normal text-muted">
                    Revised
                  </span>
                ) : null}
              </th>

              <td className="tabular-nums px-3.5 py-2.5 whitespace-nowrap">
                {col.status === 'valid' ? (
                  <div>
                    <span className="font-semibold text-ink">
                      {col.revenue.display}
                    </span>
                    {col.isLikelyAdjusted && col.revenue.filedDisplay ? (
                      <span className="ml-1.5 text-[12px] text-warning-ink">
                        likely (filed {col.revenue.filedDisplay})
                      </span>
                    ) : null}
                    {col.isCheckUnit ? (
                      <span className="ml-1.5 text-[12px] font-medium text-warning-ink">
                        check unit
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <span className="text-muted">{col.revenue.display}</span>
                )}
              </td>

              <td className="tabular-nums px-3.5 py-2.5 whitespace-nowrap text-muted">
                {col.revenue.changeDisplay}
              </td>

              <td className="tabular-nums px-3.5 py-2.5 whitespace-nowrap">
                {col.status === 'valid' ? (
                  <div>
                    <span
                      className={`font-semibold ${
                        col.profit.isLoss ? 'text-loss' : 'text-profit'
                      }`}
                    >
                      {col.profit.display}
                      {col.profit.isLoss ? ' loss' : ''}
                    </span>
                    {col.isLikelyAdjusted && col.profit.filedDisplay ? (
                      <span className="ml-1.5 text-[12px] text-warning-ink">
                        likely (filed {col.profit.filedDisplay})
                      </span>
                    ) : null}
                    {col.isCheckUnit ? (
                      <span className="ml-1.5 text-[12px] font-medium text-warning-ink">
                        check unit
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <span className="text-muted">{col.profit.display}</span>
                )}
              </td>

              <td className="tabular-nums px-3.5 py-2.5 whitespace-nowrap text-muted">
                {col.profit.changeDisplay}
              </td>

              <td className="tabular-nums px-3.5 py-2.5 whitespace-nowrap text-muted">
                {col.marginDisplay ?? '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
