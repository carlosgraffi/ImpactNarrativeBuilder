import { MapPin, Building2, DollarSign, AlertTriangle, FolderOpen, ChevronDown } from "lucide-react";
import { MOCK_INPUT } from "@/data/mockInput";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SidebarSectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function SidebarSection({ title, icon, children, defaultOpen = true }: SidebarSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="border-b border-border last:border-b-0">
      <CollapsibleTrigger className="flex items-center justify-between w-full px-4 py-3 text-left hover-elevate">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium">{title}</span>
        </div>
        <ChevronDown className={cn(
          "w-4 h-4 text-muted-foreground transition-transform duration-200",
          isOpen && "rotate-180"
        )} />
      </CollapsibleTrigger>
      <CollapsibleContent className="px-4 pb-3">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

export function ContextSidebar() {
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
    <aside className="w-80 bg-sidebar border-r border-sidebar-border flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-sidebar-border">
        <h2 className="text-lg font-semibold text-sidebar-foreground">Project Context</h2>
        <p className="text-xs text-muted-foreground mt-1">Pre-filled from earlier stages</p>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <SidebarSection 
          title="City" 
          icon={<MapPin className="w-4 h-4 text-chart-1" />}
        >
          <div className="space-y-2">
            <div>
              <p className="text-sm font-medium">{cityContext.name}</p>
              <p className="text-xs text-muted-foreground">
                {cityContext.region}, {cityContext.country}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Recent Events:</p>
              {cityContext.recentEvents.map((event, i) => (
                <p key={i} className="text-xs text-foreground">{event.name}</p>
              ))}
            </div>
          </div>
        </SidebarSection>

        <SidebarSection 
          title="Funder Profile" 
          icon={<Building2 className="w-4 h-4 text-chart-2" />}
        >
          <div className="space-y-2">
            <div>
              <p className="text-sm font-medium">{funderSelection.funderName}</p>
              <p className="text-xs text-muted-foreground">{funderSelection.ppfName}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Tone: {funderSelection.narrativeTone}</p>
            </div>
          </div>
        </SidebarSection>

        <SidebarSection 
          title="Budget" 
          icon={<DollarSign className="w-4 h-4 text-chart-3" />}
        >
          <div className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-chart-1">
                {formatCurrency(projectPlan.budgetUSD.total)}
              </span>
              <span className="text-xs text-muted-foreground">total</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Range: {formatCurrency(projectPlan.budgetUSD.range[0])} – {formatCurrency(projectPlan.budgetUSD.range[1])}
            </p>
            <p className="text-xs text-muted-foreground">
              Horizon: {projectPlan.horizonYears} years
            </p>
          </div>
        </SidebarSection>

        <SidebarSection 
          title="Hazards" 
          icon={<AlertTriangle className="w-4 h-4 text-destructive" />}
        >
          <div className="flex flex-wrap gap-1.5">
            {cityContext.hazards.map((hazard, i) => (
              <Badge key={i} variant="secondary" className="text-xs">
                {hazard.split("(")[0].trim()}
              </Badge>
            ))}
          </div>
        </SidebarSection>

        <SidebarSection 
          title="Portfolio" 
          icon={<FolderOpen className="w-4 h-4 text-chart-4" />}
          defaultOpen={false}
        >
          <div className="space-y-3">
            {portfolio.implementationProjects.map((project) => (
              <div key={project.projectId} className="space-y-1">
                <p className="text-sm font-medium">{project.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(project.capexUSD.range[0])} – {formatCurrency(project.capexUSD.range[1])}
                </p>
                <div className="flex flex-wrap gap-1">
                  {project.targetHazards.map((hazard, i) => (
                    <Badge key={i} variant="outline" className="text-xs py-0">
                      {hazard.split("(")[0].trim()}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </SidebarSection>
      </div>
    </aside>
  );
}
