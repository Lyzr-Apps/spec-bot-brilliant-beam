'use client'

import { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiFileText, FiSettings, FiLoader, FiCheckCircle, FiAlertCircle, FiClock, FiInbox, FiLayers } from 'react-icons/fi'
import Link from 'next/link'

// Agent IDs
const SPECIFICATION_COORDINATOR_ID = '698cc46117e9bd9a1c8a61b1'
const INPUT_COLLECTOR_ID = '698cc415f78bf83794cbcf0b'
const REQUIREMENTS_EXTRACTOR_ID = '698cc439fad5cbcae4bce914'
const DOCUMENT_GENERATOR_ID = '698cc44b33990ac9091036af'

// TypeScript Interfaces based on response schemas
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

export default function Home() {
  const [keywords, setKeywords] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sampleDataMode, setSampleDataMode] = useState(false)
  const [recentSpecs, setRecentSpecs] = useState<SavedSpecification[]>([])
  const [triggerKeywordsList, setTriggerKeywordsList] = useState<string[]>([])

  // Load saved data from localStorage on mount
  useEffect(() => {
    const savedSpecs = localStorage.getItem('specifications')
    if (savedSpecs) {
      try {
        setRecentSpecs(JSON.parse(savedSpecs))
      } catch (e) {
        console.error('Failed to parse saved specs', e)
      }
    }

    const savedKeywords = localStorage.getItem('triggerKeywords')
    if (savedKeywords) {
      try {
        setTriggerKeywordsList(JSON.parse(savedKeywords))
      } catch (e) {
        console.error('Failed to parse saved keywords', e)
      }
    }
  }, [])

  // Sample data when toggle is on
  useEffect(() => {
    if (sampleDataMode) {
      setKeywords('feature request, #spec-needed, enhancement')

      // Generate sample specifications
      const sampleSpecs: SavedSpecification[] = [
        {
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
            specification_summary: 'Successfully generated specification for bulk data export API with CSV and JSON support.',
            next_steps: [
              'Review technical requirements with engineering team',
              'Schedule sprint planning for implementation',
              'Set up monitoring for API rate limits'
            ]
          }
        },
        {
          id: 'sample-2',
          name: 'User Authentication Enhancement',
          date: new Date(Date.now() - 172800000).toISOString(),
          status: 'in_progress',
          revisionCount: 1,
          coordinatorResponse: {
            workflow_status: 'in_progress',
            messages_collected: 12,
            requirements_extracted: 6,
            document_generated: false,
            specification_summary: 'Gathering requirements for SSO integration and MFA support.',
            next_steps: [
              'Complete requirements extraction',
              'Wait for security team approval',
              'Generate final specification document'
            ]
          }
        },
        {
          id: 'sample-3',
          name: 'Dashboard Analytics Widget',
          date: new Date(Date.now() - 259200000).toISOString(),
          status: 'completed',
          revisionCount: 2,
          coordinatorResponse: {
            workflow_status: 'completed',
            messages_collected: 18,
            requirements_extracted: 7,
            document_generated: true,
            specification_summary: 'Real-time analytics dashboard with customizable widgets and data visualization.',
            next_steps: [
              'Begin UI/UX design phase',
              'Set up data pipeline infrastructure',
              'Plan A/B testing strategy'
            ]
          }
        }
      ]

      setRecentSpecs(sampleSpecs)
      setTriggerKeywordsList(['feature request', '#spec-needed', 'enhancement', 'improvement'])
    } else {
      setKeywords('')
      // Reload from localStorage
      const savedSpecs = localStorage.getItem('specifications')
      if (savedSpecs) {
        try {
          setRecentSpecs(JSON.parse(savedSpecs))
        } catch (e) {
          setRecentSpecs([])
        }
      } else {
        setRecentSpecs([])
      }
    }
  }, [sampleDataMode])

  const handleGenerateSpecification = async () => {
    if (!keywords.trim() && !sampleDataMode) {
      setError('Please enter at least one keyword')
      return
    }

    setLoading(true)
    setError(null)
    setActiveAgentId(SPECIFICATION_COORDINATOR_ID)

    const message = `Generate a complete feature specification based on messages containing keywords: ${keywords || 'feature request, #spec-needed'}`

    try {
      // Call the Manager Agent (Specification Coordinator)
      const result = await callAIAgent(message, SPECIFICATION_COORDINATOR_ID)

      if (result.success && result.response?.result) {
        const coordinatorData = result.response.result as SpecificationCoordinatorResponse

        // Also fetch detailed requirements and messages
        setActiveAgentId(REQUIREMENTS_EXTRACTOR_ID)

        // Call Requirements Extractor with the summary from coordinator
        const reqMessage = `Extract and categorize requirements from this specification summary: ${coordinatorData.specification_summary}`
        const reqResult = await callAIAgent(reqMessage, REQUIREMENTS_EXTRACTOR_ID)

        let requirementsData: RequirementsExtractorResponse | undefined
        if (reqResult.success && reqResult.response?.result) {
          requirementsData = reqResult.response.result as RequirementsExtractorResponse
        }

        setActiveAgentId(INPUT_COLLECTOR_ID)

        // Call Input Collector to get source messages
        const inputMessage = `Collect messages containing keywords: ${keywords || 'feature request'}`
        const inputResult = await callAIAgent(inputMessage, INPUT_COLLECTOR_ID)

        let inputData: InputCollectorResponse | undefined
        if (inputResult.success && inputResult.response?.result) {
          inputData = inputResult.response.result as InputCollectorResponse
        }

        // Create new specification entry with all data
        const newSpec: SavedSpecification = {
          id: `spec-${Date.now()}`,
          name: `Specification ${new Date().toLocaleDateString()}`,
          date: new Date().toISOString(),
          status: coordinatorData.workflow_status || 'completed',
          revisionCount: 1,
          coordinatorResponse: coordinatorData,
          requirementsExtractorResponse: requirementsData,
          inputCollectorResponse: inputData
        }

        // Save to localStorage
        const updatedSpecs = [newSpec, ...recentSpecs.slice(0, 9)]
        setRecentSpecs(updatedSpecs)
        localStorage.setItem('specifications', JSON.stringify(updatedSpecs))

        // Navigate to specification view
        window.location.href = `/specification/${newSpec.id}`
      } else {
        setError(result.error || 'Failed to generate specification')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <FiCheckCircle className="w-4 h-4 text-primary" />
      case 'in_progress':
        return <FiClock className="w-4 h-4 text-accent" />
      case 'failed':
        return <FiAlertCircle className="w-4 h-4 text-destructive" />
      default:
        return <FiFileText className="w-4 h-4 text-muted-foreground" />
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string }> = {
      completed: { label: 'Completed', className: 'bg-primary/10 text-primary border-primary/20' },
      in_progress: { label: 'In Progress', className: 'bg-accent/10 text-accent border-accent/20' },
      failed: { label: 'Failed', className: 'bg-destructive/10 text-destructive border-destructive/20' }
    }

    const config = statusConfig[status] || { label: status, className: 'bg-muted text-muted-foreground border-border' }

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-md border ${config.className}`}>
        {config.label}
      </span>
    )
  }

  const statsThisWeek = recentSpecs.filter(spec => {
    const specDate = new Date(spec.date)
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    return specDate > weekAgo
  }).length

  const totalMessagesProcessed = recentSpecs.reduce((acc, spec) => {
    return acc + (spec.coordinatorResponse?.messages_collected || 0)
  }, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[hsl(120,25%,96%)] via-[hsl(140,30%,94%)] via-[hsl(160,25%,95%)] to-[hsl(100,20%,96%)]">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <FiLayers className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">Feature Specification Platform</h1>
                <p className="text-sm text-muted-foreground">Automate requirement gathering & documentation</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Sample Data Toggle */}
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
              <Link
                href="/settings"
                className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-xl transition-all duration-300 hover:shadow-md"
              >
                <FiSettings className="w-4 h-4" />
                <span className="text-sm font-medium">Settings</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Configuration & Generate */}
          <div className="lg:col-span-1 space-y-6">
            {/* Configuration Card */}
            <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">Configuration</h2>
                <Link href="/settings" className="text-xs text-primary hover:underline">
                  Edit
                </Link>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Active Trigger Keywords
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {triggerKeywordsList.length > 0 ? (
                      triggerKeywordsList.map((keyword, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-md border border-primary/20"
                        >
                          {keyword}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">No keywords configured</span>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-border">
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Connected Channels
                  </label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Slack</span>
                      <span className="text-primary font-medium">OAuth Connected</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Gmail</span>
                      <span className="text-primary font-medium">OAuth Connected</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Generate Specification */}
            <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg">
              <h2 className="text-lg font-semibold text-foreground mb-4">Generate Specification</h2>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Search Keywords
                  </label>
                  <input
                    type="text"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    placeholder="e.g., feature request, #spec-needed"
                    className="w-full px-3 py-2 bg-background border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Comma-separated keywords to search in messages
                  </p>
                </div>

                {error && (
                  <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-xl">
                    <FiAlertCircle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-destructive">{error}</p>
                  </div>
                )}

                <button
                  onClick={handleGenerateSpecification}
                  disabled={loading}
                  className="w-full px-4 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-medium transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <FiLoader className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FiFileText className="w-4 h-4" />
                      Generate Specification
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg">
              <h2 className="text-lg font-semibold text-foreground mb-4">Quick Stats</h2>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Messages Processed</span>
                  <span className="text-lg font-semibold text-foreground">{totalMessagesProcessed}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Specs This Week</span>
                  <span className="text-lg font-semibold text-foreground">{statsThisWeek}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Specifications</span>
                  <span className="text-lg font-semibold text-foreground">{recentSpecs.length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right column - Recent Specifications */}
          <div className="lg:col-span-2">
            <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg">
              <h2 className="text-lg font-semibold text-foreground mb-4">Recent Specifications</h2>

              {recentSpecs.length === 0 ? (
                <div className="text-center py-12">
                  <FiInbox className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground mb-1">No specifications yet</p>
                  <p className="text-xs text-muted-foreground">Generate your first specification to get started</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentSpecs.map((spec) => (
                    <Link
                      key={spec.id}
                      href={`/specification/${spec.id}`}
                      className="block bg-background/50 rounded-xl border border-border p-4 hover:shadow-md transition-all duration-300 hover:border-primary/30"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3 flex-1">
                          {getStatusIcon(spec.status)}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-foreground mb-1 truncate">{spec.name}</h3>
                            <p className="text-xs text-muted-foreground">
                              {new Date(spec.date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                        {getStatusBadge(spec.status)}
                      </div>

                      {spec.coordinatorResponse && (
                        <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-border">
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground mb-1">Messages</p>
                            <p className="text-sm font-semibold text-foreground">
                              {spec.coordinatorResponse.messages_collected}
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground mb-1">Requirements</p>
                            <p className="text-sm font-semibold text-foreground">
                              {spec.coordinatorResponse.requirements_extracted}
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground mb-1">Revisions</p>
                            <p className="text-sm font-semibold text-foreground">{spec.revisionCount}</p>
                          </div>
                        </div>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Agent Status Section */}
        <div className="mt-8 bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg">
          <h2 className="text-sm font-semibold text-foreground mb-4">AI Agents</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { id: SPECIFICATION_COORDINATOR_ID, name: 'Specification Coordinator', purpose: 'Orchestrates workflow' },
              { id: INPUT_COLLECTOR_ID, name: 'Input Collector', purpose: 'Gathers messages' },
              { id: REQUIREMENTS_EXTRACTOR_ID, name: 'Requirements Extractor', purpose: 'Analyzes requirements' },
              { id: DOCUMENT_GENERATOR_ID, name: 'Document Generator', purpose: 'Creates documents' }
            ].map((agent) => (
              <div
                key={agent.id}
                className={`p-3 rounded-xl border transition-all duration-300 ${
                  activeAgentId === agent.id
                    ? 'bg-primary/10 border-primary shadow-md'
                    : 'bg-background/50 border-border'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {activeAgentId === agent.id ? (
                    <FiLoader className="w-3 h-3 text-primary animate-spin" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                  )}
                  <span className="text-xs font-medium text-foreground">{agent.name}</span>
                </div>
                <p className="text-xs text-muted-foreground">{agent.purpose}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
