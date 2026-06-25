import { useParams } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { ArrowLeft, Download, Share2, Clock, CheckCircle, AlertCircle, Zap } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";

export default function ResearchDetail() {
  const { isAuthenticated } = useAuth();
  const { jobId } = useParams();
  const [autoRefresh, setAutoRefresh] = useState(true);

  const jobStatusQuery = trpc.research.getJobStatus.useQuery(
    { jobId: parseInt(jobId || "0") },
    { enabled: !!jobId && isAuthenticated, refetchInterval: autoRefresh ? 2000 : false }
  );

  const reportQuery = trpc.research.getReport.useQuery(
    { jobId: parseInt(jobId || "0") },
    { enabled: !!jobId && isAuthenticated && jobStatusQuery.data?.job?.status === "completed" }
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <p className="text-slate-400">Please log in to view research details.</p>
      </div>
    );
  }

  const job = jobStatusQuery.data?.job;
  const agents = jobStatusQuery.data?.agents || [];
  const report = reportQuery.data?.report;
  const citations = reportQuery.data?.citations || [];

  const getAgentIcon = (agentName: string) => {
    const icons: Record<string, string> = {
      "news agent": "📰",
      "fundamentals agent": "📊",
      "technical indicators agent": "📈",
      "filing intelligence agent": "📄",
      "report writer agent": "✍️",
    };
    return icons[agentName.toLowerCase()] || "🤖";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success": return "bg-emerald-600/20 text-emerald-400 border-emerald-500/30";
      case "running": return "bg-blue-600/20 text-blue-400 border-blue-500/30";
      case "failed": return "bg-red-600/20 text-red-400 border-red-500/30";
      case "retry": return "bg-yellow-600/20 text-yellow-400 border-yellow-500/30";
      default: return "bg-slate-600/20 text-slate-400 border-slate-500/30";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <div className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">{job?.symbol}</h1>
              <p className="text-slate-400 text-sm">Research Job #{job?.id}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Badge className={`${getStatusColor(job?.status || "pending")} border`}>
              {job?.status?.toUpperCase()}
            </Badge>
            {job?.status === "completed" && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="border-slate-600">
                  <Download className="w-4 h-4 mr-2" />
                  Export PDF
                </Button>
                <Button variant="outline" size="sm" className="border-slate-600">
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {jobStatusQuery.isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : !job ? (
          <Card className="bg-slate-800/50 border-slate-700 p-12 text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <p className="text-slate-400">Research job not found</p>
          </Card>
        ) : (
          <Tabs defaultValue="agents" className="w-full">
            <TabsList className="bg-slate-800/50 border-b border-slate-700 mb-6">
              <TabsTrigger value="agents" className="data-[state=active]:bg-emerald-600">
                Live Agent Terminal
              </TabsTrigger>
              {job.status === "completed" && (
                <TabsTrigger value="report" className="data-[state=active]:bg-emerald-600">
                  Research Report
                </TabsTrigger>
              )}
              <TabsTrigger value="details" className="data-[state=active]:bg-emerald-600">
                Job Details
              </TabsTrigger>
            </TabsList>

            {/* Agent Terminal Tab */}
            <TabsContent value="agents" className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Multi-Agent Execution Pipeline</h2>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <label className="text-sm text-slate-400">Auto-refresh</label>
                </div>
              </div>

              <div className="space-y-4">
                {agents.length === 0 ? (
                  <Card className="bg-slate-800/50 border-slate-700 p-8 text-center">
                    <p className="text-slate-400">Agents will appear here as the research job progresses...</p>
                  </Card>
                ) : (
                  agents.map((agent, idx) => (
                    <Card key={agent.id} className={`bg-slate-800/50 border transition-all ${getStatusColor(agent.status)}`}>
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{getAgentIcon(agent.agentName)}</span>
                            <div>
                              <h3 className="font-semibold capitalize">{agent.agentName}</h3>
                            <p className="text-xs text-slate-400">
                                {agent.startedAt && `Started: ${new Date(agent.startedAt as any).toLocaleTimeString()}`}
                            </p>
                            </div>
                          </div>
                          <Badge className={`${getStatusColor(agent.status)} border`}>
                            {agent.status.toUpperCase()}
                          </Badge>
                        </div>

                        {/* Agent Metrics */}
                        <div className="grid grid-cols-4 gap-4 mb-4 p-4 bg-slate-900/50 rounded-lg">
                          <div>
                            <p className="text-xs text-slate-400">Tokens Used</p>
                            <p className="text-lg font-bold">{agent.tokensUsed || 0}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">Sources Found</p>
                            <p className="text-lg font-bold">{agent.sourcesFound || 0}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">Confidence</p>
                            <p className="text-lg font-bold">{agent.confidenceScore ? `${(parseFloat(agent.confidenceScore.toString()) * 100).toFixed(0)}%` : "—"}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">Runtime</p>
                            <p className="text-lg font-bold">
                              {agent.startedAt && agent.completedAt
                                ? `${Math.round((new Date(agent.completedAt).getTime() - new Date(agent.startedAt).getTime()) / 1000)}s`
                                : "—"}
                            </p>
                          </div>
                        </div>

                        {/* Agent Output */}
                        {agent.output && (
                          <div className="bg-slate-900/50 rounded-lg p-4 max-h-48 overflow-y-auto">
                            <p className="text-xs text-slate-400 mb-2">Output:</p>
                            <pre className="text-xs text-slate-300 whitespace-pre-wrap break-words font-mono">
                              {agent.output}
                            </pre>
                          </div>
                        )}

                        {/* Error Message */}
                        {agent.errorMessage && (
                          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 mt-4">
                            <p className="text-xs text-red-400">Error: {agent.errorMessage}</p>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            {/* Report Tab */}
            {job.status === "completed" && (
              <TabsContent value="report" className="space-y-6">
                {reportQuery.isLoading ? (
                  <div className="flex justify-center py-12">
                    <Spinner />
                  </div>
                ) : !report ? (
                  <Card className="bg-slate-800/50 border-slate-700 p-12 text-center">
                    <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                    <p className="text-slate-400">Report not found</p>
                  </Card>
                ) : (
                  <div className="space-y-6">
                    {/* Confidence Score */}
                    <Card className={`bg-slate-800/50 border p-6 ${
                      report.confidenceScore === "Strong" ? "border-emerald-500/50" :
                      report.confidenceScore === "Moderate" ? "border-yellow-500/50" :
                      "border-red-500/50"
                    }`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold mb-2">Confidence Score</h3>
                          <p className="text-slate-400">Overall confidence in this analysis</p>
                        </div>
                        <div className={`text-4xl font-bold px-6 py-4 rounded-lg ${
                          report.confidenceScore === "Strong" ? "bg-emerald-600/20 text-emerald-400" :
                          report.confidenceScore === "Moderate" ? "bg-yellow-600/20 text-yellow-400" :
                          "bg-red-600/20 text-red-400"
                        }`}>
                          {report.confidenceScore}
                        </div>
                      </div>
                    </Card>

                    {/* Report Sections */}
                    {[
                      { key: "executiveSummary", title: "Executive Summary" },
                      { key: "investmentThesis", title: "Investment Thesis" },
                      { key: "keyCatalysts", title: "Key Catalysts" },
                      { key: "risks", title: "Risks" },
                      { key: "bullCase", title: "Bull Case" },
                      { key: "bearCase", title: "Bear Case" },
                    ].map((section) => (
                      report[section.key as keyof typeof report] && (
                        <Card key={section.key} className="bg-slate-800/50 border-slate-700 p-6">
                          <h3 className="text-lg font-semibold mb-4">{section.title}</h3>
                          <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {String(report[section.key as keyof typeof report])}
                          </p>
                        </Card>
                      )
                    ))}

                    {/* Citations */}
                    {citations.length > 0 && (
                      <Card className="bg-slate-800/50 border-slate-700 p-6">
                        <h3 className="text-lg font-semibold mb-4">Sources & Citations</h3>
                        <div className="space-y-4">
                          {citations.map((citation, idx) => (
                            <div key={idx} className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                              <p className="text-sm font-semibold text-emerald-400 mb-2">Claim:</p>
                              <p className="text-sm text-slate-300 mb-3">{citation.claimText}</p>
                              <p className="text-sm font-semibold text-slate-400 mb-2">Source:</p>
                              <p className="text-sm text-slate-400 mb-2">{citation.sourceText}</p>
                              {citation.sourceUrl && (
                                <a href={citation.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-400 hover:underline">
                                  View source →
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      </Card>
                    )}
                  </div>
                )}
              </TabsContent>
            )}

            {/* Details Tab */}
            <TabsContent value="details">
              <Card className="bg-slate-800/50 border-slate-700 p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-slate-400 text-sm mb-1">Job ID</p>
                    <p className="text-lg font-semibold">{job.id}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm mb-1">Symbol</p>
                    <p className="text-lg font-semibold">{job.symbol}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm mb-1">Status</p>
                    <p className="text-lg font-semibold capitalize">{job.status}</p>
                  </div>
                  {job.topic && (
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Topic</p>
                      <p className="text-lg font-semibold">{job.topic}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-slate-400 text-sm mb-1">Created</p>
                    <p className="text-lg font-semibold">{new Date(job.createdAt).toLocaleString()}</p>
                  </div>
                  {job.completedAt && (
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Completed</p>
                      <p className="text-lg font-semibold">{new Date(job.completedAt).toLocaleString()}</p>
                    </div>
                  )}
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
