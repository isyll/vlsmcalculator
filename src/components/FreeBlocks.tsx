import { FC } from 'react'
import Network from '@/models/Network'
import { formatNumber } from '@/utils/format'

type FreeBlocksProps = Readonly<{ blocks: Network[] }>

const FreeBlocks: FC<FreeBlocksProps> = ({ blocks }) => {
  const total = blocks.reduce((acc, block) => acc + block.size, 0)

  return (
    <section aria-labelledby='free-heading' className='card p-4 sm:p-5'>
      <h2 id='free-heading' className='text-sm font-semibold'>
        Blocs libres
      </h2>
      <p className='mt-1.5 text-sm text-muted-foreground'>
        {formatNumber(total)} adresses restantes pour de futurs sous-réseaux.
      </p>
      <ul className='mt-3 flex flex-wrap gap-2'>
        {blocks.map((block) => (
          <li
            key={block.toString()}
            className='rounded-md border border-border bg-background px-2.5 py-1.5 tabular-nums text-xs'
          >
            {block.toString()}
            <span className='text-muted-foreground'>
              {' '}
              · {formatNumber(block.hostCount)} hôtes
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default FreeBlocks
