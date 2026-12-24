import type { FinancialChartsModel, StoryView } from '../domain/index.ts'

type ChartsTableProps = {
  model: FinancialChartsModel
  view: StoryView
  onSelectFiling?: (filingId: string, filingIndex?: number) => void
  onJumpToFinding?: (findingId: string) => void
}

function TableFindingLink({
  findingId,
  label,
  tone = 'muted',
  onJumpToFinding,
}: {
  findingId: string
  label: string
  tone?: 'muted' | 'warning'
  onJumpToFinding?: (findingId: string) => void
}) {
  const colorClass =
    tone === 'warning'
      ? 'text-warning-ink decoration-warning/50'
      : 'text-accent decoration-accent/45'

  return (
    <a
      href={`#${findingId}`}
      onClick={(event) => {
        if (onJumpToFinding) {
          event.preventDefault()
          onJumpToFinding(findingId)
        }
      }}
      className={`ml-2 text-[12px] font-medium underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${colorClass}`}
    >
      {label}
    </a>
  )
}

export function ChartsTable({
  model,
  view,
  onSelectFiling,
  onJumpToFinding,
}: ChartsTableProps) {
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
          {model.years.map((col) => {
            const { findingMarkers } = col
            return (
              <tr key={col.financialYear}>
                <th
                  scope="row"
                  className="tabular-nums px-3.5 py-2.5 font-medium whitespace-nowrap text-ink"
                >
                  {col.filingId && onSelectFiling ? (
                    <button
                      type="button"
                      onClick={() =>
                        onSelectFiling(
                          col.filingId as string,
                          col.filingIndex ?? undefined,
                        )
                      }
                      className="cursor-pointer font-medium text-ink underline decoration-line underline-offset-4 hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      FY {col.financialYear}
                    </button>
                  ) : (
                    <span>FY {col.financialYear}</span>
                  )}

                  {col.isRevised ? (
                    findingMarkers.revisedId ? (
                      <TableFindingLink
                        findingId={findingMarkers.revisedId}
                        label="Revised"
                        onJumpToFinding={onJumpToFinding}
                      />
                    ) : (
                      <span className="ml-2 text-[12px] font-normal text-muted">
                        Revised
                      </span>
                    )
                  ) : null}
                </th>

                <td className="tabular-nums px-3.5 py-2.5 whitespace-nowrap">
                  {col.status === 'valid' ? (
                    <div>
                      <span className="font-semibold text-ink">
                        {col.revenue.display}
                      </span>
                      {col.isLikelyAdjusted && col.revenue.filedDisplay ? (
                        findingMarkers.unitMistakeId ? (
                          <TableFindingLink
                            findingId={findingMarkers.unitMistakeId}
                            label={`likely (filed ${col.revenue.filedDisplay})`}
                            tone="warning"
                            onJumpToFinding={onJumpToFinding}
                          />
                        ) : (
                          <span className="ml-1.5 text-[12px] text-warning-ink">
                            likely (filed {col.revenue.filedDisplay})
                          </span>
                        )
                      ) : null}
                      {col.isCheckUnit ? (
                        findingMarkers.unitMistakeId ? (
                          <TableFindingLink
                            findingId={findingMarkers.unitMistakeId}
                            label="check unit"
                            tone="warning"
                            onJumpToFinding={onJumpToFinding}
                          />
                        ) : (
                          <span className="ml-1.5 text-[12px] font-medium text-warning-ink">
                            check unit
                          </span>
                        )
                      ) : null}
                    </div>
                  ) : col.status === 'no_accounts' &&
                    findingMarkers.missingAccountsId ? (
                    <TableFindingLink
                      findingId={findingMarkers.missingAccountsId}
                      label={col.revenue.display}
                      tone="warning"
                      onJumpToFinding={onJumpToFinding}
                    />
                  ) : col.status === 'unreadable_figures' &&
                    findingMarkers.unreadableId ? (
                    <TableFindingLink
                      findingId={findingMarkers.unreadableId}
                      label={col.revenue.display}
                      tone="warning"
                      onJumpToFinding={onJumpToFinding}
                    />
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
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
