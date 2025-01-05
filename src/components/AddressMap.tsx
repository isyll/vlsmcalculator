import { FC } from 'react'
import { VLSMPlan } from '@/services/subnetting'
import { subnetColor } from '@/utils/colors'
import { formatNumber } from '@/utils/format'
import { cn } from '@/utils/cn'
import IPAddress from '@/models/IPAddress'

type AddressMapProps = Readonly<{
  plan: VLSMPlan
  active: number | null
  onActiveChange: (index: number | null) => void
}>

type Segment =
  | {
      kind: 'subnet'
      start: number
      size: number
      index: number
      label: string
    }
  | { kind: 'free'; start: number; size: number; label: string }

const AddressMap: FC<AddressMapProps> = ({ plan, active, onActiveChange }) => {
  const start = plan.network.networkAddress.toInteger()
  const segments: Segment[] = [
    ...plan.allocations.map((item) => ({
      kind: 'subnet' as const,
      start: item.network.networkAddress.toInteger(),
      size: item.network.size,
      index: item.index,
      label: `${item.name} · ${item.network.toString()} · ${formatNumber(item.network.hostCount)} hosts`,
    })),
    ...plan.free.map((block) => ({
      kind: 'free' as const,
      start: block.networkAddress.toInteger(),
      size: block.size,
      label: `Free · ${block.toString()}`,
    })),
  ].sort((a, b) => a.start - b.start)

  const span = Math.max(
    plan.network.size,
    ...segments.map((segment) => segment.start + segment.size - start),
  )
  const end = IPAddress.fromInteger(start + span - 1)
  const boundary = (plan.network.size / span) * 100

  return (
    <section aria-labelledby='map-heading' className='card p-4 sm:p-5'>
      <div className='flex flex-wrap items-baseline justify-between gap-2'>
        <h2 id='map-heading' className='eyebrow'>
          Address map
        </h2>
        <p className='font-mono text-xs text-muted-foreground'>
          {formatNumber(span)} addresses
        </p>
      </div>

      <div className='relative mt-4'>
        <div className='flex h-12 w-full overflow-hidden rounded-md border border-border bg-background'>
          {segments.map((segment) => {
            const width = `${(segment.size / span) * 100}%`
            if (segment.kind === 'free') {
              return (
                <div
                  key={`free-${segment.start}`}
                  title={segment.label}
                  className='free-stripes h-full'
                  style={{ width }}
                />
              )
            }
            const dimmed = active !== null && active !== segment.index
            return (
              <button
                key={`subnet-${segment.index}`}
                type='button'
                title={segment.label}
                aria-label={segment.label}
                onMouseEnter={() => onActiveChange(segment.index)}
                onMouseLeave={() => onActiveChange(null)}
                onFocus={() => onActiveChange(segment.index)}
                onBlur={() => onActiveChange(null)}
                className={cn(
                  'relative h-full min-w-[3px] overflow-hidden border-r border-surface/80 text-left transition-opacity duration-200 last:border-r-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground',
                  dimmed && 'opacity-30',
                )}
                style={{ width, backgroundColor: subnetColor(segment.index) }}
              >
                {segment.size / span > 0.14 && (
                  <span className='absolute inset-x-2 top-1/2 -translate-y-1/2 truncate text-xs font-medium text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.35)]'>
                    {
                      plan.allocations.find(
                        (item) => item.index === segment.index,
                      )?.name
                    }
                  </span>
                )}
              </button>
            )
          })}
        </div>
        {plan.overflow && (
          <div
            aria-hidden='true'
            className='pointer-events-none absolute -bottom-1 -top-1 w-0.5 bg-warn'
            style={{ left: `calc(${boundary}% - 1px)` }}
          />
        )}
      </div>

      <div className='mt-2 flex justify-between gap-4 font-mono text-[0.7rem] text-muted-foreground'>
        <span>{plan.network.networkAddress.toString()}</span>
        {plan.overflow && (
          <span className='text-warn'>end of {plan.network.toString()}</span>
        )}
        <span>{end.toString()}</span>
      </div>

      <ul className='mt-4 flex flex-wrap gap-1.5'>
        {plan.allocations.map((item) => (
          <li key={item.index}>
            <button
              type='button'
              onMouseEnter={() => onActiveChange(item.index)}
              onMouseLeave={() => onActiveChange(null)}
              onFocus={() => onActiveChange(item.index)}
              onBlur={() => onActiveChange(null)}
              className={cn(
                'inline-flex items-center gap-2 rounded-md border border-border px-2 py-1 text-xs transition-colors hover:bg-muted',
                active === item.index && 'bg-muted',
              )}
            >
              <span
                aria-hidden='true'
                className='size-2 rounded-full'
                style={{ backgroundColor: subnetColor(item.index) }}
              />
              <span className='font-medium'>{item.name}</span>
              <span className='font-mono text-muted-foreground'>
                /{item.network.mask}
              </span>
            </button>
          </li>
        ))}
        {plan.free.length > 0 && (
          <li className='inline-flex items-center gap-2 px-2 py-1 text-xs text-muted-foreground'>
            <span
              aria-hidden='true'
              className='free-stripes size-2.5 rounded-sm border border-border'
            />
            Free
          </li>
        )}
      </ul>
    </section>
  )
}

export default AddressMap
