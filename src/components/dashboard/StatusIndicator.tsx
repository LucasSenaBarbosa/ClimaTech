import type { IndicatorStatus } from '@/types'

interface StatusIndicatorProps {
  status: IndicatorStatus
  size?: 'sm' | 'md'
}

const colorMap: Record<IndicatorStatus, string> = {
  ok: '#22c55e',
  warning: '#eab308',
  critical: '#ef4444',
}

const labelMap: Record<IndicatorStatus, string> = {
  ok: 'Normal',
  warning: 'Atenção',
  critical: 'Crítico',
}

export function StatusIndicator({ status, size = 'md' }: StatusIndicatorProps) {
  const dotSize = size === 'sm' ? 8 : 12
  const textClass = size === 'sm' ? 'text-xs' : 'text-sm'

  return (
    <span className={`inline-flex items-center gap-1.5 ${textClass} font-medium`}>
      <span
        className="rounded-full shrink-0"
        style={{
          width: dotSize,
          height: dotSize,
          backgroundColor: colorMap[status],
        }}
        aria-hidden="true"
      />
      <span style={{ color: colorMap[status] }}>{labelMap[status]}</span>
    </span>
  )
}
