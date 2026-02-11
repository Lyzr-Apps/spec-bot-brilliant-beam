'use client'

import { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import {
  FiArrowLeft,
  FiDownload,
  FiLoader,
  FiCheckCircle,
  FiAlertCircle,
  FiClock,
  FiChevronDown,
  FiChevronUp,
  FiLayers,
  FiFileText,
  FiInbox,
  FiTarget,
  FiTrendingUp,
  FiUsers
} from 'react-icons/fi'
import Link from 'next/link'
import { useParams } from 'next/navigation'

// Agent IDs
const SPECIFICATION_COORDINATOR_ID = '698cc46117e9bd9a1c8a61b1'
const INPUT_COLLECTOR_ID = '698cc415f78bf83794cbcf0b'
const REQUIREMENTS_EXTRACTOR_ID = '698cc439fad5cbcae4bce914'
const DOCUMENT_GENERATOR_ID = '698cc44b33990ac9091036af'

// TypeScript Interfaces
interface SpecificationCoordinatorResponse {
  workflow_status: string
  messages_collected: number
  requirements_extracted: number
  document_generated: boolean
  specification_summary: string
  next_steps: string[]
}

interface CollectedMessage {
  source?: string
  content?: string
  sender?: string
  timestamp?: string
}

interface InputCollectorResponse {
  collected_messages: CollectedMessage[]
  summary: string
  total_messages_collected: number
}

interface TechnicalRequirement {
  requirement_id: string
  description: string
  priority: string
  dependencies: string[]
}

interface BusinessMetric {
  metric_name: string
  description: string
  target_value: string
}

interface DesignUXRequirement {
  requirement_id: string
  description: string
  user_impact: string
}

interface RequirementsExtractorResponse {
  technical_requirements: TechnicalRequirement[]
  business_metrics: BusinessMetric[]
  design_ux_requirements: DesignUXRequirement[]
  summary: string
  total_requirements: number
}

interface SavedSpecification {
  id: string
  name: string
  date: string
  status: string
  revisionCount: number
  coordinatorResponse?: SpecificationCoordinatorResponse
  inputCollectorResponse?: InputCollectorResponse
  requirementsExtractorResponse?: RequirementsExtractorResponse
}

// Helper function to render markdown
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

export default function SpecificationView() {
  const params = useParams()
  const id = params?.id as string

  const [spec, setSpec] = useState<SavedSpecification | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sampleDataMode, setSampleDataMode] = useState(false)
  const [expandedMessages, setExpandedMessages] = useState<number[]>([])
  const [expandedRequirements, setExpandedRequirements] = useState<string[]>([])
  const [activeTab, setActiveTab] = useState<'technical' | 'business' | 'design'>('technical')

  // Load specification from localStorage
  useEffect(() => {
    if (id && id.startsWith('sample-')) {
      setSampleDataMode(true)
      return // Let the sample data effect handle it
    }

    if (id) {
      const savedSpecs = localStorage.getItem('specifications')
      if (savedSpecs) {
        try {
          const specs: SavedSpecification[] = JSON.parse(savedSpecs)
          const foundSpec = specs.find(s => s.id === id)
          if (foundSpec) {
            setSpec(foundSpec)
            // If this spec doesn't have detailed data, fetch it
            if (!foundSpec.requirementsExtractorResponse) {
              fetchDetailedData(foundSpec)
            }
          }
        } catch (e) {
          console.error('Failed to parse saved specs', e)
        }
      }
    }
  }, [id])

  // Generate sample data when viewing sample spec
  useEffect(() => {
    if (sampleDataMode && id === 'sample-1') {
      const sampleSpec: SavedSpecification = {
        id: 'sample-1',
        name: 'Bulk Data Export API',
        date: new Date(Date.now() - 86400000).toISOString(),
        status: 'completed',
        revisionCount: 3,
        coordinatorResponse: {
          workflow_status: 'completed',
          messages_collected: 24,
          requirements_extracted: 9,
          document_generated: true,
          specification_summary: 'Successfully generated comprehensive specification for bulk data export API with CSV and JSON support. System designed to handle up to 100,000 records with proper error handling and rate limiting.',
          next_steps: [
            'Review technical requirements with engineering team',
            'Schedule sprint planning for implementation',
            'Set up monitoring for API rate limits',
            'Define acceptance criteria for testing'
          ]
        },
        inputCollectorResponse: {
          collected_messages: [
            {
              source: 'Slack #product-requests',
              content: 'We need a bulk export API that can handle large datasets. CSV and JSON formats would be ideal.',
              sender: 'Sarah Chen',
              timestamp: '2024-01-15T10:30:00Z'
            },
            {
              source: 'Gmail',
              content: 'Client is requesting ability to export up to 100k records at once. Need proper error handling for edge cases.',
              sender: 'Mike Rodriguez',
              timestamp: '2024-01-15T14:22:00Z'
            },
            {
              source: 'Slack #engineering',
              content: 'For the export feature, we should implement rate limiting to prevent abuse. Suggest 10 requests per minute per user.',
              sender: 'Alex Kim',
              timestamp: '2024-01-16T09:15:00Z'
            }
          ],
          summary: 'Collected 24 messages from Slack channels and Gmail threads discussing the need for a bulk data export API.',
          total_messages_collected: 24
        },
        requirementsExtractorResponse: {
          technical_requirements: [
            {
              requirement_id: 'TR-001',
              description: 'Build an API endpoint for bulk data export functionality',
              priority: 'high',
              dependencies: []
            },
            {
              requirement_id: 'TR-002',
              description: 'Support CSV format for data export',
              priority: 'high',
              dependencies: ['TR-001']
            },
            {
              requirement_id: 'TR-003',
              description: 'Support JSON format for data export',
              priority: 'high',
              dependencies: ['TR-001']
            },
            {
              requirement_id: 'TR-004',
              description: 'Handle up to 100,000 records efficiently with optimized performance',
              priority: 'high',
              dependencies: ['TR-001']
            },
            {
              requirement_id: 'TR-005',
              description: 'Implement proper error handling mechanisms for failed exports and edge cases',
              priority: 'high',
              dependencies: ['TR-001']
            },
            {
              requirement_id: 'TR-006',
              description: 'Implement rate limiting to prevent API abuse and ensure system stability',
              priority: 'high',
              dependencies: ['TR-001']
            }
          ],
          business_metrics: [
            {
              metric_name: 'Export Volume Capacity',
              description: 'Maximum number of records that can be exported in a single request',
              target_value: '100,000 records'
            },
            {
              metric_name: 'Export Success Rate',
              description: 'Percentage of successful export requests without errors',
              target_value: '99%+'
            },
            {
              metric_name: 'API Response Time',
              description: 'Time taken to process and deliver bulk export requests',
              target_value: 'Efficient processing within acceptable timeframe for 100k records'
            }
          ],
          design_ux_requirements: [
            {
              requirement_id: 'UX-001',
              description: 'Provide clear format selection option between CSV and JSON',
              user_impact: 'Users can choose their preferred data format for downstream processing'
            },
            {
              requirement_id: 'UX-002',
              description: 'Display meaningful error messages when export fails or limits are exceeded',
              user_impact: 'Users understand why an export failed and how to resolve the issue'
            },
            {
              requirement_id: 'UX-003',
              description: 'Communicate rate limiting status to users when limits are reached',
              user_impact: 'Users are informed about API usage limits and when they can retry'
            }
          ],
          summary: 'The feature request requires building a robust bulk data export API endpoint supporting both CSV and JSON formats. The system must efficiently handle large datasets up to 100,000 records with proper error handling and rate limiting mechanisms to ensure stability and prevent abuse.',
          total_requirements: 9
        }
      }
      setSpec(sampleSpec)
    }
  }, [sampleDataMode, id])

  const fetchDetailedData = async (specification: SavedSpecification) => {
    setLoading(true)
    setError(null)

    try {
      // Fetch requirements from Requirements Extractor
      const reqMessage = `Extract requirements from the specification: ${specification.coordinatorResponse?.specification_summary || ''}`
      const reqResult = await callAIAgent(reqMessage, REQUIREMENTS_EXTRACTOR_ID)

      if (reqResult.success && reqResult.response?.result) {
        const updatedSpec: SavedSpecification = {
          ...specification,
          requirementsExtractorResponse: reqResult.response.result as RequirementsExtractorResponse
        }

        // Update localStorage
        const savedSpecs = localStorage.getItem('specifications')
        if (savedSpecs) {
          const specs: SavedSpecification[] = JSON.parse(savedSpecs)
          const updatedSpecs = specs.map(s => s.id === specification.id ? updatedSpec : s)
          localStorage.setItem('specifications', JSON.stringify(updatedSpecs))
        }

        setSpec(updatedSpec)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch detailed data')
    } finally {
      setLoading(false)
    }
  }

  const toggleMessage = (index: number) => {
    if (expandedMessages.includes(index)) {
      setExpandedMessages(expandedMessages.filter(i => i !== index))
    } else {
      setExpandedMessages([...expandedMessages, index])
    }
  }

  const toggleRequirement = (id: string) => {
    if (expandedRequirements.includes(id)) {
      setExpandedRequirements(expandedRequirements.filter(reqId => reqId !== id))
    } else {
      setExpandedRequirements([...expandedRequirements, id])
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string; icon: JSX.Element }> = {
      completed: {
        label: 'Completed',
        className: 'bg-primary/10 text-primary border-primary/20',
        icon: <FiCheckCircle className="w-4 h-4" />
      },
      in_progress: {
        label: 'In Progress',
        className: 'bg-accent/10 text-accent border-accent/20',
        icon: <FiClock className="w-4 h-4" />
      },
      failed: {
        label: 'Failed',
        className: 'bg-destructive/10 text-destructive border-destructive/20',
        icon: <FiAlertCircle className="w-4 h-4" />
      }
    }

    const config = statusConfig[status] || {
      label: status,
      className: 'bg-muted text-muted-foreground border-border',
      icon: <FiFileText className="w-4 h-4" />
    }

    return (
      <div className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-xl border ${config.className}`}>
        {config.icon}
        {config.label}
      </div>
    )
  }

  const getPriorityBadge = (priority: string) => {
    const config: Record<string, string> = {
      high: 'bg-destructive/10 text-destructive border-destructive/20',
      medium: 'bg-accent/10 text-accent border-accent/20',
      low: 'bg-muted text-muted-foreground border-border'
    }

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-md border ${config[priority] || config.low}`}>
        {priority.charAt(0).toUpperCase() + priority.slice(1)}
      </span>
    )
  }

  if (!spec) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[hsl(120,25%,96%)] via-[hsl(140,30%,94%)] via-[hsl(160,25%,95%)] to-[hsl(100,20%,96%)] flex items-center justify-center">
        <div className="text-center">
          <FiLoader className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Loading specification...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[hsl(120,25%,96%)] via-[hsl(140,30%,94%)] via-[hsl(160,25%,95%)] to-[hsl(100,20%,96%)]">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="flex items-center gap-2 px-3 py-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-xl transition-all duration-300 hover:shadow-md"
              >
                <FiArrowLeft className="w-4 h-4" />
                <span className="text-sm font-medium">Dashboard</span>
              </Link>
              <div>
                <h1 className="text-xl font-semibold text-foreground">{spec.name}</h1>
                <p className="text-sm text-muted-foreground">
                  {new Date(spec.date).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {getStatusBadge(spec.status)}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sample Data</span>
                <button
                  onClick={() => setSampleDataMode(!sampleDataMode)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    sampleDataMode ? 'bg-primary' : 'bg-muted'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      sampleDataMode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Document Preview */}
          <div className="lg:col-span-2 space-y-6">
            {/* Specification Summary */}
            <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FiFileText className="w-5 h-5 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">Specification Summary</h2>
                </div>
                {spec.coordinatorResponse?.document_generated && (
                  <button className="flex items-center gap-2 px-3 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-sm font-medium transition-all duration-300 hover:shadow-md">
                    <FiDownload className="w-4 h-4" />
                    Download
                  </button>
                )}
              </div>

              {spec.coordinatorResponse?.specification_summary ? (
                <div className="prose prose-sm max-w-none">
                  {renderMarkdown(spec.coordinatorResponse.specification_summary)}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No summary available</p>
              )}

              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">Messages Collected</p>
                  <p className="text-2xl font-semibold text-foreground">
                    {spec.coordinatorResponse?.messages_collected || 0}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">Requirements</p>
                  <p className="text-2xl font-semibold text-foreground">
                    {spec.coordinatorResponse?.requirements_extracted || 0}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">Revisions</p>
                  <p className="text-2xl font-semibold text-foreground">{spec.revisionCount}</p>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            {spec.coordinatorResponse?.next_steps && Array.isArray(spec.coordinatorResponse.next_steps) && spec.coordinatorResponse.next_steps.length > 0 && (
              <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg">
                <div className="flex items-center gap-2 mb-4">
                  <FiLayers className="w-5 h-5 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">Next Steps</h2>
                </div>

                <div className="space-y-2">
                  {spec.coordinatorResponse.next_steps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-background/50 rounded-xl border border-border">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-semibold text-primary">{idx + 1}</span>
                      </div>
                      <p className="text-sm text-foreground flex-1">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Requirements Display */}
            <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg">
              <div className="flex items-center gap-2 mb-4">
                <FiTarget className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">Requirements</h2>
              </div>

              {spec.requirementsExtractorResponse && (
                Array.isArray(spec.requirementsExtractorResponse.technical_requirements) ||
                Array.isArray(spec.requirementsExtractorResponse.business_metrics) ||
                Array.isArray(spec.requirementsExtractorResponse.design_ux_requirements)
              ) ? (
                <>
                  {/* Tabs */}
                  <div className="flex gap-2 mb-4 border-b border-border">
                    <button
                      onClick={() => setActiveTab('technical')}
                      className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === 'technical'
                          ? 'border-primary text-primary'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Technical ({Array.isArray(spec.requirementsExtractorResponse?.technical_requirements) ? spec.requirementsExtractorResponse.technical_requirements.length : 0})
                    </button>
                    <button
                      onClick={() => setActiveTab('business')}
                      className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === 'business'
                          ? 'border-primary text-primary'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Business ({Array.isArray(spec.requirementsExtractorResponse?.business_metrics) ? spec.requirementsExtractorResponse.business_metrics.length : 0})
                    </button>
                    <button
                      onClick={() => setActiveTab('design')}
                      className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === 'design'
                          ? 'border-primary text-primary'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Design/UX ({Array.isArray(spec.requirementsExtractorResponse?.design_ux_requirements) ? spec.requirementsExtractorResponse.design_ux_requirements.length : 0})
                    </button>
                  </div>

                  {/* Technical Requirements */}
                  {activeTab === 'technical' && (
                    <div className="space-y-3">
                      {Array.isArray(spec.requirementsExtractorResponse.technical_requirements) && spec.requirementsExtractorResponse.technical_requirements.length > 0 ? (
                        spec.requirementsExtractorResponse.technical_requirements.map((req) => (
                          <div key={req.requirement_id} className="bg-background/50 rounded-xl border border-border overflow-hidden">
                            <button
                              onClick={() => toggleRequirement(req.requirement_id)}
                              className="w-full p-4 flex items-start justify-between hover:bg-background/70 transition-colors"
                            >
                              <div className="flex items-start gap-3 flex-1 text-left">
                                <span className="text-xs font-mono text-muted-foreground mt-1">{req.requirement_id}</span>
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-foreground mb-2">{req.description}</p>
                                  <div className="flex items-center gap-2">
                                    {getPriorityBadge(req.priority)}
                                    {Array.isArray(req.dependencies) && req.dependencies.length > 0 && (
                                      <span className="text-xs text-muted-foreground">
                                        Depends on: {req.dependencies.join(', ')}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              {expandedRequirements.includes(req.requirement_id) ? (
                                <FiChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
                              ) : (
                                <FiChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
                              )}
                            </button>
                            {expandedRequirements.includes(req.requirement_id) && (
                              <div className="px-4 pb-4 border-t border-border">
                                <p className="text-xs text-muted-foreground mt-3">Full description and implementation details would appear here in a real specification.</p>
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-8">No technical requirements available</p>
                      )}
                    </div>
                  )}

                  {/* Business Metrics */}
                  {activeTab === 'business' && (
                    <div className="space-y-3">
                      {Array.isArray(spec.requirementsExtractorResponse.business_metrics) && spec.requirementsExtractorResponse.business_metrics.length > 0 ? (
                        spec.requirementsExtractorResponse.business_metrics.map((metric, idx) => (
                          <div key={idx} className="p-4 bg-background/50 rounded-xl border border-border">
                            <div className="flex items-start gap-3">
                              <FiTrendingUp className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                              <div className="flex-1">
                                <h4 className="font-medium text-foreground mb-1">{metric.metric_name}</h4>
                                <p className="text-sm text-muted-foreground mb-2">{metric.description}</p>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-muted-foreground">Target:</span>
                                  <span className="text-sm font-semibold text-primary">{metric.target_value}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-8">No business metrics available</p>
                      )}
                    </div>
                  )}

                  {/* Design/UX Requirements */}
                  {activeTab === 'design' && (
                    <div className="space-y-3">
                      {Array.isArray(spec.requirementsExtractorResponse.design_ux_requirements) && spec.requirementsExtractorResponse.design_ux_requirements.length > 0 ? (
                        spec.requirementsExtractorResponse.design_ux_requirements.map((req) => (
                          <div key={req.requirement_id} className="p-4 bg-background/50 rounded-xl border border-border">
                            <div className="flex items-start gap-3">
                              <FiUsers className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="text-xs font-mono text-muted-foreground">{req.requirement_id}</span>
                                </div>
                                <h4 className="font-medium text-foreground mb-1">{req.description}</h4>
                                <div className="mt-2 p-2 bg-accent/5 rounded-lg border border-accent/20">
                                  <p className="text-xs text-muted-foreground mb-1">User Impact:</p>
                                  <p className="text-sm text-foreground">{req.user_impact}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-8">No design/UX requirements available</p>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8">
                  {loading ? (
                    <>
                      <FiLoader className="w-8 h-8 text-muted-foreground animate-spin mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">Loading requirements...</p>
                    </>
                  ) : (
                    <>
                      <FiInbox className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground mb-2">No requirements data available</p>
                      <p className="text-xs text-muted-foreground">
                        {spec.id.startsWith('sample-')
                          ? 'Enable sample data mode to view example requirements'
                          : 'Generate a new specification to see detailed requirements'}
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Source Messages */}
          <div className="lg:col-span-1">
            <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg sticky top-24">
              <div className="flex items-center gap-2 mb-4">
                <FiInbox className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">Source Messages</h2>
              </div>

              {spec.inputCollectorResponse ? (
                <>
                  <p className="text-sm text-muted-foreground mb-4">
                    {spec.inputCollectorResponse.summary}
                  </p>

                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {Array.isArray(spec.inputCollectorResponse.collected_messages) && spec.inputCollectorResponse.collected_messages.length > 0 ? (
                      spec.inputCollectorResponse.collected_messages.map((msg, idx) => (
                        <div key={idx} className="bg-background/50 rounded-xl border border-border overflow-hidden">
                          <button
                            onClick={() => toggleMessage(idx)}
                            className="w-full p-3 flex items-start justify-between hover:bg-background/70 transition-colors text-left"
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-medium text-primary">{msg.source || 'Unknown'}</span>
                                {msg.sender && (
                                  <span className="text-xs text-muted-foreground">• {msg.sender}</span>
                                )}
                              </div>
                              <p className={`text-sm text-foreground ${expandedMessages.includes(idx) ? '' : 'line-clamp-2'}`}>
                                {msg.content || 'No content'}
                              </p>
                            </div>
                            {expandedMessages.includes(idx) ? (
                              <FiChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1 ml-2" />
                            ) : (
                              <FiChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1 ml-2" />
                            )}
                          </button>
                          {expandedMessages.includes(idx) && msg.timestamp && (
                            <div className="px-3 pb-3 border-t border-border pt-2">
                              <p className="text-xs text-muted-foreground">
                                {new Date(msg.timestamp).toLocaleString()}
                              </p>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">No messages collected</p>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-xs text-muted-foreground text-center">
                      Total: {spec.inputCollectorResponse.total_messages_collected} messages
                    </p>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <FiInbox className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No source messages available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
