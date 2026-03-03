import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

export function calculateIRR(
  initialInvestment: number,
  finalValue: number,
  years: number
): number {
  if (years <= 0 || initialInvestment <= 0) return 0
  return Math.pow(finalValue / initialInvestment, 1 / years) - 1
}
