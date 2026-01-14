import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { useWizardStore } from "@/lib/wizardStore";
import { BlockCard } from "./BlockCard";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Block } from "@shared/schema";

export function CurateStage() {
  const { toast } = useToast();
  const { 
    baseNarrative, 
    setStep, 
    updateBlock, 
    reorderBlocks, 
    toggleBlockIncluded,
    setBaseNarrative
  } = useWizardStore();
  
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

  const blocks = baseNarrative.blocks;
  const includedCount = blocks.filter(b => b.included).length;

  const handleRegenerateBlock = async (blockId: string, adjustmentPrompt: string) => {
    setRegeneratingBlockId(blockId);
    try {
      const block = blocks.find(b => b.id === blockId);
      if (!block) return;

      const response = await apiRequest("POST", "/api/generate/block", {
        block,
        adjustmentPrompt,
        context: {
          meta: baseNarrative.meta,
          otherBlocks: blocks.filter(b => b.id !== blockId),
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
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Curate Narrative</h1>
            <p className="text-muted-foreground mt-1">
              Edit, reorder, and toggle blocks to refine your impact narrative.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary">
              {includedCount}/{blocks.length} blocks included
            </Badge>
            <Badge variant="outline">
              v{baseNarrative.meta.version}
            </Badge>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-muted/50 text-sm text-muted-foreground">
          <p>
            <strong>Tip:</strong> Click on a block to expand/collapse it. Use the arrow buttons to reorder, 
            the eye icon to include/exclude, and the refresh icon to regenerate with custom instructions.
          </p>
        </div>

        <div className="space-y-4">
          {blocks.map((block, index) => (
            <BlockCard
              key={block.id}
              block={block}
              index={index}
              totalBlocks={blocks.length}
              onUpdate={(updates) => updateBlock(block.id, updates)}
              onReorder={reorderBlocks}
              onToggleIncluded={() => toggleBlockIncluded(block.id)}
              onRegenerate={(prompt) => handleRegenerateBlock(block.id, prompt)}
              isRegenerating={regeneratingBlockId === block.id}
            />
          ))}
        </div>

        <div className="flex justify-between pt-4">
          <Button 
            variant="outline" 
            onClick={() => setStep(1)} 
            className="gap-2"
            data-testid="button-back-generate"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Generate
          </Button>

          <Button 
            onClick={() => setStep(3)} 
            className="gap-2"
            data-testid="button-next-lenses"
          >
            Continue to Lenses
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
