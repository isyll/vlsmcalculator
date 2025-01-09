import { FC } from 'react'

const Header: FC = () => (
  <header className='border-b border-border print:border-0'>
    <div className='mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8'>
      <a href='./' className='font-semibold'>
        Calculateur VLSM
      </a>
      <a
        href='https://github.com/isyll/vlsmcalculator'
        target='_blank'
        rel='noreferrer'
        className='text-sm text-muted-foreground hover:text-foreground hover:underline print:hidden'
      >
        GitHub
      </a>
    </div>
  </header>
)

export default Header
