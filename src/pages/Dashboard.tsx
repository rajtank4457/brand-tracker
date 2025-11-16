import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { TrendingUp, MessageSquare, BarChart3, Users, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import SentimentChart from "@/components/dashboard/SentimentChart";
import MentionsTimeline from "@/components/dashboard/MentionsTimeline";
import PlatformBreakdown from "@/components/dashboard/PlatformBreakdown";
import MetricCard from "@/components/dashboard/MetricCard";
import BrandSelector from "@/components/dashboard/BrandSelector";
import AddMentionDialog from "@/components/dashboard/AddMentionDialog";

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [metrics, setMetrics] = useState({
    totalMentions: 0,
    positiveCount: 0,
    neutralCount: 0,
    negativeCount: 0,
    totalEngagement: 0,
    totalReach: 0,
  });

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (selectedBrand) {
      fetchMetrics();
      subscribeToMentions();
    }
  }, [selectedBrand]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }
    setLoading(false);
  };

  const fetchMetrics = async () => {
    if (!selectedBrand) return;

    const { data: mentions } = await supabase
      .from("mentions")
      .select("*")
      .eq("brand_id", selectedBrand);

    if (mentions) {
      const totalMentions = mentions.length;
      const positiveCount = mentions.filter(m => m.sentiment === "positive").length;
      const neutralCount = mentions.filter(m => m.sentiment === "neutral").length;
      const negativeCount = mentions.filter(m => m.sentiment === "negative").length;
      const totalEngagement = mentions.reduce((sum, m) => sum + (m.engagement_count || 0), 0);
      const totalReach = mentions.reduce((sum, m) => sum + (m.reach || 0), 0);

      setMetrics({
        totalMentions,
        positiveCount,
        neutralCount,
        negativeCount,
        totalEngagement,
        totalReach,
      });
    }
  };

  const subscribeToMentions = () => {
    const channel = supabase
      .channel('mentions-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'mentions',
          filter: `brand_id=eq.${selectedBrand}`
        },
        () => {
          fetchMetrics();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  const sentimentScore = metrics.totalMentions > 0
    ? ((metrics.positiveCount - metrics.negativeCount) / metrics.totalMentions) * 100
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Brand Analytics</h1>
              <p className="text-sm text-muted-foreground">Real-time brand tracking dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <BrandSelector
              selectedBrand={selectedBrand}
              onSelectBrand={setSelectedBrand}
            />
            {selectedBrand && (
              <AddMentionDialog brandId={selectedBrand} onMentionAdded={fetchMetrics} />
            )}
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!selectedBrand ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
            <BarChart3 className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">Select a Brand</h2>
            <p className="text-muted-foreground">Choose a brand from the dropdown above to view analytics</p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <MetricCard
                title="Total Mentions"
                value={metrics.totalMentions}
                icon={MessageSquare}
                trend="+12.5%"
              />
              <MetricCard
                title="Sentiment Score"
                value={`${sentimentScore.toFixed(1)}%`}
                icon={TrendingUp}
                trend={sentimentScore > 0 ? "positive" : "negative"}
                valueColor={sentimentScore > 0 ? "text-success" : "text-destructive"}
              />
              <MetricCard
                title="Total Engagement"
                value={metrics.totalEngagement.toLocaleString()}
                icon={Users}
                trend="+8.2%"
              />
              <MetricCard
                title="Total Reach"
                value={metrics.totalReach.toLocaleString()}
                icon={BarChart3}
                trend="+15.3%"
              />
            </div>

            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="sentiment">Sentiment Analysis</TabsTrigger>
                <TabsTrigger value="platforms">Platforms</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-2">
                  <SentimentChart
                    positive={metrics.positiveCount}
                    neutral={metrics.neutralCount}
                    negative={metrics.negativeCount}
                  />
                  <PlatformBreakdown brandId={selectedBrand} />
                </div>
                <MentionsTimeline brandId={selectedBrand} />
              </TabsContent>

              <TabsContent value="sentiment" className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-3">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-success">Positive</CardTitle>
                      <CardDescription>Favorable mentions</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-4xl font-bold text-success">{metrics.positiveCount}</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {metrics.totalMentions > 0
                          ? `${((metrics.positiveCount / metrics.totalMentions) * 100).toFixed(1)}% of total`
                          : '0% of total'}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-warning">Neutral</CardTitle>
                      <CardDescription>Balanced mentions</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-4xl font-bold text-warning">{metrics.neutralCount}</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {metrics.totalMentions > 0
                          ? `${((metrics.neutralCount / metrics.totalMentions) * 100).toFixed(1)}% of total`
                          : '0% of total'}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-destructive">Negative</CardTitle>
                      <CardDescription>Critical mentions</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-4xl font-bold text-destructive">{metrics.negativeCount}</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {metrics.totalMentions > 0
                          ? `${((metrics.negativeCount / metrics.totalMentions) * 100).toFixed(1)}% of total`
                          : '0% of total'}
                      </p>
                    </CardContent>
                  </Card>
                </div>
                <SentimentChart
                  positive={metrics.positiveCount}
                  neutral={metrics.neutralCount}
                  negative={metrics.negativeCount}
                />
              </TabsContent>

              <TabsContent value="platforms">
                <div className="grid gap-6 lg:grid-cols-2">
                  <PlatformBreakdown brandId={selectedBrand} />
                  <MentionsTimeline brandId={selectedBrand} />
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
