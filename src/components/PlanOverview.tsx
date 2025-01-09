import { FC, ReactNode } from 'react'
import { VLSMPlan } from '@/services/subnetting'
import { formatNumber, formatPercent } from '@/utils/format'

type StatProps = Readonly<{
  label: string
  value: ReactNode
  detail?: ReactNode
}>

const Stat: FC<StatProps> = ({ label, value, detail }) => (
  <div className='card flex min-w-0 flex-col p-3.5 sm:p-4'>
    <p className='text-sm text-muted-foreground'>{label}</p>
    <p className='mt-1 break-words text-lg font-semibold tabular-nums'>
      {value}
    </p>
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
        label='Réseau'
        value={network.toString()}
        detail={`${network.subnetMask} · ${formatNumber(network.hostCount)} hôtes`}
      />
      <Stat
        label='Hôtes demandés'
        value={formatNumber(requested)}
        detail={`${allocations.length} sous-réseau${allocations.length > 1 ? 'x' : ''} · ${formatNumber(usable)} utilisables · ${formatPercent(requested / usable)} d’utilisation`}
      />
      <Stat
        label='Espace attribué'
        value={`${formatNumber(allocated)} / ${formatNumber(network.size)}`}
        detail={`${formatPercent(allocated / network.size)} du réseau`}
      />
      <Stat
        label='Libre'
        value={formatNumber(freeAddresses)}
        detail={
          free.length > 0
            ? `Prochaine adresse libre : ${free[0].networkAddress}`
            : 'Plus d’espace libre'
        }
      />
    </div>
  )
}

export default PlanOverview
