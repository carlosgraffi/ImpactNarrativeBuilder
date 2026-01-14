import { Check, Settings, Sparkles, Edit3, Eye, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWizardStore } from "@/lib/wizardStore";

const STEPS = [
  { id: 0, name: "Setup", icon: Settings },
  { id: 1, name: "Generate", icon: Sparkles },
  { id: 2, name: "Curate", icon: Edit3 },
  { id: 3, name: "Lenses", icon: Eye },
  { id: 4, name: "Export", icon: Download },
];

export function WizardStepper() {
  const { currentStep, setStep, baseNarrative } = useWizardStore();

  const canNavigateToStep = (stepId: number) => {
    if (stepId === 0) return true;
    if (stepId === 1) return true;
    if (stepId >= 2 && !baseNarrative) return false;
    return true;
  };

  return (
    <div className="flex items-center justify-center gap-2 py-4 px-6 bg-card border-b border-border">
      {STEPS.map((step, index) => {
        const Icon = step.icon;
        const isActive = currentStep === step.id;
        const isCompleted = currentStep > step.id;
        const canNavigate = canNavigateToStep(step.id);

        return (
          <div key={step.id} className="flex items-center">
            <button
              onClick={() => canNavigate && setStep(step.id)}
              disabled={!canNavigate}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200",
                "hover-elevate active-elevate-2",
                isActive && "bg-primary text-primary-foreground",
                isCompleted && "bg-primary/20 text-primary",
                !isActive && !isCompleted && canNavigate && "bg-muted text-muted-foreground",
                !canNavigate && "opacity-50 cursor-not-allowed"
              )}
              data-testid={`step-${step.name.toLowerCase()}`}
            >
              <div className={cn(
                "flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium",
                isActive && "bg-primary-foreground/20",
                isCompleted && "bg-primary text-primary-foreground",
                !isActive && !isCompleted && "bg-muted-foreground/20"
              )}>
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Icon className="w-3.5 h-3.5" />
                )}
              </div>
              <span className="text-sm font-medium hidden sm:inline">{step.name}</span>
            </button>
            
            {index < STEPS.length - 1 && (
              <div className={cn(
                "w-8 h-0.5 mx-1",
                currentStep > step.id ? "bg-primary" : "bg-border"
              )} />
            )}
          </div>
        );
      })}
    </div>
  );
}
