'use client'

import { useState } from 'react'
import { deals } from '@/lib/data'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FileText, Download, Upload, Search, Filter, CheckCircle, Clock, XCircle } from 'lucide-react'
import Link from 'next/link'

interface Document {
  id: string
  dealId: string
  dealName: string
  type: 'IOI' | 'LOI' | 'NDA' | 'DD Checklist' | 'Financial Model' | 'IC Memo'
  status: 'draft' | 'pending' | 'signed' | 'completed'
  uploadedDate: string
  uploadedBy: string
}

export default function DocumentsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string>('all')

  // Mock document data based on deals
  const documents: Document[] = [
    { id: '1', dealId: '1', dealName: 'Summit Medical Billing', type: 'NDA', status: 'signed', uploadedDate: '2024-02-15', uploadedBy: 'John Smith' },
    { id: '2', dealId: '1', dealName: 'Summit Medical Billing', type: 'IOI', status: 'signed', uploadedDate: '2024-02-20', uploadedBy: 'Sarah Johnson' },
    { id: '3', dealId: '1', dealName: 'Summit Medical Billing', type: 'LOI', status: 'signed', uploadedDate: '2024-02-28', uploadedBy: 'Sarah Johnson' },
    { id: '4', dealId: '1', dealName: 'Summit Medical Billing', type: 'DD Checklist', status: 'completed', uploadedDate: '2024-03-01', uploadedBy: 'Michael Chen' },
    { id: '5', dealId: '1', dealName: 'Summit Medical Billing', type: 'Financial Model', status: 'completed', uploadedDate: '2024-03-02', uploadedBy: 'Emily Davis' },
    { id: '6', dealId: '2', dealName: 'Apex HVAC Services', type: 'NDA', status: 'signed', uploadedDate: '2024-02-10', uploadedBy: 'John Smith' },
    { id: '7', dealId: '2', dealName: 'Apex HVAC Services', type: 'IOI', status: 'signed', uploadedDate: '2024-02-18', uploadedBy: 'Sarah Johnson' },
    { id: '8', dealId: '2', dealName: 'Apex HVAC Services', type: 'LOI', status: 'pending', uploadedDate: '2024-02-25', uploadedBy: 'Sarah Johnson' },
    { id: '9', dealId: '2', dealName: 'Apex HVAC Services', type: 'DD Checklist', status: 'pending', uploadedDate: '2024-03-01', uploadedBy: 'Michael Chen' },
    { id: '10', dealId: '3', dealName: 'DataShield Cybersecurity', type: 'NDA', status: 'signed', uploadedDate: '2024-02-05', uploadedBy: 'John Smith' },
    { id: '11', dealId: '3', dealName: 'DataShield Cybersecurity', type: 'IOI', status: 'draft', uploadedDate: '2024-02-22', uploadedBy: 'Sarah Johnson' },
    { id: '12', dealId: '3', dealName: 'DataShield Cybersecurity', type: 'DD Checklist', status: 'draft', uploadedDate: '2024-02-28', uploadedBy: 'Michael Chen' },
  ]

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.dealName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.type.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterType === 'all' || doc.type === filterType
    return matchesSearch && matchesFilter
  })

  const documentTypes = ['IOI', 'LOI', 'NDA', 'DD Checklist', 'Financial Model', 'IC Memo']

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'signed':
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-600" />
      case 'draft':
        return <XCircle className="h-5 w-5 text-gray-400" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      signed: 'bg-green-100 text-green-800',
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      draft: 'bg-gray-100 text-gray-800',
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b-2 border-[#003049] bg-[#003049]">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3">
                <FileText className="h-7 w-7 text-[#C8AA6E]" />
                <h1 className="text-3xl font-serif font-bold text-white" style={{ fontFamily: 'var(--font-serif)' }}>
                  Document Center
                </h1>
              </div>
              <p className="text-sm text-gray-200 mt-2 tracking-wide">CENTRALIZED DEAL DOCUMENTATION</p>
            </div>
            <Button className="bg-[#C8AA6E] text-[#003049] hover:bg-[#D4B87A] flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Upload Document
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 space-y-6">
        <div className="flex gap-4 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search documents by deal name or type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-gray-600" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#C8AA6E]"
            >
              <option value="all">All Types</option>
              {documentTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardDescription>Total Documents</CardDescription>
              <CardTitle className="text-3xl text-[#003049]">{documents.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Signed/Completed</CardDescription>
              <CardTitle className="text-3xl text-green-600">
                {documents.filter(d => d.status === 'signed' || d.status === 'completed').length}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Pending Review</CardDescription>
              <CardTitle className="text-3xl text-yellow-600">
                {documents.filter(d => d.status === 'pending').length}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-[#003049]">All Documents</CardTitle>
            <CardDescription>Complete document repository for all deals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#003049]">
                    <th className="border border-gray-300 p-3 text-left text-white font-semibold">Document Type</th>
                    <th className="border border-gray-300 p-3 text-left text-white font-semibold">Deal</th>
                    <th className="border border-gray-300 p-3 text-left text-white font-semibold">Status</th>
                    <th className="border border-gray-300 p-3 text-left text-white font-semibold">Uploaded Date</th>
                    <th className="border border-gray-300 p-3 text-left text-white font-semibold">Uploaded By</th>
                    <th className="border border-gray-300 p-3 text-center text-white font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50">
                      <td className="border border-gray-300 p-3">
                        <div className="flex items-center gap-2">
                          <FileText className="h-5 w-5 text-[#003049]" />
                          <span className="font-semibold text-[#003049]">{doc.type}</span>
                        </div>
                      </td>
                      <td className="border border-gray-300 p-3">
                        <Link href={`/deals/${doc.dealId}`} className="text-[#003049] hover:text-[#C8AA6E] hover:underline">
                          {doc.dealName}
                        </Link>
                      </td>
                      <td className="border border-gray-300 p-3">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(doc.status)}
                          <Badge className={getStatusBadge(doc.status)}>{doc.status}</Badge>
                        </div>
                      </td>
                      <td className="border border-gray-300 p-3 text-sm text-gray-700">
                        {new Date(doc.uploadedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="border border-gray-300 p-3 text-sm text-gray-700">{doc.uploadedBy}</td>
                      <td className="border border-gray-300 p-3 text-center">
                        <Button variant="ghost" size="sm" className="text-[#003049] hover:bg-[#003049] hover:text-white">
                          <Download className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="bg-[#003049]">
              <CardTitle className="text-white">Document Types</CardTitle>
              <CardDescription className="text-[#C8AA6E]">Distribution by category</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {documentTypes.map(type => {
                  const count = documents.filter(d => d.type === type).length
                  return (
                    <div key={type} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-[#003049]">{type}</span>
                      <Badge className="bg-[#C8AA6E] text-[#003049]">{count}</Badge>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="bg-[#003049]">
              <CardTitle className="text-white">Quick Actions</CardTitle>
              <CardDescription className="text-[#C8AA6E]">Common document tasks</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <Button className="w-full justify-start bg-white border-2 border-[#003049] text-[#003049] hover:bg-[#003049] hover:text-white">
                <FileText className="h-4 w-4 mr-2" />
                Generate New LOI
              </Button>
              <Button className="w-full justify-start bg-white border-2 border-[#003049] text-[#003049] hover:bg-[#003049] hover:text-white">
                <FileText className="h-4 w-4 mr-2" />
                Create DD Checklist
              </Button>
              <Button className="w-full justify-start bg-white border-2 border-[#003049] text-[#003049] hover:bg-[#003049] hover:text-white">
                <Download className="h-4 w-4 mr-2" />
                Export All Documents
              </Button>
              <Button className="w-full justify-start bg-white border-2 border-[#003049] text-[#003049] hover:bg-[#003049] hover:text-white">
                <Upload className="h-4 w-4 mr-2" />
                Bulk Upload
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
