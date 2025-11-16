import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Loader2 } from "lucide-react";

interface AddMentionDialogProps {
  brandId: string;
  onMentionAdded?: () => void;
}

type PlatformType = "twitter" | "facebook" | "instagram" | "linkedin" | "youtube" | "web" | "news";

const AddMentionDialog = ({ brandId, onMentionAdded }: AddMentionDialogProps) => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<{
    content: string;
    platform: PlatformType;
    author: string;
    engagement_count: string;
    reach: string;
  }>({
    content: "",
    platform: "twitter",
    author: "",
    engagement_count: "",
    reach: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // First, analyze sentiment using AI
      const { data: sentimentData, error: aiError } = await supabase.functions.invoke(
        "analyze-sentiment",
        { body: { content: formData.content } }
      );

      if (aiError) {
        throw aiError;
      }

      // Insert mention with analyzed sentiment
      const { error: insertError } = await supabase
        .from("mentions")
        .insert([
          {
            brand_id: brandId,
            content: formData.content,
            platform: formData.platform,
            author: formData.author || null,
            engagement_count: formData.engagement_count ? parseInt(formData.engagement_count) : 0,
            reach: formData.reach ? parseInt(formData.reach) : 0,
            sentiment: sentimentData.sentiment,
            sentiment_score: sentimentData.score,
          },
        ]);

      if (insertError) {
        throw insertError;
      }

      toast({
        title: "Success!",
        description: "Mention added and sentiment analyzed.",
      });

      setFormData({
        content: "",
        platform: "twitter",
        author: "",
        engagement_count: "",
        reach: "",
      });
      setOpen(false);
      onMentionAdded?.();
    } catch (error: any) {
      console.error("Error adding mention:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add mention",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Mention
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Brand Mention</DialogTitle>
          <DialogDescription>
            Add a brand mention to track. Sentiment will be analyzed automatically using AI.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="content">Content *</Label>
              <Textarea
                id="content"
                placeholder="Enter the mention content..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                required
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="platform">Platform *</Label>
              <Select
                value={formData.platform}
                onValueChange={(value) => setFormData({ ...formData, platform: value as PlatformType })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="twitter">Twitter</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="linkedin">LinkedIn</SelectItem>
                  <SelectItem value="youtube">YouTube</SelectItem>
                  <SelectItem value="web">Web</SelectItem>
                  <SelectItem value="news">News</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="author">Author</Label>
              <Input
                id="author"
                placeholder="@username or Author Name"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="engagement">Engagement Count</Label>
                <Input
                  id="engagement"
                  type="number"
                  placeholder="0"
                  value={formData.engagement_count}
                  onChange={(e) => setFormData({ ...formData, engagement_count: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reach">Reach</Label>
                <Input
                  id="reach"
                  type="number"
                  placeholder="0"
                  value={formData.reach}
                  onChange={(e) => setFormData({ ...formData, reach: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Add Mention"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddMentionDialog;
