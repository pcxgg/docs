// Synced from Evergreen (apps/docs/src/lib/utils.ts) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Evergreen adds type steps, radii and shadows that tailwind-merge does not know. Without this,
// `text-read` would be taken for a color and dropped when merged with `text-fg-muted`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['2xs', 'read', 'title', 'md', 'mono'],
      radius: ['xs', 'chip', 'control', 'panel', 'dialog', 'media', 'pill', 'round'],
      shadow: ['elevation-0', 'elevation-1', 'elevation-2', 'elevation-3', 'elevation-4', 'elevation-panel', 'elevation-glow'],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
