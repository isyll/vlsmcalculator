import { FC } from 'react'
import { Check, Download, Link2, Printer, Table2 } from 'lucide-react'
import { Button } from './ui/button'
import { VLSMPlan } from '@/services/subnetting'
import {
  downloadFile,
  exportFilename,
  planToRows,
  toCsv,
  toTsv,
} from '@/services/export'
import { useCopy } from '@/hooks/useCopy'

type PlanActionsProps = Readonly<{ plan: VLSMPlan }>

const PlanActions: FC<PlanActionsProps> = ({ plan }) => {
  const { copied, copy } = useCopy()

  return (
    <div className='flex flex-wrap items-center gap-1 print:hidden'>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        title='Copy the table, ready to paste into a spreadsheet'
        onClick={() => copy('table', toTsv(planToRows(plan)))}
      >
        {copied === 'table' ? <Check className='text-accent' /> : <Table2 />}
        {copied === 'table' ? 'Copied' : 'Copy'}
      </Button>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        title='Download as CSV'
        onClick={() =>
          downloadFile(
            exportFilename(plan),
            toCsv(planToRows(plan)),
            'text/csv;charset=utf-8',
          )
        }
      >
        <Download />
        CSV
      </Button>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        title='Copy a link to this plan'
        onClick={() => copy('link', window.location.href)}
      >
        {copied === 'link' ? <Check className='text-accent' /> : <Link2 />}
        {copied === 'link' ? 'Copied' : 'Link'}
      </Button>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        title='Print or save as PDF'
        onClick={() => window.print()}
      >
        <Printer />
        Print
      </Button>
    </div>
  )
}

export default PlanActions
