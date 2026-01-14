import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WizardState, Block, LensType, PrioritizationWeights, NarrativeResponse } from "@shared/schema";
import { MOCK_INPUT } from "@/data/mockInput";

interface WizardActions {
  setStep: (step: number) => void;
  setWeights: (weights: Partial<PrioritizationWeights>) => void;
  toggleProject: (projectId: string) => void;
  setBaseNarrative: (narrative: NarrativeResponse) => void;
  setLensNarrative: (lens: LensType, narrative: NarrativeResponse) => void;
  setActiveLens: (lens: LensType) => void;
  updateBlock: (blockId: string, updates: Partial<Block>) => void;
  reorderBlocks: (fromIndex: number, toIndex: number) => void;
  toggleBlockIncluded: (blockId: string) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  setError: (error: string | null) => void;
  resetState: () => void;
  getCurrentBlocks: () => Block[];
}

const initialState: WizardState = {
  currentStep: 0,
  weights: MOCK_INPUT.portfolio.prioritizationWeightsDefault,
  enabledProjects: MOCK_INPUT.portfolio.implementationProjects.map(p => p.projectId),
  baseNarrative: null,
  lensNarratives: {
    neutral: null,
    climate: null,
    social: null,
    financial: null,
    institutional: null,
  },
  activeLens: "neutral",
  isGenerating: false,
  error: null,
};

export const useWizardStore = create<WizardState & WizardActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setStep: (step) => set({ currentStep: step }),

      setWeights: (weights) => set((state) => ({
        weights: { ...state.weights, ...weights },
      })),

      toggleProject: (projectId) => set((state) => ({
        enabledProjects: state.enabledProjects.includes(projectId)
          ? state.enabledProjects.filter(id => id !== projectId)
          : [...state.enabledProjects, projectId],
      })),

      setBaseNarrative: (narrative) => set({
        baseNarrative: narrative,
        lensNarratives: {
          ...get().lensNarratives,
          neutral: narrative,
        },
      }),

      setLensNarrative: (lens, narrative) => set((state) => ({
        lensNarratives: {
          ...state.lensNarratives,
          [lens]: narrative,
        },
      })),

      setActiveLens: (lens) => set({ activeLens: lens }),

      updateBlock: (blockId, updates) => {
        const state = get();
        const activeLens = state.activeLens;
        const currentNarrative = activeLens === "neutral" 
          ? state.baseNarrative 
          : state.lensNarratives[activeLens];

        if (!currentNarrative) return;

        const updatedBlocks = currentNarrative.blocks.map(block =>
          block.id === blockId ? { ...block, ...updates } : block
        );

        const updatedNarrative = {
          ...currentNarrative,
          blocks: updatedBlocks,
        };

        if (activeLens === "neutral") {
          set({ baseNarrative: updatedNarrative });
        } else {
          set((state) => ({
            lensNarratives: {
              ...state.lensNarratives,
              [activeLens]: updatedNarrative,
            },
          }));
        }
      },

      reorderBlocks: (fromIndex, toIndex) => {
        const state = get();
        const activeLens = state.activeLens;
        const currentNarrative = activeLens === "neutral"
          ? state.baseNarrative
          : state.lensNarratives[activeLens];

        if (!currentNarrative) return;

        const blocks = [...currentNarrative.blocks];
        const [removed] = blocks.splice(fromIndex, 1);
        blocks.splice(toIndex, 0, removed);

        const updatedBlocks = blocks.map((block, index) => ({
          ...block,
          order: index,
        }));

        const updatedNarrative = {
          ...currentNarrative,
          blocks: updatedBlocks,
        };

        if (activeLens === "neutral") {
          set({ baseNarrative: updatedNarrative });
        } else {
          set((state) => ({
            lensNarratives: {
              ...state.lensNarratives,
              [activeLens]: updatedNarrative,
            },
          }));
        }
      },

      toggleBlockIncluded: (blockId) => {
        const state = get();
        const activeLens = state.activeLens;
        const currentNarrative = activeLens === "neutral"
          ? state.baseNarrative
          : state.lensNarratives[activeLens];

        if (!currentNarrative) return;

        const updatedBlocks = currentNarrative.blocks.map(block =>
          block.id === blockId ? { ...block, included: !block.included } : block
        );

        const updatedNarrative = {
          ...currentNarrative,
          blocks: updatedBlocks,
        };

        if (activeLens === "neutral") {
          set({ baseNarrative: updatedNarrative });
        } else {
          set((state) => ({
            lensNarratives: {
              ...state.lensNarratives,
              [activeLens]: updatedNarrative,
            },
          }));
        }
      },

      setIsGenerating: (isGenerating) => set({ isGenerating }),

      setError: (error) => set({ error }),

      resetState: () => set(initialState),

      getCurrentBlocks: () => {
        const state = get();
        const activeLens = state.activeLens;
        const currentNarrative = activeLens === "neutral"
          ? state.baseNarrative
          : state.lensNarratives[activeLens];

        return currentNarrative?.blocks || [];
      },
    }),
    {
      name: "nbs-wizard-storage",
      version: 2,
      migrate: (persistedState: any, version: number) => {
        if (version < 2) {
          return initialState;
        }
        return persistedState;
      },
      onRehydrateStorage: () => (state) => {
        if (state?.baseNarrative && (!state.baseNarrative.meta || !state.baseNarrative.blocks)) {
          state.baseNarrative = null;
          state.lensNarratives = initialState.lensNarratives;
        }
      },
    }
  )
);
