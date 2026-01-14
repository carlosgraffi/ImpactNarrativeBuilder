import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  ChevronDown, 
  ChevronUp, 
  Edit3, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  Check, 
  X,
  ArrowUp,
  ArrowDown,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Block } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BlockCardProps {
  block: Block;
  index: number;
  totalBlocks: number;
  onUpdate: (updates: Partial<Block>) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onToggleIncluded: () => void;
  onRegenerate: (adjustmentPrompt: string) => Promise<void>;
  isRegenerating?: boolean;
}

const EVIDENCE_TIER_COLORS: Record<string, string> = {
  "Evidence": "bg-chart-1/20 text-chart-1 border-chart-1/30",
  "Modelled": "bg-chart-2/20 text-chart-2 border-chart-2/30",
  "Assumption": "bg-chart-4/20 text-chart-4 border-chart-4/30",
  "Needs validation": "bg-destructive/20 text-destructive border-destructive/30",
};

const CONFIDENCE_COLORS: Record<string, string> = {
  "High": "text-chart-1",
  "Medium": "text-chart-5",
  "Low": "text-destructive",
};

export function BlockCard({
  block,
  index,
  totalBlocks,
  onUpdate,
  onReorder,
  onToggleIncluded,
  onRegenerate,
  isRegenerating = false,
}: BlockCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(block.content_md);
  const [showRegenDialog, setShowRegenDialog] = useState(false);
  const [adjustmentPrompt, setAdjustmentPrompt] = useState("");

  const handleSaveEdit = () => {
    onUpdate({ content_md: editContent });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditContent(block.content_md);
    setIsEditing(false);
  };

  const handleRegenerate = async () => {
    setShowRegenDialog(false);
    await onRegenerate(adjustmentPrompt);
    setAdjustmentPrompt("");
  };

  const typeLabel = block.type.split("_").map(w => 
    w.charAt(0).toUpperCase() + w.slice(1)
  ).join(" ");

  return (
    <>
      <Card className={cn(
        "transition-all duration-200",
        !block.included && "opacity-50"
      )}>
        <CardHeader className="py-3 px-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1 rounded hover-elevate"
                data-testid={`button-expand-${block.id}`}
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                )}
              </button>
              
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-medium truncate">{block.title}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant="outline" className="text-xs py-0">
                    {typeLabel}
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className={cn("text-xs py-0 border", EVIDENCE_TIER_COLORS[block.evidence_tier])}
                  >
                    {block.evidence_tier}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => index > 0 && onReorder(index, index - 1)}
                disabled={index === 0}
                className="h-7 w-7"
                data-testid={`button-move-up-${block.id}`}
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => index < totalBlocks - 1 && onReorder(index, index + 1)}
                disabled={index === totalBlocks - 1}
                className="h-7 w-7"
                data-testid={`button-move-down-${block.id}`}
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggleIncluded}
                className="h-7 w-7"
                data-testid={`button-toggle-${block.id}`}
              >
                {block.included ? (
                  <Eye className="w-3.5 h-3.5 text-chart-1" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowRegenDialog(true)}
                disabled={isRegenerating}
                className="h-7 w-7"
                data-testid={`button-regen-${block.id}`}
              >
                {isRegenerating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>

        {isExpanded && (
          <CardContent className="px-4 pb-4 pt-0">
            <div className="space-y-4">
              {isEditing ? (
                <div className="space-y-2">
                  <Textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="min-h-[150px] font-mono text-sm"
                    data-testid={`textarea-edit-${block.id}`}
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCancelEdit}
                      className="gap-1"
                      data-testid={`button-cancel-edit-${block.id}`}
                    >
                      <X className="w-3.5 h-3.5" />
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleSaveEdit}
                      className="gap-1"
                      data-testid={`button-save-edit-${block.id}`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Save
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="relative group">
                  <div 
                    className="prose prose-sm prose-invert max-w-none text-foreground"
                    dangerouslySetInnerHTML={{ 
                      __html: block.content_md
                        .replace(/^### /gm, '<h3 class="text-base font-medium mt-3 mb-1">')
                        .replace(/^## /gm, '<h2 class="text-lg font-medium mt-4 mb-2">')
                        .replace(/^# /gm, '<h1 class="text-xl font-semibold mt-4 mb-2">')
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\*(.*?)\*/g, '<em>$1</em>')
                        .replace(/\n- /g, '<br/>• ')
                        .replace(/\n\n/g, '</p><p class="mt-2">')
                        .replace(/\n/g, '<br/>')
                    }}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity gap-1"
                    data-testid={`button-edit-${block.id}`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                </div>
              )}

              {block.kpis && block.kpis.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Key Performance Indicators
                  </p>
                  <div className="grid gap-2">
                    {block.kpis.map((kpi, i) => (
                      <div 
                        key={i} 
                        className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{kpi.name}</p>
                          {kpi.notes && (
                            <p className="text-xs text-muted-foreground">{kpi.notes}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <span className="text-sm font-medium">
                            {kpi.valueRange} {kpi.unit}
                          </span>
                          <Badge 
                            variant="outline" 
                            className={cn("text-xs py-0", CONFIDENCE_COLORS[kpi.confidence])}
                          >
                            {kpi.confidence}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {block.assumptions_used && block.assumptions_used.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Assumptions Used
                  </p>
                  <ul className="space-y-1">
                    {block.assumptions_used.map((assumption, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-chart-4">•</span>
                        {assumption}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {block.dependencies && block.dependencies.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Dependencies
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {block.dependencies.map((dep, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {dep}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        )}
      </Card>

      <Dialog open={showRegenDialog} onOpenChange={setShowRegenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Regenerate Block</DialogTitle>
            <DialogDescription>
              Provide optional instructions for how the block should be adjusted.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="adjustment">Adjustment Prompt (optional)</Label>
              <Input
                id="adjustment"
                placeholder="e.g., Make it more concise, add more quantitative data..."
                value={adjustmentPrompt}
                onChange={(e) => setAdjustmentPrompt(e.target.value)}
                data-testid="input-adjustment-prompt"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRegenDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleRegenerate} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Regenerate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
