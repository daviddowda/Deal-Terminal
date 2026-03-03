'use client'

import { useState } from 'react'
import { deals } from '@/lib/data'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatCurrency } from '@/lib/utils'
import { Briefcase, Search, Filter, MapPin, Users, TrendingUp, Building2, Calendar, ExternalLink } from 'lucide-react'
import Link from 'next/link'

export default function LibraryPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterIndustry, setFilterIndustry] = useState<string>('all')
  const [filterStage, setFilterStage] = useState<string>('all')

  const industries = Array.from(new Set(deals.map(d => d.industry)))
  const stages = ['Lead', 'NDA', 'LOI', 'Diligence', 'Closing']

  const filteredDeals = deals.filter(deal => {
    const matchesSearch =
      deal.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deal.industry.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deal.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deal.description.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesIndustry = filterIndustry === 'all' || deal.industry === filterIndustry
    const matchesStage = filterStage === 'all' || deal.stage === filterStage

    return matchesSearch && matchesIndustry && matchesStage
  })

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b-2 border-[#003049] bg-[#003049]">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center space-x-3">
            <Briefcase className="h-7 w-7 text-[#C8AA6E]" />
            <h1 className="text-3xl font-serif font-bold text-white" style={{ fontFamily: 'var(--font-serif)' }}>
              Deal Library
            </h1>
          </div>
          <p className="text-sm text-gray-200 mt-2 tracking-wide">SEARCHABLE REPOSITORY OF ALL DEALS</p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search by company name, industry, location, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={filterIndustry}
                  onChange={(e) => setFilterIndustry(e.target.value)}
                  className="border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#C8AA6E]"
                >
                  <option value="all">All Industries</option>
                  {industries.map(industry => (
                    <option key={industry} value={industry}>{industry}</option>
                  ))}
                </select>
                <select
                  value={filterStage}
                  onChange={(e) => setFilterStage(e.target.value)}
                  className="border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#C8AA6E]"
                >
                  <option value="all">All Stages</option>
                  {stages.map(stage => (
                    <option key={stage} value={stage}>{stage}</option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader>
              <CardDescription>Total Deals</CardDescription>
              <CardTitle className="text-3xl text-[#003049]">{filteredDeals.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Industries</CardDescription>
              <CardTitle className="text-3xl text-[#C8AA6E]">{industries.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Avg Revenue</CardDescription>
              <CardTitle className="text-2xl text-[#003049]">
                {formatCurrency(filteredDeals.reduce((sum, d) => sum + d.revenue, 0) / filteredDeals.length)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Avg EBITDA</CardDescription>
              <CardTitle className="text-2xl text-green-600">
                {formatCurrency(filteredDeals.reduce((sum, d) => sum + d.ebitda, 0) / filteredDeals.length)}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDeals.map(deal => (
            <Card key={deal.id} className="hover:shadow-lg transition-shadow border-2 border-gray-200 hover:border-[#C8AA6E]">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-[#003049] text-xl mb-2">{deal.companyName}</CardTitle>
                    <div className="flex gap-2 mb-3">
                      <Badge className="bg-[#C8AA6E] text-[#003049]">{deal.stage}</Badge>
                      <Badge className="bg-[#003049] text-white">{deal.industry}</Badge>
                    </div>
                  </div>
                  <Building2 className="h-6 w-6 text-[#C8AA6E]" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-700 line-clamp-3">{deal.description}</p>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Revenue:</span>
                    <span className="font-semibold text-[#003049]">{formatCurrency(deal.revenue)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">EBITDA:</span>
                    <span className="font-semibold text-green-600">{formatCurrency(deal.ebitda)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Margin:</span>
                    <span className="font-semibold text-[#C8AA6E]">{((deal.ebitda / deal.revenue) * 100).toFixed(1)}%</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="h-4 w-4 text-[#C8AA6E]" />
                    <span>{deal.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Users className="h-4 w-4 text-[#C8AA6E]" />
                    <span>{deal.employees} employees</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="h-4 w-4 text-[#C8AA6E]" />
                    <span>Founded {deal.foundedYear}</span>
                  </div>
                  {deal.website && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <ExternalLink className="h-4 w-4 text-[#C8AA6E]" />
                      <span className="truncate">{deal.website}</span>
                    </div>
                  )}
                </div>

                <Link href={`/deals/${deal.id}`}>
                  <Button className="w-full bg-[#003049] text-white hover:bg-[#004665] mt-4">
                    View Full Details
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredDeals.length === 0 && (
          <Card>
            <CardContent className="py-16 text-center">
              <Briefcase className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No deals found</h3>
              <p className="text-gray-500">Try adjusting your search or filter criteria</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="bg-[#003049]">
            <CardTitle className="text-white">Industry Distribution</CardTitle>
            <CardDescription className="text-[#C8AA6E]">Deal count by sector</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {industries.map(industry => {
                const count = deals.filter(d => d.industry === industry).length
                const totalRevenue = deals.filter(d => d.industry === industry).reduce((sum, d) => sum + d.revenue, 0)
                return (
                  <div key={industry} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-[#003049]">{industry}</h4>
                      <Badge className="bg-[#C8AA6E] text-[#003049]">{count}</Badge>
                    </div>
                    <p className="text-sm text-gray-600">Total Revenue: {formatCurrency(totalRevenue)}</p>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
