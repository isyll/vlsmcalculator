import { FC, ReactNode } from 'react'
import { FaGithub } from 'react-icons/fa'

const Logo: FC = () => (
  <svg viewBox='0 0 32 32' aria-hidden='true' className='size-7 shrink-0'>
    <rect width='32' height='32' rx='8' className='fill-foreground' />
    <rect x='7' y='8' width='18' height='3.5' rx='1.75' fill='#3bb3bc' />
    <rect x='7' y='14.25' width='11' height='3.5' rx='1.75' fill='#f08a4b' />
    <rect x='7' y='20.5' width='6' height='3.5' rx='1.75' fill='#6c7ee1' />
    <rect
      x='14.5'
      y='20.5'
      width='3.5'
      height='3.5'
      rx='1.75'
      className='fill-background'
      opacity='0.6'
    />
  </svg>
)

type HeaderProps = Readonly<{ children?: ReactNode }>

const Header: FC<HeaderProps> = ({ children }) => (
  <header className='sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur print:static print:border-0'>
    <div className='mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8'>
      <a href='./' className='flex items-center gap-2.5'>
        <Logo />
        <span className='font-semibold tracking-tight'>VLSM Calculator</span>
        <span className='hidden rounded border border-border px-1.5 py-0.5 font-mono text-[0.65rem] text-muted-foreground sm:inline'>
          IPv4
        </span>
      </a>
      <div className='flex items-center gap-1 print:hidden'>
        {children}
        <a
          href='https://github.com/isyll/vlsmcalculator'
          target='_blank'
          rel='noreferrer'
          aria-label='Source code on GitHub'
          className='inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
        >
          <FaGithub className='size-[1.1rem]' />
        </a>
      </div>
    </div>
  </header>
)

export default Header
