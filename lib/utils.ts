import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRating(rating: number): string {
  return rating.toFixed(1)
}

export function formatYear(dateStr: string | null | undefined): string {
  if (!dateStr) return 'N/D'
  return new Date(dateStr).getFullYear().toString()
}

export function formatRuntime(minutes: number | null | undefined): string {
  if (!minutes) return 'N/D'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}min`
  return `${h}h ${m}min`
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return 'N/D'
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength).trimEnd() + '…'
}

export function getRatingColor(rating: number): string {
  if (rating >= 7.5) return 'text-green-400'
  if (rating >= 6) return 'text-yellow-400'
  if (rating >= 5) return 'text-orange-400'
  return 'text-red-400'
}
