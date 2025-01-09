import networkFormSchema, {
  NetworkFormData,
} from '@/validation/networkFormSchema'
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ClipboardList, Plus, RotateCcw, Trash2 } from 'lucide-react'

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './ui/form'
import { Input } from './ui/input'
import { Button } from './ui/button'
import IPAddress from '@/models/IPAddress'
import Network from '@/models/Network'
import { subnetColor } from '@/utils/colors'
import { defaultSubnetName, formatNumber } from '@/utils/format'
import { parseSubnetList } from '@/utils/parseSubnetList'

export type NetworkFormHandle = {
  setNetwork: (address: string, mask: number) => void
}

type NetworkFormProps = Readonly<{
  defaultValues: NetworkFormData
  resetValues?: NetworkFormData
  example: NetworkFormData
  maxSubnets?: number
  onChange: (data: NetworkFormData | null) => void
}>

const NetworkForm = forwardRef<NetworkFormHandle, NetworkFormProps>(
  (
    {
      defaultValues,
      resetValues = defaultValues,
      example,
      onChange,
      maxSubnets = 64,
    },
    ref,
  ) => {
    const form = useForm<NetworkFormData>({
      resolver: zodResolver(networkFormSchema),
      defaultValues,
      mode: 'onChange',
    })
    const subnetsArray = useFieldArray({
      control: form.control,
      name: 'subnets',
    })
    const [pasting, setPasting] = useState(false)
    const [pasted, setPasted] = useState('')
    const preview = useMemo(() => parseSubnetList(pasted), [pasted])
    const values = useWatch({ control: form.control })
    const serialized = JSON.stringify(values)

    useImperativeHandle(ref, () => ({
      setNetwork: (address, mask) => {
        form.setValue('address', address, { shouldValidate: true })
        form.setValue('mask', mask, { shouldValidate: true })
      },
    }))

    useEffect(() => {
      const parsed = networkFormSchema.safeParse(JSON.parse(serialized))
      onChange(parsed.success ? parsed.data : null)
    }, [serialized, onChange])

    const parent = useMemo(() => {
      const mask = Number(values.mask)
      if (
        !values.address ||
        !IPAddress.isValidIP(values.address) ||
        !Number.isInteger(mask) ||
        mask < 0 ||
        mask > 32
      ) {
        return null
      }
      return new Network(new IPAddress(values.address), mask)
    }, [values.address, values.mask])

    const addSubnet = () => {
      if (subnetsArray.fields.length >= maxSubnets) return
      const names = new Set(
        form.getValues('subnets').map((subnet) => subnet.name),
      )
      let index = subnetsArray.fields.length
      while (names.has(defaultSubnetName(index))) index++
      subnetsArray.append({ name: defaultSubnetName(index), size: 10 })
    }

    const applyPasted = () => {
      if (preview.subnets.length === 0) return
      subnetsArray.replace(preview.subnets.slice(0, maxSubnets))
      setPasted('')
      setPasting(false)
    }

    return (
      <Form {...form}>
        <form
          onSubmit={(event) => event.preventDefault()}
          className='card flex flex-col'
          noValidate
        >
          <section
            aria-labelledby='network-heading'
            className='border-b border-border p-4 sm:p-5'
          >
            <h2 id='network-heading' className='mb-3 text-sm font-semibold'>
              Réseau
            </h2>
            <div className='flex items-start gap-2'>
              <FormField
                name='address'
                control={form.control}
                render={({ field }) => (
                  <FormItem className='flex-1 space-y-1.5'>
                    <FormLabel>Adresse</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type='text'
                        inputMode='decimal'
                        autoComplete='off'
                        spellCheck={false}
                        className='tabular-nums'
                        onChange={(event) => {
                          const [address, mask] = event.target.value.split('/')
                          field.onChange(address.trim())
                          if (mask !== undefined && mask.trim() !== '') {
                            form.setValue('mask', Number(mask), {
                              shouldValidate: true,
                            })
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <span
                aria-hidden='true'
                className='mt-8 tabular-nums text-lg text-muted-foreground'
              >
                /
              </span>
              <FormField
                control={form.control}
                name='mask'
                render={({ field }) => (
                  <FormItem className='w-20 space-y-1.5'>
                    <FormLabel>Préfixe</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type='number'
                        inputMode='numeric'
                        min={0}
                        max={32}
                        className='tabular-nums'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {parent && (
              <div className='mt-3 space-y-1 tabular-nums text-xs text-muted-foreground'>
                <p>
                  {parent.subnetMask.toString()} ·{' '}
                  {formatNumber(parent.hostCount)} hôtes utilisables
                </p>
                {parent.hasHostBitsSet && (
                  <p className='text-warn'>
                    Bits d’hôte ignorés, réseau utilisé : {parent.toString()}
                  </p>
                )}
              </div>
            )}
          </section>

          <section aria-labelledby='subnets-heading' className='p-4 sm:p-5'>
            <div className='mb-3 flex items-center justify-between'>
              <h2 id='subnets-heading' className='text-sm font-semibold'>
                Sous-réseaux{' '}
                <span className='text-foreground'>
                  {subnetsArray.fields.length}
                </span>
              </h2>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={addSubnet}
                disabled={subnetsArray.fields.length >= maxSubnets}
              >
                <Plus />
                Ajouter
              </Button>
            </div>

            <div className='grid grid-cols-[0.75rem_minmax(0,1fr)_5.5rem_2rem] items-center gap-x-2 pb-1.5 text-xs font-medium text-muted-foreground'>
              <span />
              <span>Nom</span>
              <span>Hôtes</span>
              <span />
            </div>

            <ul className='flex flex-col gap-2'>
              {subnetsArray.fields.map((field, index) => (
                <li
                  key={field.id}
                  className='grid grid-cols-[0.75rem_minmax(0,1fr)_5.5rem_2rem] items-start gap-x-2'
                >
                  <span
                    aria-hidden='true'
                    className='mt-3 size-2.5 rounded-full'
                    style={{ backgroundColor: subnetColor(index) }}
                  />
                  <FormField
                    control={form.control}
                    name={`subnets.${index}.name`}
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel className='sr-only'>
                          Nom du sous-réseau {index + 1}
                        </FormLabel>
                        <FormControl>
                          <Input type='text' autoComplete='off' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`subnets.${index}.size`}
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel className='sr-only'>
                          Hôtes du sous-réseau {index + 1}
                        </FormLabel>
                        <FormControl>
                          <Input
                            type='number'
                            inputMode='numeric'
                            min={2}
                            className='tabular-nums'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    className='size-9 hover:text-danger'
                    aria-label={`Supprimer le sous-réseau ${index + 1}`}
                    disabled={subnetsArray.fields.length === 1}
                    onClick={() => subnetsArray.remove(index)}
                  >
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>

            {pasting && (
              <div className='mt-4 rounded-md border border-border bg-background p-3'>
                <label
                  htmlFor='paste-list'
                  className='text-xs font-medium text-muted-foreground'
                >
                  Un sous-réseau par ligne : nom et nombre d’hôtes
                </label>
                <textarea
                  id='paste-list'
                  rows={5}
                  value={pasted}
                  onChange={(event) => setPasted(event.target.value)}
                  placeholder={'Ventes 120\nRH, 30\nLien_WAN 2'}
                  spellCheck={false}
                  className='mt-2 w-full resize-y rounded-md border border-border bg-surface px-3 py-2 tabular-nums text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30'
                />
                <p className='mt-1.5 text-xs text-muted-foreground'>
                  {preview.subnets.length} sous-réseau
                  {preview.subnets.length < 2 ? ' trouvé' : 'x trouvés'}
                  {preview.invalid > 0 &&
                    `, ${preview.invalid} ligne${preview.invalid < 2 ? ' ignorée' : 's ignorées'}`}
                </p>
                <div className='mt-3 flex items-center justify-end gap-2'>
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    onClick={() => setPasting(false)}
                  >
                    Annuler
                  </Button>
                  <Button
                    type='button'
                    size='sm'
                    disabled={preview.subnets.length === 0}
                    onClick={applyPasted}
                  >
                    Remplacer
                  </Button>
                </div>
              </div>
            )}

            <div className='mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4'>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                aria-expanded={pasting}
                onClick={() => setPasting((open) => !open)}
              >
                <ClipboardList />
                Coller une liste
              </Button>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                onClick={() => form.reset(example)}
              >
                Exemple
              </Button>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='ml-auto'
                onClick={() => form.reset(resetValues)}
              >
                <RotateCcw />
                Réinitialiser
              </Button>
            </div>
          </section>
        </form>
      </Form>
    )
  },
)

NetworkForm.displayName = 'NetworkForm'

export default NetworkForm
