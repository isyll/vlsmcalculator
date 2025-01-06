import { FC, ReactNode } from 'react'
import { VLSMPlan } from '@/services/subnetting'
import { formatNumber, formatPercent } from '@/utils/format'

type StatProps = Readonly<{
  label: string
  value: ReactNode
  detail?: ReactNode
  ratio?: number
}>

const Stat: FC<StatProps> = ({ label, value, detail, ratio }) => (
  <div className='card flex min-w-0 flex-col p-3.5 sm:p-4'>
    <p className='eyebrow'>{label}</p>
    <p className='mt-2 break-words font-mono text-base font-semibold tracking-tight sm:text-lg'>
      {value}
    </p>
    {ratio !== undefined && (
      <div className='mt-2 h-1.5 overflow-hidden rounded-full bg-muted'>
        <div
          className='h-full rounded-full bg-accent transition-[width] duration-500'
          style={{ width: `${Math.min(ratio, 1) * 100}%` }}
        />
      </div>
    )}
    {detail && <p className='mt-1.5 text-xs text-muted-foreground'>{detail}</p>}
  </div>
)

type PlanOverviewProps = Readonly<{ plan: VLSMPlan }>

const PlanOverview: FC<PlanOverviewProps> = ({ plan }) => {
  const { network, allocations, free, allocated } = plan
  const requested = allocations.reduce((acc, item) => acc + item.size, 0)
  const usable = allocations.reduce(
    (acc, item) => acc + item.network.hostCount,
    0,
  )
  const freeAddresses = free.reduce((acc, block) => acc + block.size, 0)

  return (
    <div className='grid grid-cols-2 gap-3 xl:grid-cols-4'>
      <Stat
        label='Network'
        value={network.toString()}
        detail={`${network.subnetMask} · ${formatNumber(network.hostCount)} hosts`}
      />
      <Stat
        label='Hosts requested'
        value={formatNumber(requested)}
        detail={`${allocations.length} subnet${allocations.length > 1 ? 's' : ''} · ${formatNumber(usable)} usable · ${formatPercent(requested / usable)} efficiency`}
      />
      <Stat
        label='Space allocated'
        value={`${formatNumber(allocated)} / ${formatNumber(network.size)}`}
        ratio={allocated / network.size}
        detail={`${formatPercent(allocated / network.size)} of the network`}
      />
      <Stat
        label='Free'
        value={formatNumber(freeAddresses)}
        detail={
          free.length > 0
            ? `Next available: ${free[0].networkAddress}`
            : 'No space left'
        }
      />
    </div>
  )
}

export default PlanOverview
