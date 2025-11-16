import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { BarChart3, TrendingUp, MessageSquare, Users, Activity } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold">Brand Analytics</h1>
          </div>
          <Button onClick={() => navigate("/auth")}>Get Started</Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <div className="space-y-4">
            <h2 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
              Track Your Brand in Real-Time
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Monitor brand mentions, analyze sentiment, and measure engagement across all major platforms with AI-powered insights.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 justify-center">
            <Button size="lg" onClick={() => navigate("/auth")} className="bg-gradient-to-r from-primary to-accent">
              Start Tracking
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/dashboard")}>
              View Demo
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
            <div className="p-6 rounded-lg bg-card shadow-sm border">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Real-Time Mentions</h3>
              <p className="text-sm text-muted-foreground">
                Track brand mentions as they happen across social media and web platforms
              </p>
            </div>

            <div className="p-6 rounded-lg bg-card shadow-sm border">
              <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center mb-4">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
              <h3 className="font-semibold mb-2">Sentiment Analysis</h3>
              <p className="text-sm text-muted-foreground">
                AI-powered sentiment detection to understand public perception
              </p>
            </div>

            <div className="p-6 rounded-lg bg-card shadow-sm border">
              <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-accent" />
              </div>
              <h3 className="font-semibold mb-2">Engagement Metrics</h3>
              <p className="text-sm text-muted-foreground">
                Measure reach, engagement, and impact of your brand presence
              </p>
            </div>

            <div className="p-6 rounded-lg bg-card shadow-sm border">
              <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center mb-4">
                <Activity className="h-6 w-6 text-warning" />
              </div>
              <h3 className="font-semibold mb-2">Platform Analytics</h3>
              <p className="text-sm text-muted-foreground">
                Compare performance across Twitter, Facebook, LinkedIn, and more
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
