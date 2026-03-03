'use client'

import { useState } from 'react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { deals as initialDeals } from '@/lib/data'
import { Deal, DealStage } from '@/lib/types'
import { DealCard } from '@/components/DealCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LayoutDashboard, Plus, X } from 'lucide-react'

const stages: DealStage[] = ['Lead', 'NDA', 'LOI', 'Diligence', 'Closing']

const stageColors: Record<DealStage, string> = {
  'Lead': 'border-gray-400',
  'NDA': 'border-yellow-500',
  'LOI': 'border-[#C8AA6E]',
  'Diligence': 'border-[#003049]',
  'Closing': 'border-green-600',
}

// Droppable column component
function DroppableColumn({ stage, children }: { stage: DealStage; children: React.ReactNode }) {
  return (
    <div
      data-stage={stage}
      className="space-y-3 min-h-[200px]"
    >
      {children}
    </div>
  )
}

// Draggable deal card wrapper
function DraggableDealCard({ deal }: { deal: Deal }) {
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('dealId', deal.id)
      }}
      className="cursor-grab active:cursor-grabbing"
    >
      <DealCard deal={deal} />
    </div>
  )
}

export default function DashboardPage() {
  const [deals, setDeals] = useState<Deal[]>(initialDeals)
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newDeal, setNewDeal] = useState({
    companyName: '',
    industry: '',
    location: '',
    revenue: '',
    ebitda: '',
  })

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  function handleDragStart(event: DragStartEvent) {
    const deal = deals.find((d) => d.id === event.active.id)
    if (deal) {
      setActiveDeal(deal)
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveDeal(null)

    const { active, over } = event

    if (!over) return

    const dealId = active.id as string
    const newStage = over.id as DealStage

    setDeals((prevDeals) =>
      prevDeals.map((deal) =>
        deal.id === dealId ? { ...deal, stage: newStage } : deal
      )
    )
  }

  const handleAddDeal = () => {
    if (!newDeal.companyName || !newDeal.industry || !newDeal.location || !newDeal.revenue || !newDeal.ebitda) {
      alert('Please fill in all fields')
      return
    }

    const deal: Deal = {
      id: String(Date.now()),
      companyName: newDeal.companyName,
      stage: 'Lead',
      revenue: parseFloat(newDeal.revenue),
      ebitda: parseFloat(newDeal.ebitda),
      industry: newDeal.industry,
      location: newDeal.location,
      source: 'Manual Entry',
      description: 'New deal entry - pending full details',
      employees: 0,
      foundedYear: new Date().getFullYear(),
      historicalFinancials: [],
      normalizationAdjustments: [],
      businessAnalysis: [],
      workingCapital: {
        accountsReceivable: 0,
        inventory: 0,
        accountsPayable: 0,
        daysOutstanding: { dso: 0, dio: 0, dpo: 0 },
        cashConversionCycle: 0,
        netWorkingCapital: 0,
      },
      lboModel: {
        entryMultiple: 6,
        leverage: 0.6,
        growthRate: 0.1,
      },
    }

    setDeals([...deals, deal])
    setShowAddModal(false)
    setNewDeal({
      companyName: '',
      industry: '',
      location: '',
      revenue: '',
      ebitda: '',
    })
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b-2 border-[#003049] bg-[#003049]">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3">
                <LayoutDashboard className="h-7 w-7 text-[#C8AA6E]" />
                <h1 className="text-3xl font-serif font-bold text-white" style={{ fontFamily: 'var(--font-serif)' }}>
                  Anchor Street
                </h1>
              </div>
              <p className="text-sm text-gray-200 mt-2 tracking-wide">DEAL PIPELINE</p>
            </div>
            <Button
              onClick={() => setShowAddModal(true)}
              className="bg-[#C8AA6E] text-[#003049] hover:bg-[#D4B87A] font-semibold flex items-center gap-2"
            >
              <Plus className="h-5 w-5" />
              Add New Deal
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {stages.map((stage) => {
              const stageDeals = deals.filter((deal) => deal.stage === stage)

              return (
                <div key={stage} className="space-y-4">
                  <div className={`border-l-4 ${stageColors[stage]} pl-4 bg-gray-50 py-3 rounded-r`}>
                    <h2 className="text-lg font-semibold text-[#003049]">
                      {stage}
                    </h2>
                    <p className="text-sm text-gray-600">
                      {stageDeals.length} {stageDeals.length === 1 ? 'deal' : 'deals'}
                    </p>
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault()
                      e.dataTransfer.dropEffect = 'move'
                    }}
                    onDrop={(e) => {
                      e.preventDefault()
                      const dealId = e.dataTransfer.getData('dealId')

                      if (dealId) {
                        setDeals((prevDeals) =>
                          prevDeals.map((deal) =>
                            deal.id === dealId ? { ...deal, stage } : deal
                          )
                        )
                      }
                    }}
                    className="space-y-3 min-h-[200px] rounded-lg transition-colors"
                  >
                    {stageDeals.map((deal) => (
                      <DraggableDealCard key={deal.id} deal={deal} />
                    ))}
                    {stageDeals.length === 0 && (
                      <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                        <p className="text-sm text-gray-500">No deals</p>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <DragOverlay>
            {activeDeal ? (
              <div className="opacity-50">
                <DealCard deal={activeDeal} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Add New Deal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-[#003049] p-6 flex items-center justify-between">
              <h2 className="text-2xl font-serif font-bold text-white">Add New Deal</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-white hover:text-[#C8AA6E] transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#003049] mb-2">Company Name *</label>
                <Input
                  type="text"
                  placeholder="e.g., Acme Solutions LLC"
                  value={newDeal.companyName}
                  onChange={(e) => setNewDeal({ ...newDeal, companyName: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#003049] mb-2">Industry *</label>
                <Input
                  type="text"
                  placeholder="e.g., Healthcare Services"
                  value={newDeal.industry}
                  onChange={(e) => setNewDeal({ ...newDeal, industry: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#003049] mb-2">Location *</label>
                <Input
                  type="text"
                  placeholder="e.g., Austin, TX"
                  value={newDeal.location}
                  onChange={(e) => setNewDeal({ ...newDeal, location: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#003049] mb-2">Annual Revenue ($) *</label>
                  <Input
                    type="number"
                    placeholder="e.g., 5000000"
                    value={newDeal.revenue}
                    onChange={(e) => setNewDeal({ ...newDeal, revenue: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#003049] mb-2">EBITDA ($) *</label>
                  <Input
                    type="number"
                    placeholder="e.g., 1200000"
                    value={newDeal.ebitda}
                    onChange={(e) => setNewDeal({ ...newDeal, ebitda: e.target.value })}
                  />
                </div>
              </div>

              <p className="text-xs text-gray-600 italic">* Required fields</p>
            </div>

            <div className="p-6 border-t border-gray-200 flex gap-3">
              <Button
                onClick={handleAddDeal}
                className="flex-1 bg-[#003049] text-white hover:bg-[#004665]"
              >
                Add Deal
              </Button>
              <Button
                onClick={() => setShowAddModal(false)}
                variant="outline"
                className="flex-1 border-[#003049] text-[#003049] hover:bg-gray-100"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
