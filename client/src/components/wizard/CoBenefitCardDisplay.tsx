import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { 
  ChevronDown, 
  ChevronUp, 
  Heart, 
  Leaf, 
  Droplets, 
  Car, 
  Users, 
  DollarSign, 
  Building2, 
  Landmark,
  HelpCircle
} from "lucide-react";
import type { CoBenefitCard, CoBenefitCategory } from "@shared/schema";

const CATEGORY_CONFIG: Record<CoBenefitCategory, { icon: React.ReactNode; color: string }> = {
  Health: { icon: <Heart className="w-3 h-3" />, color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
  Biodiversity: { icon: <Leaf className="w-3 h-3" />, color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
  "Water quality": { icon: <Droplets className="w-3 h-3" />, color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" },
  Mobility: { icon: <Car className="w-3 h-3" />, color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200" },
  Equity: { icon: <Users className="w-3 h-3" />, color: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200" },
  "Economic value": { icon: <DollarSign className="w-3 h-3" />, color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200" },
  "Public realm": { icon: <Building2 className="w-3 h-3" />, color: "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200" },
  "Institutional capacity": { icon: <Landmark className="w-3 h-3" />, color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200" },
  Other: { icon: <HelpCircle className="w-3 h-3" />, color: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200" },
};

const CONFIDENCE_COLORS: Record<string, string> = {
  High: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  Medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  Low: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};

const EVIDENCE_TIER_COLORS: Record<string, string> = {
  Evidence: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  Modelled: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  Assumption: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  "Needs validation": "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};

interface CoBenefitCardDisplayProps {
  card: CoBenefitCard;
  onToggleIncluded: () => void;
  onUpdateNotes: (notes: string) => void;
}

export function CoBenefitCardDisplay({
  card,
  onToggleIncluded,
  onUpdateNotes,
}: CoBenefitCardDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const categoryConfig = CATEGORY_CONFIG[card.category];

  return (
    <Card 
      className={`transition-opacity ${!card.included ? "opacity-60" : ""}`}
      data-testid={`card-cobenefit-${card.id}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge 
                className={`${categoryConfig.color} gap-1`}
                data-testid={`badge-category-${card.id}`}
              >
                {categoryConfig.icon}
                {card.category}
              </Badge>
              <Badge 
                variant="outline" 
                className={CONFIDENCE_COLORS[card.confidence]}
                data-testid={`badge-confidence-${card.id}`}
              >
                {card.confidence}
              </Badge>
              <Badge 
                variant="outline" 
                className={EVIDENCE_TIER_COLORS[card.evidenceTier]}
                data-testid={`badge-evidence-${card.id}`}
              >
                {card.evidenceTier}
              </Badge>
            </div>
            <h4 className="font-medium mt-2" data-testid={`text-title-${card.id}`}>
              {card.title}
            </h4>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Switch
              checked={card.included}
              onCheckedChange={onToggleIncluded}
              data-testid={`switch-include-${card.id}`}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground" data-testid={`text-description-${card.id}`}>
          {card.description}
        </p>

        <div className="flex flex-wrap gap-2">
          {card.whoBenefits.length > 0 && (
            <div className="flex flex-wrap gap-1 items-center">
              <span className="text-xs text-muted-foreground">Who:</span>
              {card.whoBenefits.map((who, i) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {who}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {card.where.length > 0 && (
            <div className="flex flex-wrap gap-1 items-center">
              <span className="text-xs text-muted-foreground">Where:</span>
              {card.where.map((location, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {location}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {card.kpiOrProxy && (
          <div className="p-2 bg-muted/50 rounded text-sm">
            <span className="font-medium">{card.kpiOrProxy.name}:</span>{" "}
            <span>{card.kpiOrProxy.valueRange} {card.kpiOrProxy.unit}</span>
          </div>
        )}

        <div className="pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="gap-1 w-full justify-start"
            data-testid={`button-expand-notes-${card.id}`}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            Notes
          </Button>
          {isExpanded && (
            <Textarea
              value={card.userNotes}
              onChange={(e) => onUpdateNotes(e.target.value)}
              placeholder="Add your notes here..."
              className="mt-2 text-sm"
              rows={3}
              data-testid={`textarea-notes-${card.id}`}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
