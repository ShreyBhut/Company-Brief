import type { CSSProperties } from 'react'

export const HATCH_STYLE: Record<'revenue' | 'profit' | 'loss', CSSProperties> =
  {
    revenue: {
      backgroundImage:
        'repeating-linear-gradient(135deg, #14213d 0 5px, #d7dfec 5px 10px)',
    },
    profit: {
      backgroundImage:
        'repeating-linear-gradient(135deg, #0f7653 0 5px, #d2ebe2 5px 10px)',
    },
    loss: {
      backgroundImage:
        'repeating-linear-gradient(135deg, #b42318 0 5px, #f7d6d3 5px 10px)',
    },
  }
