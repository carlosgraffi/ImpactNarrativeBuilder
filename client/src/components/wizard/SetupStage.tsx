import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Droplets, Sun, Mountain, Users, Wallet, Leaf } from "lucide-react";
import { useWizardStore } from "@/lib/wizardStore";
import { MOCK_INPUT } from "@/data/mockInput";
import type { PrioritizationWeights } from "@shared/schema";

const WEIGHT_CONFIG: {
  key: keyof PrioritizationWeights;
  label: string;
  icon: React.ReactNode;
  color: string;
}[] = [
  { key: "floodRiskReduction", label: "Flood Risk Reduction", icon: <Droplets className="w-4 h-4" />, color: "text-chart-2" },
  { key: "heatReduction", label: "Heat Reduction", icon: <Sun className="w-4 h-4" />, color: "text-orange-400" },
  { key: "landslideRiskReduction", label: "Landslide Risk Reduction", icon: <Mountain className="w-4 h-4" />, color: "text-amber-600" },
  { key: "socialEquity", label: "Social Equity", icon: <Users className="w-4 h-4" />, color: "text-chart-3" },
  { key: "costCertainty", label: "Cost Certainty", icon: <Wallet className="w-4 h-4" />, color: "text-chart-4" },
  { key: "biodiversityWaterQuality", label: "Biodiversity & Water Quality", icon: <Leaf className="w-4 h-4" />, color: "text-chart-1" },
];

export function SetupStage() {
  const { weights, setWeights, enabledProjects, toggleProject, setStep } = useWizardStore();
  const projects = MOCK_INPUT.portfolio.implementationProjects;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Setup Configuration</h1>
          <p className="text-muted-foreground mt-1">
            Configure prioritization weights and select implementation projects for the impact assessment.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Prioritization Weights</CardTitle>
            <CardDescription>
              Adjust the relative importance of each factor in the impact analysis.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {WEIGHT_CONFIG.map(({ key, label, icon, color }) => (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={color}>{icon}</span>
                    <span className="text-sm font-medium">{label}</span>
                  </div>
                  <Badge variant="secondary" className="min-w-[2.5rem] justify-center">
                    {weights[key]}
                  </Badge>
                </div>
                <Slider
                  value={[weights[key]]}
                  onValueChange={([value]) => setWeights({ [key]: value })}
                  min={1}
                  max={5}
                  step={1}
                  className="w-full"
                  data-testid={`slider-${key}`}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Low</span>
                  <span>High</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Implementation Projects</CardTitle>
            <CardDescription>
              Select which projects to include in the impact narrative.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {projects.map((project) => {
              const isEnabled = enabledProjects.includes(project.projectId);
              
              return (
                <div 
                  key={project.projectId} 
                  className="flex items-start gap-4 p-4 rounded-lg bg-muted/50 hover-elevate"
                >
                  <Checkbox
                    id={project.projectId}
                    checked={isEnabled}
                    onCheckedChange={() => toggleProject(project.projectId)}
                    data-testid={`checkbox-${project.projectId}`}
                  />
                  <div className="flex-1 min-w-0">
                    <label 
                      htmlFor={project.projectId} 
                      className="text-sm font-medium cursor-pointer block"
                    >
                      {project.name}
                    </label>
                    <p className="text-xs text-muted-foreground mt-1">
                      {project.objective}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="text-xs text-muted-foreground">
                        {formatCurrency(project.capexUSD.range[0])} – {formatCurrency(project.capexUSD.range[1])}
                      </span>
                      <span className="text-muted-foreground">•</span>
                      <div className="flex gap-1">
                        {project.targetHazards.map((hazard, i) => (
                          <Badge key={i} variant="outline" className="text-xs py-0">
                            {hazard.split("(")[0].trim()}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Interventions: {project.interventions.map(i => 
                        `${i.quantity} ${i.unit} ${i.type}`
                      ).join(", ")}
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button 
            onClick={() => setStep(1)} 
            className="gap-2"
            disabled={enabledProjects.length === 0}
            data-testid="button-next-generate"
          >
            Continue to Generate
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
