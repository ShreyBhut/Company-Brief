import type { FinancialChartsModel, StoryView } from '../domain/index.ts'
import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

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
  spaced = false,
  onJumpToFinding,
}: {
  findingId: string
  label: string
  tone?: 'muted' | 'warning'
  spaced?: boolean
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
      className={`${spaced ? 'mt-0.5 block w-fit' : 'inline-block'} text-[13px] font-medium underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${colorClass}`}
    >
      <KeepUnitsTogether text={label} />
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
            <th scope="col" className="px-3 py-2.5">
              Financial year
            </th>
            <th scope="col" className="px-3 py-2.5">
              Revenue
            </th>
            <th scope="col" className="px-3 py-2.5">
              Rev. change
            </th>
            <th scope="col" className="px-3 py-2.5">
              Profit / loss
            </th>
            <th scope="col" className="px-3 py-2.5">
              Profit change
            </th>
            <th scope="col" className="px-3 py-2.5">
              Margin
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {model.years.map((col) => {
            const { findingMarkers } = col
            return (
              <tr key={col.financialYear} className="align-top">
                <th
                  scope="row"
                  className="tabular-nums px-3 py-2.5 font-medium whitespace-nowrap text-ink"
                >
                  <div>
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
                  </div>

                  {col.isRevised ? (
                    findingMarkers.revisedId ? (
                      <TableFindingLink
                        findingId={findingMarkers.revisedId}
                        label="Revised"
                        spaced
                        onJumpToFinding={onJumpToFinding}
                      />
                    ) : (
                      <span className="mt-0.5 block text-[13px] font-normal text-muted">
                        Revised
                      </span>
                    )
                  ) : null}
                </th>

                <td className="tabular-nums px-3 py-2.5">
                  {col.status === 'valid' ? (
                    <div>
                      <span className="font-semibold whitespace-nowrap text-ink">
                        {col.revenue.display}
                      </span>
                      {col.isLikelyAdjusted && col.revenue.filedDisplay ? (
                        findingMarkers.unitMistakeId ? (
                          <TableFindingLink
                            findingId={findingMarkers.unitMistakeId}
                            label={`likely (filed ${col.revenue.filedDisplay})`}
                            tone="warning"
                            spaced
                            onJumpToFinding={onJumpToFinding}
                          />
                        ) : (
                          <span className="mt-0.5 block text-[13px] text-warning-ink">
                            <KeepUnitsTogether
                              text={`likely (filed ${col.revenue.filedDisplay})`}
                            />
                          </span>
                        )
                      ) : null}
                      {col.isCheckUnit ? (
                        findingMarkers.unitMistakeId ? (
                          <TableFindingLink
                            findingId={findingMarkers.unitMistakeId}
                            label="check unit"
                            tone="warning"
                            spaced
                            onJumpToFinding={onJumpToFinding}
                          />
                        ) : (
                          <span className="mt-0.5 block text-[13px] font-medium text-warning-ink">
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

                <td className="tabular-nums px-3 py-2.5 text-muted">
                  {col.revenue.changeDisplay}
                </td>

                <td className="tabular-nums px-3 py-2.5">
                  {col.status === 'valid' ? (
                    <div>
                      <span
                        className={`font-semibold whitespace-nowrap ${
                          col.profit.isLoss ? 'text-loss' : 'text-profit'
                        }`}
                      >
                        {col.profit.display}
                        {col.profit.isLoss ? ' loss' : ''}
                      </span>
                      {col.isLikelyAdjusted && col.profit.filedDisplay ? (
                        <span className="mt-0.5 block text-[13px] text-warning-ink">
                          <KeepUnitsTogether
                            text={`likely (filed ${col.profit.filedDisplay})`}
                          />
                        </span>
                      ) : null}
                      {col.isCheckUnit ? (
                        <span className="mt-0.5 block text-[13px] font-medium text-warning-ink">
                          check unit
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    <span className="text-muted">{col.profit.display}</span>
                  )}
                </td>

                <td className="tabular-nums px-3 py-2.5 text-muted">
                  {col.profit.changeDisplay}
                </td>

                <td className="tabular-nums px-3 py-2.5 whitespace-nowrap text-muted">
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
