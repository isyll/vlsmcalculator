import { FC } from 'react'
import { TriangleAlert } from 'lucide-react'
import DividingError, { ErrorType } from '@/exceptions/DividingError'
import Network from '@/models/Network'
import IPAddress from '@/models/IPAddress'
import { Button } from './ui/button'

type PlanErrorProps = Readonly<{
  error: DividingError
  network: Network
  onAllowOverflow: () => void
  onUseNetwork: (address: string, mask: number) => void
}>

const PlanError: FC<PlanErrorProps> = ({
  error,
  network,
  onAllowOverflow,
  onUseNetwork,
}) => {
  const fits =
    error.type === ErrorType.NotEnoughIPs ||
    error.type === ErrorType.SubnetSizeIsTooLarge
  const prefix =
    fits && error.required
      ? 32 - Math.ceil(Math.log2(error.required))
      : undefined
  const suggestion =
    prefix !== undefined && prefix >= 0
      ? new Network(
          IPAddress.fromInteger(network.networkAddress.toInteger()),
          prefix,
        )
      : undefined

  return (
    <div role='alert' className='card animate-fade-up border-warn/40 p-5'>
      <div className='flex gap-3'>
        <TriangleAlert className='mt-0.5 size-5 shrink-0 text-warn' />
        <div className='min-w-0'>
          <h2 className='font-semibold'>
            These subnets do not fit in {network.toString()}
          </h2>
          <p className='mt-1 text-sm text-muted-foreground'>{error.message}</p>
          {fits && (
            <div className='mt-4 flex flex-wrap gap-2'>
              {suggestion && (
                <Button
                  type='button'
                  onClick={() =>
                    onUseNetwork(
                      suggestion.networkAddress.toString(),
                      suggestion.mask,
                    )
                  }
                >
                  Use {suggestion.toString()}
                </Button>
              )}
              <Button type='button' variant='outline' onClick={onAllowOverflow}>
                Allow overflow into the next network
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PlanError
