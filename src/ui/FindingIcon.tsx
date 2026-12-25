import {
  AlertTriangle,
  CalendarClock,
  CalendarDays,
  Clock,
  Copy,
  FileCheck2,
  FileSpreadsheet,
  FileWarning,
  FileX2,
  Files,
  History,
  Info,
  Scale,
  UserX,
} from 'lucide-react'

export function FindingIcon({
  kind,
  className = 'h-4 w-4',
}: {
  kind: string
  className?: string
}) {
  switch (kind) {
    case 'unit_mistake':
      return <Scale className={className} aria-hidden="true" />
    case 'loan_repayment_before_registration':
    case 'unmatched_loan_repayment':
    case 'filed_before_incorporation':
    case 'filed_in_future':
    case 'accounts_before_year_end':
      return <CalendarClock className={className} aria-hidden="true" />
    case 'missing_accounts':
      return <FileX2 className={className} aria-hidden="true" />
    case 'missing_annual_returns':
      return <Files className={className} aria-hidden="true" />
    case 'same_id_conflict':
      return <Copy className={className} aria-hidden="true" />
    case 'duplicate_filing':
      return <FileCheck2 className={className} aria-hidden="true" />
    case 'mixed_date_formats':
      return <CalendarDays className={className} aria-hidden="true" />
    case 'mixed_units':
      return <FileSpreadsheet className={className} aria-hidden="true" />
    case 'revised_accounts':
      return <History className={className} aria-hidden="true" />
    case 'late_accounts':
      return <Clock className={className} aria-hidden="true" />
    case 'part_first_year':
      return <Info className={className} aria-hidden="true" />
    case 'unreadable_accounts_figures':
      return <FileWarning className={className} aria-hidden="true" />
    case 'director_joined_twice':
    case 'director_left_not_on_board':
      return <UserX className={className} aria-hidden="true" />
    default:
      return <AlertTriangle className={className} aria-hidden="true" />
  }
}
