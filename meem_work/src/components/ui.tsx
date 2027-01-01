import type { ReactNode } from 'react'

const files = import.meta.glob('../assets/uploads/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
export const asset = (name: string) => Object.entries(files).find(([p]) => p.split('/').pop()!.startsWith(name + '.'))?.[1]

/** Shows the supplied file untouched (no crop, no filter), or a labelled empty slot. */
export function Photo({ name, alt, slot, ratio, className = '' }: { name: string; alt: string; slot: string; ratio: string; className?: string }) {
  const src = asset(name)
  if (src) return <img src={src} alt={alt} className={`block h-auto w-full ${className}`} />
  return (
    <div role="img" aria-label={slot} style={{ aspectRatio: ratio }} className={`grid w-full place-items-center border border-dashed border-wine/50 bg-beige/60 p-5 text-center ${className}`}>
      <p className="text-sm text-wine">{slot}<span className="mt-1 block text-xs text-ink/70">Chờ ảnh gốc: {name}</span></p>
    </div>
  )
}

export const Wrap = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>
)

export const H2 = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <h2 className={`text-4xl sm:text-5xl ${className}`}>{children}</h2>
)

export function Ribbon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 80 64" className={className} fill="currentColor">
      <path d="M40 24C30 8 8 4 8 18s20 14 32 6Zm0 0c10-16 32-20 32-6S52 32 40 24Z" opacity=".9" />
      <path d="M37 26 22 60l9-4 5 8 8-36Zm6 0 15 34-9-4-5 8-8-36Z" opacity=".75" />
      <circle cx="40" cy="24" r="6" />
    </svg>
  )
}
