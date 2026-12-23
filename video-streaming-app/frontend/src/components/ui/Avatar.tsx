import { getInitial } from '@/utils/format'
import { cn } from '@/utils/cn'

export function Avatar({ src, name, size = 36, className }: { src?: string | null; name?: string | null; size?: number; className?: string }) {
  const initial = getInitial(name)
  if (src) {
    return (
      <img
        src={src}
        alt={name ?? 'Avatar'}
        className={cn('rounded-full object-cover bg-[#e9e9e9] flex-shrink-0', className)}
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <div
      className={cn('rounded-full bg-[#d7d7d7] text-[#444] flex items-center justify-center font-semibold flex-shrink-0', className)}
      style={{ width: size, height: size, fontSize: Math.max(12, size * 0.4) }}
      aria-label={name ?? 'Avatar'}
    >
      {initial}
    </div>
  )
}
