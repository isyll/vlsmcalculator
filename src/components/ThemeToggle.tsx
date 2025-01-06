import { FC } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'

const ThemeToggle: FC = () => {
  const { theme, toggle } = useTheme()
  const label =
    theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'

  return (
    <button
      type='button'
      onClick={toggle}
      aria-label={label}
      title={label}
      className='inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
    >
      {theme === 'dark' ? (
        <Sun className='size-[1.1rem]' />
      ) : (
        <Moon className='size-[1.1rem]' />
      )}
    </button>
  )
}

export default ThemeToggle
