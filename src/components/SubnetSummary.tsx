import { FC, ReactNode } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table'
import { VLSMPlan } from '@/services/subnetting'
import { subnetColor } from '@/utils/colors'
import { formatNumber } from '@/utils/format'

type SubnetSummaryProps = Readonly<{
  plan: VLSMPlan
  active: number | null
  onActiveChange: (index: number | null) => void
  actions?: ReactNode
}>

const SubnetSummary: FC<SubnetSummaryProps> = ({
  plan,
  active,
  onActiveChange,
  actions,
}) => (
  <section aria-labelledby='subnets-table-heading' className='card min-w-0'>
    <div className='flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5'>
      <h2 id='subnets-table-heading' className='text-sm font-semibold'>
        Sous-réseaux{' '}
        <span className='text-foreground'>{plan.allocations.length}</span>
      </h2>
      {actions}
    </div>
    <Table>
      <TableHeader>
        <TableRow className='hover:bg-transparent'>
          <TableHead className='pl-4 sm:pl-5'>Sous-réseau</TableHead>
          <TableHead>Hôtes</TableHead>
          <TableHead>Réseau · masque</TableHead>
          <TableHead>Plage utilisable</TableHead>
          <TableHead className='pr-4 sm:pr-5'>
            Diffusion · masque inverse
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {plan.allocations.map((item) => {
          const { network } = item

          return (
            <TableRow
              key={item.index}
              data-state={active === item.index ? 'selected' : undefined}
              onMouseEnter={() => onActiveChange(item.index)}
              onMouseLeave={() => onActiveChange(null)}
            >
              <TableCell className='pl-4 sm:pl-5'>
                <span className='flex items-center gap-2.5 font-medium'>
                  <span
                    aria-hidden='true'
                    className='size-2.5 shrink-0 rounded-full'
                    style={{ backgroundColor: subnetColor(item.index) }}
                  />
                  {item.name}
                </span>
              </TableCell>
              <TableCell>
                <div
                  className='flex items-center gap-2.5'
                  title={`${formatNumber(network.hostCount - item.size)} non utilisés`}
                >
                  <span className='tabular-nums'>
                    {formatNumber(item.size)}
                    <span className='text-muted-foreground'>
                      {' '}
                      / {formatNumber(network.hostCount)}
                    </span>
                  </span>
                </div>
              </TableCell>
              <TableCell className='tabular-nums'>
                <span className='block'>
                  {network.networkAddress.toString()}
                  <span className='text-accent'>/{network.mask}</span>
                </span>
                <span className='block text-xs text-muted-foreground'>
                  {network.subnetMask.toString()}
                </span>
              </TableCell>
              <TableCell className='tabular-nums'>
                {network.firstHost.toString()}
                <span className='px-1.5 text-muted-foreground'>–</span>
                {network.lastHost.toString()}
              </TableCell>
              <TableCell className='pr-4 tabular-nums sm:pr-5'>
                <span className='block'>
                  {network.broadcastAddress.toString()}
                </span>
                <span className='block text-xs text-muted-foreground'>
                  {network.wildcardMask.toString()}
                </span>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  </section>
)

export default SubnetSummary
