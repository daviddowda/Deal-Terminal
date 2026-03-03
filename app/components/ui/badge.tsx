import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline'
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
        {
          'bg-blue-600/20 text-blue-400 border border-blue-600/30': variant === 'default',
          'bg-slate-700/50 text-slate-300 border border-slate-600': variant === 'secondary',
          'bg-green-600/20 text-green-400 border border-green-600/30': variant === 'success',
          'bg-yellow-600/20 text-yellow-400 border border-yellow-600/30': variant === 'warning',
          'bg-red-600/20 text-red-400 border border-red-600/30': variant === 'danger',
          'bg-transparent border border-current': variant === 'outline',
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
