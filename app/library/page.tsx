'use client'

import { useState } from 'react'
import { deals } from '@/lib/data'
import { Sidebar } from '@/components/Sidebar'
import { AIAssistant } from '@/components/AIAssistant'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import Link from 'next/link'
import { Plus, Upload, Link as LinkIcon, Search, Filter } from 'lucide-react'

export default function LibraryPage() {
  const [showImport, setShowImport] = useState(false)
  const [importMethod, setImportMethod] = useState<'manual' | 'pdf' | 'url'>('manual')
  const [searchTerm, setSearchTerm] = useState('')

  const filteredDeals = deals.filter(deal =>
    deal.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    deal.industry.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 ml-64 mr-96">
        <div className="border-b-2 border-[#003049] bg-white">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-serif font-bold text-[#003049]">Deal Library</h1>
                <p className="text-sm text-gray-600 mt-2">Manage and import deals</p>
              </div>
              <Button
                onClick={() => setShowImport(!showImport)}
                className="bg-[#C8AA6E] hover:bg-[#B59A5F] text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Deal
              </Button>
            </div>
          </div>
        </div>

        <div className="px-8 py-8 space-y-6">
          {showImport && (
            <Card className="border-2 border-[#C8AA6E]">
              <CardHeader className="bg-[#C8AA6E]/10">
                <CardTitle className="text-[#003049]">Smart Import</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex gap-4">
                  <Button
                    onClick={() => setImportMethod('manual')}
                    variant={importMethod === 'manual' ? 'default' : 'outline'}
                    className={importMethod === 'manual' ? 'bg-[#003049]' : ''}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Manual Entry
                  </Button>
                  <Button
                    onClick={() => setImportMethod('pdf')}
                    variant={importMethod === 'pdf' ? 'default' : 'outline'}
                    className={importMethod === 'pdf' ? 'bg-[#003049]' : ''}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload PDF/CIM
                  </Button>
                  <Button
                    onClick={() => setImportMethod('url')}
                    variant={importMethod === 'url' ? 'default' : 'outline'}
                    className={importMethod === 'url' ? 'bg-[#003049]' : ''}
                  >
                    <LinkIcon className="h-4 w-4 mr-2" />
                    Import from URL
                  </Button>
                </div>

                {importMethod === 'manual' && (
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <Input placeholder="Company Name" />
                    <Input placeholder="Industry" />
                    <Input placeholder="Revenue" type="number" />
                    <Input placeholder="EBITDA" type="number" />
                    <Input placeholder="Location" />
                    <Input placeholder="Employees" type="number" />
                    <div className="col-span-2">
                      <Button className="w-full bg-[#003049] hover:bg-[#004665]">
                        Create Deal
                      </Button>
                    </div>
                  </div>
                )}

                {importMethod === 'pdf' && (
                  <div className="pt-4">
                    <div className="border-2 border-dashed border-[#C8AA6E] rounded-lg p-12 text-center bg-[#C8AA6E]/5">
                      <Upload className="h-12 w-12 mx-auto text-[#C8AA6E] mb-4" />
                      <p className="text-[#003049] font-semibold mb-2">Upload CIM or Financial Documents</p>
                      <p className="text-sm text-gray-600 mb-4">AI will extract key metrics and populate the deal automatically</p>
                      <Button className="bg-[#003049] hover:bg-[#004665]">
                        Browse Files
                      </Button>
                    </div>
                  </div>
                )}

                {importMethod === 'url' && (
                  <div className="pt-4 space-y-4">
                    <Input placeholder="https://example.com/company-profile" />
                    <Button className="w-full bg-[#003049] hover:bg-[#004665]">
                      Import from URL
                    </Button>
                    <p className="text-xs text-gray-600 text-center">
                      Paste a link to a company website, LinkedIn, or listing page. AI will extract relevant information.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-[#003049]">All Deals ({filteredDeals.length})</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search deals..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {filteredDeals.map((deal) => (
                  <Link key={deal.id} href={`/deals/${deal.id}`}>
                    <div className="p-4 border border-gray-200 rounded-lg hover:border-[#C8AA6E] hover:bg-[#C8AA6E]/5 transition-all cursor-pointer">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-[#003049] text-lg">{deal.companyName}</h3>
                            <Badge className="bg-[#C8AA6E] text-white">{deal.stage}</Badge>
                            <Badge variant="outline" className="border-[#003049] text-[#003049]">
                              {deal.industry}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{deal.description}</p>
                          <div className="flex items-center gap-6 text-sm">
                            <div>
                              <span className="text-gray-600">Revenue:</span>{' '}
                              <span className="font-semibold text-[#003049]">{formatCurrency(deal.revenue)}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">EBITDA:</span>{' '}
                              <span className="font-semibold text-green-600">{formatCurrency(deal.ebitda)}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Margin:</span>{' '}
                              <span className="font-semibold text-[#C8AA6E]">
                                {((deal.ebitda / deal.revenue) * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">Location:</span>{' '}
                              <span className="font-medium">{deal.location}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <AIAssistant />
    </div>
  )
}
