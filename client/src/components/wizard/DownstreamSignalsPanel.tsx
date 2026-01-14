import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { SignalCardDisplay } from "./SignalCardDisplay";
import { 
  Wrench, 
  Briefcase, 
  ClipboardCheck, 
  HardHat,
  AlertCircle
} from "lucide-react";
import type { DownstreamSignals, SignalCard } from "@shared/schema";

type SignalCategory = keyof DownstreamSignals;

const CATEGORY_CONFIG: Record<SignalCategory, { label: string; icon: React.ReactNode; description: string }> = {
  om: { 
    label: "O&M", 
    icon: <Wrench className="w-4 h-4" />,
    description: "Operations & Maintenance signals"
  },
  businessModel: { 
    label: "Business Model", 
    icon: <Briefcase className="w-4 h-4" />,
    description: "Business model and sustainability signals"
  },
  mrv: { 
    label: "MRV", 
    icon: <ClipboardCheck className="w-4 h-4" />,
    description: "Monitoring, Reporting, Verification signals"
  },
  implementors: { 
    label: "Implementors", 
    icon: <HardHat className="w-4 h-4" />,
    description: "Implementation partner signals"
  },
};

interface DownstreamSignalsPanelProps {
  signals: DownstreamSignals | undefined;
  onToggleSignalIncluded: (category: SignalCategory, cardId: string) => void;
  onUpdateSignalNotes: (category: SignalCategory, cardId: string, notes: string) => void;
}

export function DownstreamSignalsPanel({
  signals,
  onToggleSignalIncluded,
  onUpdateSignalNotes,
}: DownstreamSignalsPanelProps) {
  if (!signals) {
    return (
      <div className="p-6 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto" />
        <p className="text-muted-foreground">
          No downstream signals available. Regenerate the narrative to add signals.
        </p>
      </div>
    );
  }

  const getIncludedCount = (category: SignalCategory): number => {
    return signals[category].filter(s => s.included).length;
  };

  const getTotalCount = (category: SignalCategory): number => {
    return signals[category].length;
  };

  return (
    <Tabs defaultValue="om" className="w-full">
      <TabsList className="grid w-full grid-cols-4" data-testid="tabs-downstream-signals">
        {(Object.keys(CATEGORY_CONFIG) as SignalCategory[]).map((category) => {
          const config = CATEGORY_CONFIG[category];
          const includedCount = getIncludedCount(category);
          const totalCount = getTotalCount(category);
          
          return (
            <TabsTrigger 
              key={category} 
              value={category}
              className="gap-1 flex-wrap"
              data-testid={`tab-${category}`}
            >
              {config.icon}
              <span className="hidden sm:inline">{config.label}</span>
              <Badge variant="secondary" className="ml-1 text-xs">
                {includedCount}/{totalCount}
              </Badge>
            </TabsTrigger>
          );
        })}
      </TabsList>

      {(Object.keys(CATEGORY_CONFIG) as SignalCategory[]).map((category) => {
        const config = CATEGORY_CONFIG[category];
        const categorySignals = signals[category];
        
        return (
          <TabsContent key={category} value={category} className="mt-4">
            <p className="text-sm text-muted-foreground mb-4">
              {config.description}
            </p>
            {categorySignals.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground border rounded-lg">
                No signals in this category.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {categorySignals.map((signal) => (
                  <SignalCardDisplay
                    key={signal.id}
                    signal={signal}
                    onToggleIncluded={() => onToggleSignalIncluded(category, signal.id)}
                    onUpdateNotes={(notes) => onUpdateSignalNotes(category, signal.id, notes)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
