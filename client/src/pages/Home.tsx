import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, BarChart3, Brain, FileText, Zap, TrendingUp, Shield, Clock } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-md bg-slate-950/80 border-b border-emerald-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
            MarketMind
          </div>
          <div className="flex gap-4">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button className="bg-emerald-600 hover:bg-emerald-700">Dashboard</Button>
              </Link>
            ) : (
              <>
                <a href={getLoginUrl()}>
                  <Button variant="outline" className="border-emerald-500/30 hover:border-emerald-500">
                    Sign In
                  </Button>
                </a>
                <a href={getLoginUrl()}>
                  <Button className="bg-emerald-600 hover:bg-emerald-700">Get Started</Button>
                </a>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-8 inline-block px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30">
            <span className="text-emerald-400 text-sm font-semibold">AI-Powered Research Platform</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            AI-Powered Institutional Investment Research in Minutes
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            Transform fragmented financial data into auditable, source-cited investment intelligence. 
            MarketMind combines multi-agent AI with institutional-grade analysis.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <a href={getLoginUrl()}>
              <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-6 text-lg">
                Start Research <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-slate-600 hover:border-emerald-500 px-8 py-6 text-lg"
            >
              Watch Demo
            </Button>
          </div>

          {/* Hero Image Placeholder */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-lg blur-3xl opacity-20"></div>
            <div className="relative bg-slate-800/50 border border-slate-700 rounded-lg p-8 backdrop-blur-sm">
              <div className="aspect-video bg-gradient-to-br from-slate-700 to-slate-900 rounded-lg flex items-center justify-center">
                <div className="text-slate-500 text-center">
                  <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Research Dashboard Preview</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50 border-t border-slate-800">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful Features for Serious Analysts</h2>
            <p className="text-slate-400 text-lg">Everything you need for institutional-grade research</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Brain,
                title: "Multi-Agent Pipeline",
                description: "News, fundamentals, technicals, filings, and synthesis agents working in parallel"
              },
              {
                icon: Zap,
                title: "Real-Time Progress",
                description: "Watch each agent step-by-step as it analyzes data in real-time"
              },
              {
                icon: FileText,
                title: "Source-Cited Reports",
                description: "Every insight links back to original sources for complete traceability"
              },
              {
                icon: TrendingUp,
                title: "Research Diff Engine",
                description: "Compare reports over time to track how your thesis evolves"
              },
              {
                icon: Shield,
                title: "Confidence Scoring",
                description: "Strong, Moderate, or Weak confidence ratings based on evidence quality"
              },
              {
                icon: Clock,
                title: "Hybrid Search",
                description: "Search past reports by keyword and semantic meaning"
              },
            ].map((feature, idx) => (
              <Card key={idx} className="bg-slate-800/50 border-slate-700 hover:border-emerald-500/50 transition-all p-6">
                <feature.icon className="w-8 h-8 text-emerald-400 mb-4" />
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-sm">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How MarketMind Works</h2>
            <p className="text-slate-400 text-lg">A seamless workflow from symbol to institutional research</p>
          </div>

          <div className="grid md:grid-cols-5 gap-4 mb-12">
            {[
              { num: "1", label: "Enter Symbol", desc: "Input any stock, ETF, or asset" },
              { num: "2", label: "News Agent", desc: "Collects financial news" },
              { num: "3", label: "Fundamentals", desc: "Analyzes financial metrics" },
              { num: "4", label: "Technical", desc: "Calculates indicators" },
              { num: "5", label: "Report", desc: "Generates research brief" },
            ].map((step, idx) => (
              <div key={idx} className="relative">
                <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center mx-auto mb-4">
                    {step.num}
                  </div>
                  <h3 className="font-semibold mb-2">{step.label}</h3>
                  <p className="text-slate-400 text-sm">{step.desc}</p>
                </div>
                {idx < 4 && (
                  <div className="hidden md:block absolute top-1/2 -right-2 transform -translate-y-1/2">
                    <ArrowRight className="w-6 h-6 text-emerald-500" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-emerald-500/10 to-blue-500/10 border border-emerald-500/20 rounded-lg p-8 text-center">
            <p className="text-slate-300 mb-6">
              All agents run in parallel, with real-time progress updates and source citations throughout
            </p>
            <a href={getLoginUrl()}>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                Try It Now <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/50 border-t border-slate-800">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-slate-400 text-lg">Choose the plan that fits your research needs</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Starter",
                price: "$99",
                period: "/month",
                features: ["10 research jobs/month", "Basic reports", "Email support"]
              },
              {
                name: "Professional",
                price: "$299",
                period: "/month",
                features: ["Unlimited research jobs", "Advanced reports", "Real-time alerts", "Priority support"],
                highlighted: true
              },
              {
                name: "Enterprise",
                price: "Custom",
                period: "pricing",
                features: ["Custom integrations", "Dedicated support", "API access", "White-label options"]
              }
            ].map((plan, idx) => (
              <Card 
                key={idx} 
                className={`${
                  plan.highlighted 
                    ? "bg-gradient-to-br from-emerald-600/20 to-blue-600/20 border-emerald-500/50 scale-105" 
                    : "bg-slate-800/50 border-slate-700"
                } p-8 transition-all`}
              >
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-slate-400 ml-2">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, fidx) => (
                    <li key={fidx} className="flex items-center text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 mr-3"></span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button 
                  className={plan.highlighted ? "w-full bg-emerald-600 hover:bg-emerald-700" : "w-full border-emerald-500/30"}
                  variant={plan.highlighted ? "default" : "outline"}
                >
                  Get Started
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-6">
            {[
              {
                q: "How long does a research job take?",
                a: "Most research jobs complete in 2-5 minutes, depending on data availability and market conditions."
              },
              {
                q: "Can I export reports?",
                a: "Yes! Export as PDF, Markdown, or get a shareable link for easy distribution and collaboration."
              },
              {
                q: "What data sources do you use?",
                a: "We integrate with financial news APIs, SEC EDGAR, earnings call transcripts, and technical data providers."
              },
              {
                q: "Is the analysis auditable?",
                a: "Absolutely. Every claim in the report is source-cited, allowing you to verify the analysis."
              },
              {
                q: "Can I track multiple portfolios?",
                a: "Yes, create unlimited portfolios and monitor research coverage across all your holdings."
              },
              {
                q: "What about data privacy?",
                a: "Your data is encrypted, never shared, and compliant with GDPR and SOC2 standards."
              }
            ].map((item, idx) => (
              <div key={idx} className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover:border-emerald-500/30 transition-all">
                <h3 className="font-semibold text-lg mb-3">{item.q}</h3>
                <p className="text-slate-400">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-emerald-600/20 to-blue-600/20 border-t border-emerald-500/20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Transform Your Research?</h2>
          <p className="text-xl text-slate-300 mb-8">
            Join institutional analysts who trust MarketMind for auditable, source-cited investment research.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={getLoginUrl()}>
              <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 px-8 py-6 text-lg">
                Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-slate-600 hover:border-emerald-500 px-8 py-6 text-lg"
            >
              Schedule Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8 bg-slate-950">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-lg mb-4">MarketMind</h3>
              <p className="text-slate-400 text-sm">AI-powered institutional investment research</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#" className="hover:text-emerald-400">Features</a></li>
                <li><a href="#" className="hover:text-emerald-400">Pricing</a></li>
                <li><a href="#" className="hover:text-emerald-400">Documentation</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#" className="hover:text-emerald-400">About</a></li>
                <li><a href="#" className="hover:text-emerald-400">Blog</a></li>
                <li><a href="#" className="hover:text-emerald-400">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#" className="hover:text-emerald-400">Privacy</a></li>
                <li><a href="#" className="hover:text-emerald-400">Terms</a></li>
                <li><a href="#" className="hover:text-emerald-400">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 flex justify-between items-center text-slate-400 text-sm">
            <p>&copy; 2026 MarketMind. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-emerald-400">Twitter</a>
              <a href="#" className="hover:text-emerald-400">LinkedIn</a>
              <a href="#" className="hover:text-emerald-400">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
