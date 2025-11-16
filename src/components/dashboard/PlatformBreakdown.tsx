import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface PlatformBreakdownProps {
  brandId: string;
}

const PlatformBreakdown = ({ brandId }: PlatformBreakdownProps) => {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetchPlatformData();
  }, [brandId]);

  const fetchPlatformData = async () => {
    const { data: mentions } = await supabase
      .from("mentions")
      .select("platform")
      .eq("brand_id", brandId);

    if (mentions) {
      const platformCounts: Record<string, number> = {};
      mentions.forEach((mention) => {
        platformCounts[mention.platform] = (platformCounts[mention.platform] || 0) + 1;
      });

      const chartData = Object.entries(platformCounts).map(([platform, count]) => ({
        platform: platform.charAt(0).toUpperCase() + platform.slice(1),
        mentions: count,
      }));

      setData(chartData);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Platform Breakdown</CardTitle>
        <CardDescription>Mentions across different platforms</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="platform" 
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                }}
              />
              <Bar 
                dataKey="mentions" 
                fill="hsl(var(--primary))" 
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default PlatformBreakdown;
