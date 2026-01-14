import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  ArrowRight, 
  AlertCircle, 
  Cloud, 
  Users, 
  DollarSign, 
  Building2, 
  Sparkles,
  Loader2,
  FileText,
  RefreshCw
} from "lucide-react";
import { useWizardStore } from "@/lib/wizardStore";
import { BlockCard } from "./BlockCard";
import { CoBenefitsPanel } from "./CoBenefitsPanel";
import { DownstreamSignalsPanel } from "./DownstreamSignalsPanel";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { LensType, NarrativeResponse, Block, DownstreamSignals } from "@shared/schema";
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

const LENS_DESCRIPTIONS: Record<LensType, { title: string; blurb: string }> = {
  neutral: {
    title: "Neutral Lens",
    blurb: "Presents the impact narrative in a balanced, objective manner without emphasizing any particular perspective. All impact categories receive equal treatment, and the tone remains factual and evidence-focused. Use this as the baseline for comparison with other lenses."
  },
  climate: {
    title: "Climate Lens",
    blurb: "Emphasizes climate adaptation, mitigation, and environmental resilience throughout the narrative. Highlights how interventions reduce climate risks, enhance ecosystem services, and contribute to long-term environmental sustainability. De-emphasizes cost metrics and institutional processes in favor of environmental outcomes."
  },
  social: {
    title: "Social Lens",
    blurb: "Focuses on social equity, community benefits, and vulnerable population impacts. Foregrounds how interventions improve quality of life, address historical inequities, and engage communities in decision-making. Economic efficiency and technical details take a secondary role to human-centered outcomes."
  },
  financial: {
    title: "Financial Lens",
    blurb: "Highlights cost-benefit analysis, return on investment, and economic value creation. Emphasizes bankability, financial sustainability, and quantified economic impacts. Environmental and social narratives are framed through their contribution to economic value rather than as standalone benefits."
  },
  institutional: {
    title: "Institutional Lens",
    blurb: "Emphasizes governance structures, implementation feasibility, and policy alignment. Focuses on stakeholder coordination, regulatory compliance, and institutional capacity building. Technical performance metrics are contextualized within delivery mechanisms and organizational readiness."
  }
};

const LENS_CONFIG: { id: LensType; label: string; icon: React.ReactNode; color: string }[] = [
  { 
    id: "neutral", 
    label: "Neutral", 
    icon: <FileText className="w-4 h-4" />, 
    color: "text-foreground"
  },
  { 
    id: "climate", 
    label: "Climate", 
    icon: <Cloud className="w-4 h-4" />, 
    color: "text-chart-2"
  },
  { 
    id: "social", 
    label: "Social", 
    icon: <Users className="w-4 h-4" />, 
    color: "text-chart-1"
  },
  { 
    id: "financial", 
    label: "Financial", 
    icon: <DollarSign className="w-4 h-4" />, 
    color: "text-chart-3"
  },
  { 
    id: "institutional", 
    label: "Institutional", 
    icon: <Building2 className="w-4 h-4" />, 
    color: "text-chart-4"
  },
];

