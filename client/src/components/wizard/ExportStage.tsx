import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  Download, 
  Copy, 
  Check, 
  FileText, 
  FileJson, 
  ClipboardCopy,
  Cloud,
  Users,
  DollarSign,
  Building2
} from "lucide-react";
import { useWizardStore } from "@/lib/wizardStore";
import type { LensType, NarrativeResponse } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

const LENS_ICONS: Record<LensType, React.ReactNode> = {
  neutral: <FileText className="w-4 h-4" />,
  climate: <Cloud className="w-4 h-4" />,
  social: <Users className="w-4 h-4" />,
  financial: <DollarSign className="w-4 h-4" />,
  institutional: <Building2 className="w-4 h-4" />,
};

export function ExportStage() {
  const { lensNarratives, activeLens, setActiveLens, setStep } = useWizardStore();
  const { toast } = useToast();
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  const availableLenses = Object.entries(lensNarratives)
    .filter(([, narrative]) => narrative !== null && narrative.blocks && narrative.meta)
    .map(([lens]) => lens as LensType);

  const currentNarrative = lensNarratives[activeLens];

  const generateMarkdown = (narrative: NarrativeResponse): string => {
    const lines: string[] = [
      `# ${narrative.meta.city} - Impact & Co-Benefits Narrative`,
      ``,
      `**Funder:** ${narrative.meta.funder}`,
      `**PPF:** ${narrative.meta.ppf}`,
      `**Lens:** ${narrative.meta.lens}`,
      `**Generated:** ${new Date(narrative.meta.createdAt).toLocaleString()}`,
      `**Version:** ${narrative.meta.version}`,
      ``,
      `---`,
      ``,
    ];

    narrative.blocks
      .filter(block => block.included)
      .forEach(block => {
        lines.push(`## ${block.title}`);
        lines.push(``);
        lines.push(`*Evidence Tier: ${block.evidence_tier}*`);
        lines.push(``);
        lines.push(block.content_md);
        lines.push(``);

        if (block.kpis && block.kpis.length > 0) {
          lines.push(`### Key Performance Indicators`);
          lines.push(``);
          block.kpis.forEach(kpi => {
            lines.push(`- **${kpi.name}:** ${kpi.valueRange} ${kpi.unit} (Confidence: ${kpi.confidence})`);
            if (kpi.notes) {
              lines.push(`  - *${kpi.notes}*`);
            }
          });
          lines.push(``);
        }

        if (block.assumptions_used && block.assumptions_used.length > 0) {
          lines.push(`### Assumptions`);
          lines.push(``);
          block.assumptions_used.forEach(assumption => {
            lines.push(`- ${assumption}`);
          });
          lines.push(``);
        }

        if (block.dependencies && block.dependencies.length > 0) {
          lines.push(`### Dependencies`);
          lines.push(``);
          lines.push(block.dependencies.join(", "));
          lines.push(``);
        }

        lines.push(`---`);
        lines.push(``);
      });

    if (narrative.coBenefits && narrative.coBenefits.length > 0) {
      const includedCoBenefits = narrative.coBenefits.filter(cb => cb.included);
      if (includedCoBenefits.length > 0) {
        lines.push(`## Co-Benefits (Card Summary)`);
        lines.push(``);

        const groupedByCategory: Record<string, typeof includedCoBenefits> = {};
        includedCoBenefits.forEach(cb => {
          if (!groupedByCategory[cb.category]) {
            groupedByCategory[cb.category] = [];
          }
          groupedByCategory[cb.category].push(cb);
        });

        Object.entries(groupedByCategory).forEach(([category, cards]) => {
          lines.push(`### ${category}`);
          lines.push(``);
          cards.forEach(card => {
            lines.push(`- **${card.title}** (${card.confidence} confidence, ${card.evidenceTier})`);
            lines.push(`  - ${card.description}`);
            if (card.whoBenefits.length > 0) {
              lines.push(`  - Who benefits: ${card.whoBenefits.join(", ")}`);
            }
            if (card.where.length > 0) {
              lines.push(`  - Where: ${card.where.join(", ")}`);
            }
            if (card.kpiOrProxy) {
              lines.push(`  - KPI/Proxy: ${card.kpiOrProxy.name} (${card.kpiOrProxy.valueRange} ${card.kpiOrProxy.unit})`);
            }
            if (card.userNotes) {
              lines.push(`  - *Notes: ${card.userNotes}*`);
            }
          });
          lines.push(``);
        });

        lines.push(`---`);
        lines.push(``);
      }
    }

    if (narrative.downstreamSignals) {
      const signalCategories = [
        { key: "om", label: "Operations & Maintenance (O&M)" },
        { key: "businessModel", label: "Business Model / Sustainability" },
        { key: "mrv", label: "Monitoring, Reporting, Verification (MRV)" },
        { key: "implementors", label: "Implementors" },
      ] as const;

      const hasAnySignals = signalCategories.some(
        cat => narrative.downstreamSignals![cat.key].filter(s => s.included).length > 0
      );

      if (hasAnySignals) {
        lines.push(`## Downstream Signals`);
        lines.push(``);
        lines.push(`These signals represent handoffs to downstream modules and stakeholders.`);
        lines.push(``);

        signalCategories.forEach(({ key, label }) => {
          const signals = narrative.downstreamSignals![key].filter(s => s.included);
          if (signals.length > 0) {
            lines.push(`### ${label}`);
            lines.push(``);
            signals.forEach(signal => {
              lines.push(`- **${signal.title}** (${signal.timeHorizon}, ${signal.confidence} confidence)`);
              lines.push(`  - ${signal.description}`);
              lines.push(`  - *Why it matters: ${signal.whyItMatters}*`);
              if (signal.triggeredBy.length > 0) {
                lines.push(`  - Triggered by: ${signal.triggeredBy.join(", ")}`);
              }
              if (signal.ownerCandidates.length > 0) {
                lines.push(`  - Potential owners: ${signal.ownerCandidates.join(", ")}`);
              }
              lines.push(`  - Risk if missing: ${signal.riskIfMissing}`);
              if (signal.userNotes) {
                lines.push(`  - *Notes: ${signal.userNotes}*`);
              }
            });
            lines.push(``);
          }
        });

        lines.push(`---`);
        lines.push(``);
      }
    }

    return lines.join("\n");
  };

  const generateJSON = (narrative: NarrativeResponse): string => {
    const exportData = {
      ...narrative,
      blocks: narrative.blocks.filter(b => b.included),
      coBenefits: narrative.coBenefits?.filter(cb => cb.included) || [],
      downstreamSignals: narrative.downstreamSignals ? {
        om: narrative.downstreamSignals.om.filter(s => s.included),
        businessModel: narrative.downstreamSignals.businessModel.filter(s => s.included),
        mrv: narrative.downstreamSignals.mrv.filter(s => s.included),
        implementors: narrative.downstreamSignals.implementors.filter(s => s.included),
      } : undefined,
    };
    return JSON.stringify(exportData, null, 2);
  };

  const handleDownloadMarkdown = () => {
    if (!currentNarrative) return;
    
    const content = generateMarkdown(currentNarrative);
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `impact-narrative-${currentNarrative.meta.lens}-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Downloaded",
      description: "Markdown file has been downloaded.",
    });
  };

  const handleDownloadJSON = () => {
    if (!currentNarrative) return;
    
    const content = generateJSON(currentNarrative);
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `impact-narrative-${currentNarrative.meta.lens}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Downloaded",
      description: "JSON file has been downloaded.",
    });
  };

  const handleCopyToClipboard = async () => {
    if (!currentNarrative) return;
    
    try {
      const content = generateMarkdown(currentNarrative);
      await navigator.clipboard.writeText(content);
      setCopiedFormat("clipboard");
      setTimeout(() => setCopiedFormat(null), 2000);
      
      toast({
        title: "Copied",
        description: "Narrative copied to clipboard.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  if (availableLenses.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">No narratives available for export.</p>
          <Button onClick={() => setStep(1)} data-testid="button-go-generate">
            Go to Generate
          </Button>
        </div>
      </div>
    );
  }

  const includedBlocks = currentNarrative?.blocks.filter(b => b.included) || [];
  const includedCoBenefits = currentNarrative?.coBenefits?.filter(cb => cb.included) || [];
  const includedSignalsCount = currentNarrative?.downstreamSignals ? 
    currentNarrative.downstreamSignals.om.filter(s => s.included).length +
    currentNarrative.downstreamSignals.businessModel.filter(s => s.included).length +
    currentNarrative.downstreamSignals.mrv.filter(s => s.included).length +
    currentNarrative.downstreamSignals.implementors.filter(s => s.included).length : 0;

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Export Narrative</h1>
          <p className="text-muted-foreground mt-1">
            Download or copy your curated impact narrative in various formats.
          </p>
        </div>

        {availableLenses.length > 1 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Select Lens Version</CardTitle>
              <CardDescription>
                Choose which lens version to export.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {availableLenses.map((lens) => (
                  <Button
                    key={lens}
                    variant={activeLens === lens ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveLens(lens)}
                    className="gap-2 capitalize"
                    data-testid={`button-select-lens-${lens}`}
                  >
                    {LENS_ICONS[lens]}
                    {lens}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Export Summary</CardTitle>
            <CardDescription>
              Review what will be included in the export.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">City:</span>
                <p className="font-medium">{currentNarrative?.meta.city}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Funder:</span>
                <p className="font-medium">{currentNarrative?.meta.funder}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Lens:</span>
                <p className="font-medium capitalize">{currentNarrative?.meta.lens}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Version:</span>
                <p className="font-medium">{currentNarrative?.meta.version}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-border space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Included Blocks:</span>
                <Badge variant="secondary">{includedBlocks.length}</Badge>
              </div>
              <div className="flex flex-wrap gap-1">
                {includedBlocks.map((block) => (
                  <Badge key={block.id} variant="outline" className="text-xs">
                    {block.title}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Included Co-Benefits:</span>
                <Badge variant="secondary">{includedCoBenefits.length}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Included Signals:</span>
                <Badge variant="secondary">{includedSignalsCount}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="hover-elevate cursor-pointer" onClick={handleDownloadMarkdown}>
            <CardContent className="pt-6 text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-medium">Markdown</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Download as .md file
              </p>
              <Button 
                className="mt-4 gap-2 w-full" 
                data-testid="button-download-md"
              >
                <Download className="w-4 h-4" />
                Download .md
              </Button>
            </CardContent>
          </Card>

          <Card className="hover-elevate cursor-pointer" onClick={handleDownloadJSON}>
            <CardContent className="pt-6 text-center">
              <div className="w-12 h-12 rounded-full bg-chart-2/10 flex items-center justify-center mx-auto mb-4">
                <FileJson className="w-6 h-6 text-chart-2" />
              </div>
              <h3 className="font-medium">JSON</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Download with metadata
              </p>
              <Button 
                variant="secondary" 
                className="mt-4 gap-2 w-full"
                data-testid="button-download-json"
              >
                <Download className="w-4 h-4" />
                Download .json
              </Button>
            </CardContent>
          </Card>

          <Card className="hover-elevate cursor-pointer" onClick={handleCopyToClipboard}>
            <CardContent className="pt-6 text-center">
              <div className="w-12 h-12 rounded-full bg-chart-3/10 flex items-center justify-center mx-auto mb-4">
                <ClipboardCopy className="w-6 h-6 text-chart-3" />
              </div>
              <h3 className="font-medium">Clipboard</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Copy to paste anywhere
              </p>
              <Button 
                variant="outline" 
                className="mt-4 gap-2 w-full"
                data-testid="button-copy-clipboard"
              >
                {copiedFormat === "clipboard" ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy to Clipboard
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Preview</CardTitle>
            <CardDescription>
              Preview the exported content.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="markdown">
              <TabsList>
                <TabsTrigger value="markdown" data-testid="tab-preview-md">Markdown</TabsTrigger>
                <TabsTrigger value="json" data-testid="tab-preview-json">JSON</TabsTrigger>
              </TabsList>
              <TabsContent value="markdown" className="mt-4">
                <pre className="p-4 rounded-lg bg-muted text-sm font-mono overflow-auto max-h-80 whitespace-pre-wrap">
                  {currentNarrative && generateMarkdown(currentNarrative)}
                </pre>
              </TabsContent>
              <TabsContent value="json" className="mt-4">
                <pre className="p-4 rounded-lg bg-muted text-sm font-mono overflow-auto max-h-80">
                  {currentNarrative && generateJSON(currentNarrative)}
                </pre>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="flex justify-between pt-4">
          <Button 
            variant="outline" 
            onClick={() => setStep(3)} 
            className="gap-2"
            data-testid="button-back-lenses"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Lenses
          </Button>
        </div>
      </div>
    </div>
  );
}
