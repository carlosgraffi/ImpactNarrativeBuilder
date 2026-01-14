import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Sparkles, RefreshCw, FileText } from "lucide-react";
import { useWizardStore } from "@/lib/wizardStore";
import { MOCK_INPUT } from "@/data/mockInput";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { NarrativeResponse } from "@shared/schema";

export function GenerateStage() {
  const { toast } = useToast();
  const { 
    currentWeights,
    inheritedWeights,
    getWeightAdjustments,
    enabledProjects, 
    setStep, 
    baseNarrative, 
    setBaseNarrative,
    isGenerating,
    setIsGenerating,
    error,
    setError
  } = useWizardStore();
  
  const [rawResponse, setRawResponse] = useState<string | null>(null);
  const projects = MOCK_INPUT.portfolio.implementationProjects.filter(
    p => enabledProjects.includes(p.projectId)
  );
  const adjustments = getWeightAdjustments();
  
  const safeCurrentWeights = currentWeights || MOCK_INPUT.portfolio.prioritizationWeightsDefault;
  const safeInheritedWeights = inheritedWeights || MOCK_INPUT.portfolio.prioritizationWeightsDefault;

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    setRawResponse(null);

    try {
      const response = await apiRequest("POST", "/api/generate/base", {
        cityContext: MOCK_INPUT.cityContext,
        funderSelection: MOCK_INPUT.funderSelection,
        projectPlan: MOCK_INPUT.projectPlan,
        portfolio: {
          inheritedWeights: safeInheritedWeights,
          currentWeights: safeCurrentWeights,
          implementationProjects: projects,
        },
      });

      const data = await response.json() as NarrativeResponse;
      setBaseNarrative(data);
      setStep(2);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to generate narrative";
      setError(message);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: message,
      });
      if (err instanceof Error && err.message.includes("Invalid JSON")) {
        setRawResponse(err.message);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Generate Impact Narrative</h1>
          <p className="text-muted-foreground mt-1">
            Generate a structured impact and co-benefits narrative using AI analysis.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Generation Summary</CardTitle>
            <CardDescription>
              Review the configuration before generating.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm font-medium">City</p>
                <p className="text-sm text-muted-foreground">
                  {MOCK_INPUT.cityContext.name}, {MOCK_INPUT.cityContext.country}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Funder</p>
                <p className="text-sm text-muted-foreground">
                  {MOCK_INPUT.funderSelection.funderName}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Selected Projects ({projects.length})</p>
              <div className="flex flex-wrap gap-2">
                {projects.map((project) => (
                  <Badge key={project.projectId} variant="secondary">
                    {project.name}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Prioritization Weights</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Flood Risk:</span>
                  <span className="font-medium">
                    {safeCurrentWeights.floodRiskReduction}/5
                    {adjustments?.floodRiskReduction?.adjusted && (
                      <span className="text-orange-500 text-xs ml-1">*</span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Heat:</span>
                  <span className="font-medium">
                    {safeCurrentWeights.heatReduction}/5
                    {adjustments?.heatReduction?.adjusted && (
                      <span className="text-orange-500 text-xs ml-1">*</span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Landslide:</span>
                  <span className="font-medium">
                    {safeCurrentWeights.landslideRiskReduction}/5
                    {adjustments?.landslideRiskReduction?.adjusted && (
                      <span className="text-orange-500 text-xs ml-1">*</span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Equity:</span>
                  <span className="font-medium">
                    {safeCurrentWeights.socialEquity}/5
                    {adjustments?.socialEquity?.adjusted && (
                      <span className="text-orange-500 text-xs ml-1">*</span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cost:</span>
                  <span className="font-medium">
                    {safeCurrentWeights.costCertainty}/5
                    {adjustments?.costCertainty?.adjusted && (
                      <span className="text-orange-500 text-xs ml-1">*</span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Biodiversity:</span>
                  <span className="font-medium">
                    {safeCurrentWeights.biodiversityWaterQuality}/5
                    {adjustments?.biodiversityWaterQuality?.adjusted && (
                      <span className="text-orange-500 text-xs ml-1">*</span>
                    )}
                  </span>
                </div>
              </div>
              {adjustments && Object.values(adjustments).some(a => a?.adjusted) && (
                <p className="text-xs text-orange-500 mt-1">
                  * Adjusted from plan defaults
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {error && (
          <Card className="border-destructive">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <div className="space-y-2 flex-1">
                  <p className="text-sm font-medium text-destructive">Generation Error</p>
                  <p className="text-sm text-muted-foreground">{error}</p>
                  {rawResponse && (
                    <div className="mt-3">
                      <p className="text-xs text-muted-foreground mb-2">Raw Response:</p>
                      <pre className="text-xs bg-muted p-3 rounded-lg overflow-auto max-h-40 font-mono">
                        {rawResponse}
                      </pre>
                    </div>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleGenerate}
                    className="gap-2"
                    data-testid="button-retry"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Try Again
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {baseNarrative?.meta?.createdAt && baseNarrative?.blocks && !error && (
          <Card className="border-primary/50 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div className="space-y-2 flex-1">
                  <p className="text-sm font-medium">Previous Generation Available</p>
                  <p className="text-sm text-muted-foreground">
                    Generated on {new Date(baseNarrative.meta.createdAt).toLocaleString()} • {baseNarrative.blocks.length} blocks
                  </p>
                  <div className="flex gap-2 mt-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setStep(2)}
                      data-testid="button-continue-curation"
                    >
                      Continue to Curation
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleGenerate}
                      className="gap-2"
                      data-testid="button-regenerate"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Regenerate
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-between">
          <Button 
            variant="outline" 
            onClick={() => setStep(0)} 
            className="gap-2"
            data-testid="button-back-setup"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Setup
          </Button>

          <Button 
            onClick={handleGenerate} 
            disabled={isGenerating || projects.length === 0}
            className="gap-2"
            data-testid="button-generate"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Narrative
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