export function LensesStage() {
  const { toast } = useToast();
  const { 
    baseNarrative, 
    lensNarratives, 
    activeLens, 
    setActiveLens,
    setLensNarrative,
    setStep,
    updateBlock,
    reorderBlocks,
    toggleBlockIncluded,
    updateCoBenefit,
    toggleCoBenefitIncluded,
    updateSignal,
    toggleSignalIncluded,
    isGenerating,
    setIsGenerating,
  } = useWizardStore();
  
  const [showRegenDialog, setShowRegenDialog] = useState(false);
  const [adjustmentPrompt, setAdjustmentPrompt] = useState("");
  const [regeneratingBlockId, setRegeneratingBlockId] = useState<string | null>(null);

  if (!baseNarrative || !baseNarrative.blocks) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">No narrative generated yet.</p>
          <Button onClick={() => setStep(1)} data-testid="button-go-generate">
            Go to Generate
          </Button>
        </div>
      </div>
    );
  }

  const currentNarrative = lensNarratives[activeLens];
  const currentLensConfig = LENS_CONFIG.find(l => l.id === activeLens);
  const currentLensDescription = LENS_DESCRIPTIONS[activeLens];

  const handleGenerateLens = async () => {
    setIsGenerating(true);
    try {
      const response = await apiRequest("POST", "/api/generate/lens", {
        baseLens: activeLens,
        baseNarrative: baseNarrative,
        adjustmentPrompt: adjustmentPrompt || undefined,
      });

      const data = await response.json() as NarrativeResponse;
      setLensNarrative(activeLens, data);
      setShowRegenDialog(false);
      setAdjustmentPrompt("");
      toast({
        title: "Lens Generated",
        description: `${currentLensConfig?.label || activeLens} lens version created successfully.`,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to generate lens";
      toast({
        variant: "destructive",
        title: "Lens Generation Failed",
        description: message,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateBlock = async (blockId: string, adjustmentPrompt: string) => {
    if (!currentNarrative) return;
    
    setRegeneratingBlockId(blockId);
    try {
      const block = currentNarrative.blocks.find(b => b.id === blockId);
      if (!block) return;

      const response = await apiRequest("POST", "/api/generate/block", {
        block,
        adjustmentPrompt,
        context: {
          meta: currentNarrative.meta,
          otherBlocks: currentNarrative.blocks.filter(b => b.id !== blockId),
        },
      });

      const updatedBlock = await response.json() as Block;
      updateBlock(blockId, updatedBlock);
      toast({
        title: "Block Regenerated",
        description: "The block has been updated successfully.",
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to regenerate block";
      toast({
        variant: "destructive",
        title: "Regeneration Failed",
        description: message,
      });
    } finally {
      setRegeneratingBlockId(null);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Analytical Lenses</h1>
          <p className="text-muted-foreground mt-1">
            View and generate different analytical perspectives on your impact narrative.
          </p>
        </div>

        <div className="p-3 rounded-lg bg-chart-4/10 border border-chart-4/20 text-sm">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-chart-4 shrink-0 mt-0.5" />
            <p className="text-muted-foreground">
              <strong className="text-foreground">Note:</strong> Switching lenses does not auto-regenerate content. 
              Each lens version is cached once generated. Click "Generate Lens Version" to create a new perspective, 
              or "Regenerate" to update an existing one with custom instructions.
            </p>
          </div>
        </div>

        <Tabs value={activeLens} onValueChange={(v) => setActiveLens(v as LensType)}>
          <TabsList className="grid w-full grid-cols-5">
            {LENS_CONFIG.map((lens) => (
              <TabsTrigger 
                key={lens.id} 
                value={lens.id}
                className="gap-1.5"
                data-testid={`tab-lens-${lens.id}`}
              >
                <span className={lens.color}>{lens.icon}</span>
                <span className="hidden sm:inline">{lens.label}</span>
                {lensNarratives[lens.id] && (
                  <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs">
                    Generated
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {LENS_CONFIG.map((lens) => {
            const lensDesc = LENS_DESCRIPTIONS[lens.id];
            const isGenerated = !!lensNarratives[lens.id];
            
            return (
              <TabsContent key={lens.id} value={lens.id} className="mt-6 space-y-6">
                <Card className="bg-muted/30">
                  <CardContent className="pt-4">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg bg-background ${lens.color}`}>
                            {lens.icon}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{lensDesc.title}</h3>
                              <Badge 
                                variant={isGenerated ? "secondary" : "outline"} 
                                className="text-xs py-0"
                              >
                                {isGenerated ? "Generated" : "Not generated"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        {lensNarratives[lens.id] ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowRegenDialog(true)}
                            disabled={isGenerating}
                            className="gap-1.5 shrink-0"
                            data-testid={`button-regen-lens-${lens.id}`}
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Regenerate
                          </Button>
                        ) : lens.id !== "neutral" ? (
                          <Button
                            size="sm"
                            onClick={handleGenerateLens}
                            disabled={isGenerating}
                            className="gap-1.5 shrink-0"
                            data-testid={`button-generate-lens-${lens.id}`}
                          >
                            {isGenerating ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                Generating...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5" />
                                Generate Lens Version
                              </>
                            )}
                          </Button>
                        ) : null}
                      </div>
                      
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {lensDesc.blurb}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {lensNarratives[lens.id] && lensNarratives[lens.id]!.blocks && lensNarratives[lens.id]!.meta ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary">
                        {lensNarratives[lens.id]!.blocks.filter(b => b.included).length}/{lensNarratives[lens.id]!.blocks.length} blocks
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Generated: {new Date(lensNarratives[lens.id]!.meta.createdAt).toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="space-y-4">
                      {lensNarratives[lens.id]!.blocks.map((block, index) => (
                        <BlockCard
                          key={block.id}
                          block={block}
                          index={index}
                          totalBlocks={lensNarratives[lens.id]!.blocks.length}
                          onUpdate={(updates) => updateBlock(block.id, updates)}
                          onReorder={reorderBlocks}
                          onToggleIncluded={() => toggleBlockIncluded(block.id)}
                          onRegenerate={(prompt) => handleRegenerateBlock(block.id, prompt)}
                          isRegenerating={regeneratingBlockId === block.id}
                        />
                      ))}
                    </div>

                    <Separator className="my-6" />

                    <CoBenefitsPanel
                      coBenefits={lensNarratives[lens.id]!.coBenefits || []}
                      onToggleCoBenefitIncluded={(cardId) => toggleCoBenefitIncluded(cardId)}
                      onUpdateCoBenefitNotes={(cardId, notes) => updateCoBenefit(cardId, { userNotes: notes })}
                    />

                    <Separator className="my-6" />

                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Downstream Signals</h3>
                      <p className="text-sm text-muted-foreground">
                        Signals that act as handoffs for future modules.
                      </p>
                      <DownstreamSignalsPanel
                        signals={lensNarratives[lens.id]!.downstreamSignals}
                        onToggleSignalIncluded={(category, cardId) => toggleSignalIncluded(category, cardId)}
                        onUpdateSignalNotes={(category, cardId, notes) => updateSignal(category, cardId, { userNotes: notes })}
                      />
                    </div>
                  </div>
                ) : lens.id !== "neutral" ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className={`p-4 rounded-full bg-muted mb-4 ${lens.color}`}>
                      {lens.icon}
                    </div>
                    <p className="text-muted-foreground">
                      No {lens.label.toLowerCase()} lens version generated yet.
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Click "Generate Lens Version" to create this perspective.
                    </p>
                  </div>
                ) : null}
              </TabsContent>
            );
          })}
        </Tabs>

        <div className="flex justify-between pt-4">
          <Button 
            variant="outline" 
            onClick={() => setStep(2)} 
            className="gap-2"
            data-testid="button-back-curate"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Curate
          </Button>

          <Button 
            onClick={() => setStep(4)} 
            className="gap-2"
            data-testid="button-next-export"
          >
            Continue to Export
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Dialog open={showRegenDialog} onOpenChange={setShowRegenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Regenerate {currentLensConfig?.label} Lens</DialogTitle>
            <DialogDescription>
              Provide optional instructions for how the lens should be adjusted.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="lens-adjustment">Adjustment Prompt (optional)</Label>
              <Input
                id="lens-adjustment"
                placeholder="e.g., Focus more on long-term benefits, emphasize community engagement..."
                value={adjustmentPrompt}
                onChange={(e) => setAdjustmentPrompt(e.target.value)}
                data-testid="input-lens-adjustment"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRegenDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleGenerateLens} 
              disabled={isGenerating}
              className="gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Regenerate
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
