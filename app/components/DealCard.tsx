'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Deal } from '@/lib/types'
import { formatCurrency } from '@/lib/utils'
import { Building2, TrendingUp, DollarSign } from 'lucide-react'

interface DealCardProps {
  deal: Deal
}

export function DealCard({ deal }: DealCardProps) {
  const ebitdaMargin = deal.revenue > 0 ? ((deal.ebitda / deal.revenue) * 100).toFixed(1) : 'N/A'

  return (
    <Link href={`/deals/${deal.id}`}>
      <Card className="cursor-pointer transition-all hover:border-[#C8AA6E] hover:shadow-lg bg-white">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <CardTitle className="text-base text-[#003049]">{deal.companyName}</CardTitle>
            <Building2 className="h-4 w-4 text-[#C8AA6E]" />
          </div>
          <Badge variant="secondary" className="w-fit mt-2 bg-gray-100 text-gray-700">
            {deal.industry}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Revenue</span>
              <span className="font-semibold text-[#003049]">
                {deal.revenue > 0 ? formatCurrency(deal.revenue) : 'TBD'}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">EBITDA</span>
              <span className="font-semibold text-green-600">
                {deal.ebitda > 0 ? formatCurrency(deal.ebitda) : 'TBD'}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Margin</span>
              <span className="font-semibold text-[#C8AA6E]">
                {typeof ebitdaMargin === 'string' ? ebitdaMargin : `${ebitdaMargin}%`}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
