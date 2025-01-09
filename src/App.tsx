import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import NetworkForm, { NetworkFormHandle } from './components/NetworkForm'
import SubnetSummary from './components/SubnetSummary'
import Header from './components/Header'
import PlanOverview from './components/PlanOverview'
import AddressMap from './components/AddressMap'
import FreeBlocks from './components/FreeBlocks'
import PlanError from './components/PlanError'
import PlanActions from './components/PlanActions'
import { NetworkFormData } from './validation/networkFormSchema'
import Network from './models/Network'
import IPAddress from './models/IPAddress'
import { planVLSM } from './services/subnetting'
import { decodeState, encodeState } from './services/shareLink'
import DividingError from '@/exceptions/DividingError.ts'
import { Button } from '@/components/ui/button.tsx'
import { cn } from '@/utils/cn'

const defaultValues: NetworkFormData = {
  address: '192.168.1.0',
  mask: 24,
  subnets: [
    { name: 'LAN_A', size: 50 },
    { name: 'LAN_B', size: 20 },
    { name: 'LAN_C', size: 10 },
  ],
}

const example: NetworkFormData = {
  address: '172.16.0.0',
  mask: 22,
  subnets: [
    { name: 'Personnel', size: 250 },
    { name: 'Etudiants', size: 120 },
    { name: 'Wifi_Invites', size: 60 },
    { name: 'Serveurs', size: 28 },
    { name: 'Administration', size: 12 },
    { name: 'Lien_WAN', size: 2 },
  ],
}

const initialValues = decodeState(window.location.search) ?? defaultValues

function App() {
  // Disable scrolling on `<input type=number>`
  useEffect(() => {
    const handleWheel = function () {
      const activeElement = document.activeElement as HTMLElement

      if (
        activeElement.tagName === 'INPUT' &&
        (activeElement as HTMLInputElement).type === 'number'
      ) {
        activeElement.blur()
      }
    }

    document.addEventListener('wheel', handleWheel, { passive: false })

    return () => {
      document.removeEventListener('wheel', handleWheel)
    }
  }, [])

  const formRef = useRef<NetworkFormHandle>(null)
  const [data, setData] = useState<NetworkFormData>(initialValues)
  const [stale, setStale] = useState(false)
  const [allowOverflow, setAllowOverflow] = useState(false)
  const [active, setActive] = useState<number | null>(null)

  const onChange = useCallback((next: NetworkFormData | null) => {
    if (next) {
      setData(next)
      setStale(false)
    } else {
      setStale(true)
    }
  }, [])

  // Keep the address bar in sync so the current plan can be shared.
  useEffect(() => {
    if (data === defaultValues) return
    window.history.replaceState(
      null,
      '',
      window.location.pathname + encodeState(data),
    )
  }, [data])

  const result = useMemo(() => {
    const network = new Network(new IPAddress(data.address), data.mask)
    try {
      return {
        network,
        plan: planVLSM(network, data.subnets, {
          canUseNextNetwork: allowOverflow,
        }),
      }
    } catch (e) {
      if (e instanceof DividingError) {
        return { network, error: e }
      }
      throw e
    }
  }, [data, allowOverflow])

  return (
    <div className='flex min-h-screen flex-col'>
      <Header />

      <main className='mx-auto grid w-full max-w-7xl flex-1 items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)] lg:px-8 lg:py-8'>
        <aside className='lg:sticky lg:top-20 print:hidden'>
          <NetworkForm
            ref={formRef}
            defaultValues={initialValues}
            resetValues={defaultValues}
            example={example}
            onChange={onChange}
          />
          <p className='mt-3 px-1 text-xs text-muted-foreground'>
            Les sous-réseaux sont attribués du plus grand au plus petit. Les
            résultats se mettent à jour pendant la saisie.
          </p>
        </aside>

        <section
          aria-label='Résultats'
          aria-live='polite'
          className={cn('flex min-w-0 flex-col gap-4', stale && 'opacity-50')}
        >
          {result.error && (
            <PlanError
              error={result.error}
              network={result.network}
              onAllowOverflow={() => setAllowOverflow(true)}
              onUseNetwork={(address, mask) =>
                formRef.current?.setNetwork(address, mask)
              }
            />
          )}

          {result.plan && (
            <>
              {result.plan.overflow && (
                <div className='card flex flex-wrap items-center justify-between gap-3 border-warn/40 px-4 py-3 text-sm'>
                  <p>
                    <span className='font-medium text-warn'>
                      Débordement activé.
                    </span>{' '}
                    Certains sous-réseaux dépassent{' '}
                    <span className='tabular-nums'>
                      {result.plan.network.broadcastAddress.toString()}
                    </span>{' '}
                    et empiètent sur le réseau suivant.
                  </p>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => setAllowOverflow(false)}
                  >
                    Désactiver
                  </Button>
                </div>
              )}
              <PlanOverview plan={result.plan} />
              <AddressMap
                plan={result.plan}
                active={active}
                onActiveChange={setActive}
              />
              <SubnetSummary
                plan={result.plan}
                active={active}
                onActiveChange={setActive}
                actions={<PlanActions plan={result.plan} />}
              />
              {result.plan.free.length > 0 && (
                <FreeBlocks blocks={result.plan.free} />
              )}
            </>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
