import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import type { SignalCard } from "@shared/schema";

const CONFIDENCE_COLORS: Record<string, string> = {
  High: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  Medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  Low: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};

const TIME_HORIZON_COLORS: Record<string, string> = {
  "0-2y": "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  "3-7y": "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
  "8-12y": "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  ongoing: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
};

interface SignalCardDisplayProps {
  signal: SignalCard;
  onToggleIncluded: () => void;
  onUpdateNotes: (notes: string) => void;
}

export function SignalCardDisplay({
  signal,
  onToggleIncluded,
  onUpdateNotes,
}: SignalCardDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card 
      className={`transition-opacity ${!signal.included ? "opacity-60" : ""}`}
      data-testid={`card-signal-${signal.id}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge 
                variant="outline" 
                className={TIME_HORIZON_COLORS[signal.timeHorizon]}
                data-testid={`badge-timehorizon-${signal.id}`}
              >
                {signal.timeHorizon}
              </Badge>
              <Badge 
                variant="outline" 
                className={CONFIDENCE_COLORS[signal.confidence]}
                data-testid={`badge-confidence-${signal.id}`}
              >
                {signal.confidence}
              </Badge>
            </div>
            <h4 className="font-medium mt-2" data-testid={`text-title-${signal.id}`}>
              {signal.title}
            </h4>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Switch
              checked={signal.included}
              onCheckedChange={onToggleIncluded}
              data-testid={`switch-include-${signal.id}`}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground" data-testid={`text-description-${signal.id}`}>
          {signal.description}
        </p>

        <p className="text-sm italic" data-testid={`text-whyitmatters-${signal.id}`}>
          {signal.whyItMatters}
        </p>

        <div className="flex flex-wrap gap-2">
          {signal.triggeredBy.length > 0 && (
            <div className="flex flex-wrap gap-1 items-center">
              <span className="text-xs text-muted-foreground">Triggered by:</span>
              {signal.triggeredBy.map((trigger, i) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {trigger}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {signal.ownerCandidates.length > 0 && (
            <div className="flex flex-wrap gap-1 items-center">
              <span className="text-xs text-muted-foreground">Owners:</span>
              {signal.ownerCandidates.map((owner, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {owner}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="p-2 bg-amber-50 dark:bg-amber-950 rounded text-sm flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-medium text-amber-800 dark:text-amber-200">Risk if missing:</span>{" "}
            <span className="text-amber-700 dark:text-amber-300">{signal.riskIfMissing}</span>
          </div>
        </div>

        <div className="pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="gap-1 w-full justify-start"
            data-testid={`button-expand-notes-${signal.id}`}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            Notes
          </Button>
          {isExpanded && (
            <Textarea
              value={signal.userNotes}
              onChange={(e) => onUpdateNotes(e.target.value)}
              placeholder="Add your notes here..."
              className="mt-2 text-sm"
              rows={3}
              data-testid={`textarea-notes-${signal.id}`}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
