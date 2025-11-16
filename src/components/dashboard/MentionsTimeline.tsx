import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { format, subDays } from "date-fns";

interface MentionsTimelineProps {
  brandId: string;
}

const MentionsTimeline = ({ brandId }: MentionsTimelineProps) => {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetchTimelineData();
  }, [brandId]);

  const fetchTimelineData = async () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, "yyyy-MM-dd"),
        displayDate: format(date, "MMM dd"),
        positive: 0,
        neutral: 0,
        negative: 0,
      };
    });

    const { data: mentions } = await supabase
      .from("mentions")
      .select("sentiment, created_at")
      .eq("brand_id", brandId)
      .gte("created_at", format(subDays(new Date(), 6), "yyyy-MM-dd"));

    if (mentions) {
      mentions.forEach((mention) => {
        const mentionDate = format(new Date(mention.created_at), "yyyy-MM-dd");
        const dayData = last7Days.find(d => d.date === mentionDate);
        if (dayData && mention.sentiment) {
          dayData[mention.sentiment]++;
        }
      });
    }

    setData(last7Days);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mentions Timeline</CardTitle>
        <CardDescription>Last 7 days of brand mentions</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="displayDate" 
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
            <Legend />
            <Line 
              type="monotone" 
              dataKey="positive" 
              stroke="hsl(var(--success))" 
              strokeWidth={2}
              name="Positive"
            />
            <Line 
              type="monotone" 
              dataKey="neutral" 
              stroke="hsl(var(--warning))" 
              strokeWidth={2}
              name="Neutral"
            />
            <Line 
              type="monotone" 
              dataKey="negative" 
              stroke="hsl(var(--destructive))" 
              strokeWidth={2}
              name="Negative"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default MentionsTimeline;
