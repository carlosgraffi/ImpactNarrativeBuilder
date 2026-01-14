import { Badge } from "@/components/ui/badge";
import { CoBenefitCardDisplay } from "./CoBenefitCardDisplay";
import { AlertCircle, Leaf } from "lucide-react";
import type { CoBenefitCard } from "@shared/schema";

interface CoBenefitsPanelProps {
  coBenefits: CoBenefitCard[];
  onToggleCoBenefitIncluded: (cardId: string) => void;
  onUpdateCoBenefitNotes: (cardId: string, notes: string) => void;
}

export function CoBenefitsPanel({
  coBenefits,
  onToggleCoBenefitIncluded,
  onUpdateCoBenefitNotes,
}: CoBenefitsPanelProps) {
  if (!coBenefits || coBenefits.length === 0) {
    return (
      <div className="p-6 text-center space-y-4 border rounded-lg">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto" />
        <p className="text-muted-foreground">
          No co-benefits cards available. Regenerate the narrative to add structured co-benefits.
        </p>
      </div>
    );
  }

  const includedCount = coBenefits.filter(c => c.included).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Leaf className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-medium">Co-Benefits Cards</h3>
        </div>
        <Badge variant="secondary">
          {includedCount}/{coBenefits.length} included
        </Badge>
      </div>
      
      <p className="text-sm text-muted-foreground">
        Structured co-benefits that can be scanned and compared. Toggle to include/exclude from export.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {coBenefits.map((card) => (
          <CoBenefitCardDisplay
            key={card.id}
            card={card}
            onToggleIncluded={() => onToggleCoBenefitIncluded(card.id)}
            onUpdateNotes={(notes) => onUpdateCoBenefitNotes(card.id, notes)}
          />
        ))}
      </div>
    </div>
  );
}
