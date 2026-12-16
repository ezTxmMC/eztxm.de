import { useTheme } from '@/lib/theme'

import { Icon } from './Icon'

export function ThemeToggle() {
  const [theme, toggle] = useTheme()
  const next = theme === 'light' ? 'dark' : 'light'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="grid size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg"
    >
      <Icon name={theme === 'light' ? 'moon' : 'sun'} size={19} />
    </button>
  )
}
