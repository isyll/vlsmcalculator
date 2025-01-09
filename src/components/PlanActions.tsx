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
        title='Copier le tableau pour le coller dans un tableur'
        onClick={() => copy('table', toTsv(planToRows(plan)))}
      >
        {copied === 'table' ? <Check className='text-accent' /> : <Table2 />}
        {copied === 'table' ? 'Copié' : 'Copier'}
      </Button>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        title='Télécharger en CSV'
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
        title='Copier le lien de ce plan'
        onClick={() => copy('link', window.location.href)}
      >
        {copied === 'link' ? <Check className='text-accent' /> : <Link2 />}
        {copied === 'link' ? 'Copié' : 'Lien'}
      </Button>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        title='Imprimer ou enregistrer en PDF'
        onClick={() => window.print()}
      >
        <Printer />
        Imprimer
      </Button>
    </div>
  )
}

export default PlanActions
