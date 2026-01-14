import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  MapPin, 
  AlertTriangle, 
  Building2, 
  Briefcase, 
  Calendar, 
  DollarSign,
  ChevronDown,
  ChevronUp,
  FileText
} from "lucide-react";
import { MOCK_INPUT } from "@/data/mockInput";

export function ContextSummary() {
  const [expanded, setExpanded] = useState(false);
  
  const { cityContext, funderSelection, projectPlan, portfolio } = MOCK_INPUT;
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <Card className="bg-muted/30 border-dashed">
      <CardContent className="pt-4 pb-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Project Context</span>
            </div>
            <Badge variant="outline" className="text-xs">
              Source: imported from prior stages (PLAC + project plan)
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-chart-2 shrink-0 mt-0.5" />
                <div>
                  <span className="text-sm font-medium">{cityContext.name}, {cityContext.region}</span>
                  <p className="text-xs text-muted-foreground">{cityContext.country}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-sm font-medium">Target Hazards</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {cityContext.hazards.map((hazard, i) => (
                      <Badge key={i} variant="secondary" className="text-xs py-0">
                        {hazard.split("(")[0].trim()}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <Building2 className="w-4 h-4 text-chart-3 shrink-0 mt-0.5" />
                <div>
                  <span className="text-sm font-medium">{funderSelection.funderName}</span>
                  <p className="text-xs text-muted-foreground">{funderSelection.ppfName}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <Briefcase className="w-4 h-4 text-chart-4 shrink-0 mt-0.5" />
                <div>
                  <span className="text-sm font-medium">{projectPlan.title}</span>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      {formatCurrency(projectPlan.budgetUSD.range[0])} – {formatCurrency(projectPlan.budgetUSD.range[1])}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {projectPlan.horizonYears} years
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {expanded && (
            <div className="space-y-4 pt-2 border-t border-dashed">
              <div>
                <span className="text-sm font-medium">Funder Key Constraints</span>
                <ul className="mt-1 space-y-1">
                  {funderSelection.constraints.mustHave.slice(0, 5).map((constraint, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                      <span className="text-chart-1">•</span>
                      {constraint}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <span className="text-sm font-medium">Program Phases</span>
                <div className="mt-1 space-y-1">
                  {projectPlan.phases.map((phase, i) => (
                    <div key={i} className="text-xs">
                      <span className="font-medium">{phase.name}:</span>
                      <span className="text-muted-foreground ml-1">{phase.intent}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <span className="text-sm font-medium">Implementation Projects ({portfolio.implementationProjects.length})</span>
                <div className="mt-1 space-y-2">
                  {portfolio.implementationProjects.map((project) => (
                    <div key={project.projectId} className="text-xs p-2 rounded bg-background">
                      <div className="font-medium">{project.name}</div>
                      <div className="text-muted-foreground mt-0.5">
                        {formatCurrency(project.capexUSD.range[0])} – {formatCurrency(project.capexUSD.range[1])}
                        <span className="mx-1">•</span>
                        {project.targetHazards.join(", ")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="w-full gap-1 text-muted-foreground"
            data-testid="button-toggle-context"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Show more
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
