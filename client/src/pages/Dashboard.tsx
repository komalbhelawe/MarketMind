import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Spinner } from "@/components/ui/spinner";
import { ArrowRight, Plus, Search, TrendingUp, Clock, CheckCircle } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [symbol, setSymbol] = useState("");
  const [topic, setTopic] = useState("");

  const createJobMutation = trpc.research.createJob.useMutation();
  const historyQuery = trpc.research.getHistory.useQuery({ limit: 20 });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <p className="text-slate-400">Please log in to access the dashboard.</p>
      </div>
    );
  }

  const handleCreateJob = async () => {
    if (!symbol.trim()) return;
    
    try {
      await createJobMutation.mutateAsync({
        symbol: symbol.toUpperCase(),
        topic: topic || undefined,
      });
      
      setSymbol("");
      setTopic("");
      historyQuery.refetch();
    } catch (error) {
      console.error("Error creating research job:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <div className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">MarketMind</h1>
            <p className="text-slate-400 text-sm">Welcome, {user?.name || "Analyst"}</p>
          </div>
          <div className="flex gap-4">
            <Link href="/watchlist">
              <Button variant="outline" className="border-slate-600">Watchlist</Button>
            </Link>
            <Link href="/portfolio">
              <Button variant="outline" className="border-slate-600">Portfolio</Button>
            </Link>
            <Link href="/settings">
              <Button variant="outline" className="border-slate-600">Settings</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Research Job Creation */}
        <div className="mb-12">
          <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-emerald-500/20 p-8">
            <h2 className="text-2xl font-bold mb-6">Start a New Research Job</h2>
            
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2">Stock Symbol or Asset</label>
                <Input
                  placeholder="e.g., AAPL, BTC, SPY"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  className="bg-slate-800 border-slate-700"
                  onKeyDown={(e) => e.key === "Enter" && handleCreateJob()}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Topic (Optional)</label>
                <Input
                  placeholder="e.g., earnings potential, risks"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="bg-slate-800 border-slate-700"
                  onKeyDown={(e) => e.key === "Enter" && handleCreateJob()}
                />
              </div>
              
              <div className="flex items-end">
                <Button
                  onClick={handleCreateJob}
                  disabled={!symbol.trim() || createJobMutation.isPending}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  {createJobMutation.isPending ? (
                    <>
                      <Spinner className="w-4 h-4 mr-2" />
                      Creating...
                    </>
                  ) : (
                    <>
                      Start Research <ArrowRight className="ml-2 w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>

            {createJobMutation.isError && (
              <div className="text-red-400 text-sm">
                Error: {createJobMutation.error?.message || "Failed to create research job"}
              </div>
            )}
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="recent" className="mb-12">
          <TabsList className="bg-slate-800/50 border-b border-slate-700">
            <TabsTrigger value="recent" className="data-[state=active]:bg-emerald-600">
              Recent Research
            </TabsTrigger>
            <TabsTrigger value="watchlist" className="data-[state=active]:bg-emerald-600">
              Watchlist
            </TabsTrigger>
            <TabsTrigger value="alerts" className="data-[state=active]:bg-emerald-600">
              Alerts
            </TabsTrigger>
          </TabsList>

          <TabsContent value="recent" className="mt-6">
            {historyQuery.isLoading ? (
              <div className="flex justify-center py-12">
                <Spinner />
              </div>
            ) : historyQuery.data && historyQuery.data.length > 0 ? (
              <div className="grid gap-4">
                {historyQuery.data.map((job) => (
                  <Link key={job.id} href={`/research/${job.id}`}>
                    <Card className="bg-slate-800/50 border-slate-700 hover:border-emerald-500/50 transition-all p-6 cursor-pointer">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold">{job.symbol}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              job.status === "completed" ? "bg-emerald-600/20 text-emerald-400" :
                              job.status === "running" ? "bg-blue-600/20 text-blue-400" :
                              job.status === "failed" ? "bg-red-600/20 text-red-400" :
                              "bg-slate-600/20 text-slate-400"
                            }`}>
                              {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                            </span>
                          </div>
                          {job.topic && (
                            <p className="text-slate-400 text-sm mb-2">{job.topic}</p>
                          )}
                          <p className="text-slate-500 text-xs flex items-center gap-2">
                            <Clock className="w-3 h-3" />
                            {new Date(job.createdAt).toLocaleDateString()} at {new Date(job.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-emerald-400" />
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <Card className="bg-slate-800/50 border-slate-700 p-12 text-center">
                <TrendingUp className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">No research jobs yet. Create one to get started!</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="watchlist" className="mt-6">
            <Card className="bg-slate-800/50 border-slate-700 p-12 text-center">
              <p className="text-slate-400 mb-4">Manage your watchlist</p>
              <Link href="/watchlist">
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Go to Watchlist
                </Button>
              </Link>
            </Card>
          </TabsContent>

          <TabsContent value="alerts" className="mt-6">
            <Card className="bg-slate-800/50 border-slate-700 p-12 text-center">
              <p className="text-slate-400 mb-4">Configure price and event alerts</p>
              <Link href="/alerts">
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Alert
                </Button>
              </Link>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Total Research Jobs</p>
                <p className="text-3xl font-bold">{historyQuery.data?.length || 0}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-emerald-400 opacity-50" />
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Completed Reports</p>
                <p className="text-3xl font-bold">
                  {historyQuery.data?.filter(j => j.status === "completed").length || 0}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-emerald-400 opacity-50" />
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Active Alerts</p>
                <p className="text-3xl font-bold">0</p>
              </div>
              <Search className="w-8 h-8 text-emerald-400 opacity-50" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
