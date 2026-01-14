import { 
  WizardStepper, 
  ContextSidebar, 
  SetupStage, 
  GenerateStage, 
  CurateStage, 
  LensesStage, 
  ExportStage 
} from "@/components/wizard";
import { useWizardStore } from "@/lib/wizardStore";
import { Leaf, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const STEPS = [
  SetupStage,
  GenerateStage,
  CurateStage,
  LensesStage,
  ExportStage,
];

export default function WizardPage() {
  const { currentStep, resetState } = useWizardStore();
  const CurrentStage = STEPS[currentStep] || SetupStage;

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Leaf className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">NbS Impact Builder</h1>
            <p className="text-xs text-muted-foreground">
              Nature-Based Solutions Impact & Co-Benefits Narrative
            </p>
          </div>
        </div>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2" data-testid="button-reset">
              <RotateCcw className="w-4 h-4" />
              Reset
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset Wizard?</AlertDialogTitle>
              <AlertDialogDescription>
                This will clear all your progress, including generated narratives and edits. 
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={resetState}>
                Reset Everything
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </header>

      <WizardStepper />

      <div className="flex flex-1 overflow-hidden">
        <ContextSidebar />
        <main className="flex-1 flex flex-col overflow-hidden">
          <CurrentStage />
        </main>
      </div>
    </div>
  );
}
