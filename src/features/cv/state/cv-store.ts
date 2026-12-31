import { create } from "zustand";
import { DOCUMENT_THEME_PRESETS } from "@/config/palettes";
import { getTemplateDefaultCustomization } from "@/features/cv/defaults/customization";
import { createDemoCVDocument } from "@/features/cv/defaults/demo-cv";
import {
  createEmptyActivityEntry,
  createEmptyAwardEntry,
  createEmptyCertificationEntry,
  createEmptyCustomSection,
  createEmptyCustomSectionItem,
  createEmptyCVDocument,
  createEmptyEducationEntry,
  createEmptyExperienceEntry,
  createEmptyLanguageEntry,
  createEmptyProjectEntry,
  createEmptyPublicationEntry,
  createEmptyReferenceEntry,
  createEmptySkillGroup,
} from "@/features/cv/defaults/empty-cv";
import type {
  ActivityEntry,
  ActivitySectionKey,
  AwardEntry,
  CertificationEntry,
  CVColors,
  CVCustomization,
  CVDocument,
  CVLayoutSettings,
  CVTypography,
  CustomSectionItem,
  DocumentThemePreset,
  EditorSectionId,
  EducationEntry,
  ExperienceEntry,
  LanguageEntry,
  PersonalInfo,
  ProjectEntry,
  PublicationEntry,
  ReferenceEntry,
  SectionKey,
  SkillGroup,
  TemplateId,
} from "@/features/cv/types/cv";
import { createStableId } from "@/features/cv/utils/id";
import { normalizeDocumentIntegrity } from "@/features/cv/utils/migrations";

export type FitMode = "custom" | "fit-width" | "fit-page";
export type MobileTab = "edit" | "preview" | "customize";

const MAX_HISTORY_ENTRIES = 50;
const COALESCE_WINDOW_MS = 600;

function cloneDocument(doc: CVDocument): CVDocument {
  if (typeof structuredClone === "function") {
    return structuredClone(doc);
  }
  return JSON.parse(JSON.stringify(doc)) as CVDocument;
}

function reorderList<T>(list: readonly T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length
  ) {
    return [...list];
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  if (moved === undefined) return [...list];
  next.splice(toIndex, 0, moved);
  return next;
}

type RepeatableCollectionMap = {
  experience: ExperienceEntry;
  education: EducationEntry;
  skills: SkillGroup;
  projects: ProjectEntry;
  certifications: CertificationEntry;
  languages: LanguageEntry;
  awards: AwardEntry;
  publications: PublicationEntry;
  research: ActivityEntry;
  volunteer: ActivityEntry;
  leadership: ActivityEntry;
  training: ActivityEntry;
  conferences: ActivityEntry;
  memberships: ActivityEntry;
  references: ReferenceEntry;
};

export type RepeatableCollectionKey = keyof RepeatableCollectionMap;

function createEmptyEntryForCollection<K extends RepeatableCollectionKey>(
  key: K
): RepeatableCollectionMap[K] {
  switch (key) {
    case "experience":
      return createEmptyExperienceEntry() as RepeatableCollectionMap[K];
    case "education":
      return createEmptyEducationEntry() as RepeatableCollectionMap[K];
    case "skills":
      return createEmptySkillGroup() as RepeatableCollectionMap[K];
    case "projects":
      return createEmptyProjectEntry() as RepeatableCollectionMap[K];
    case "certifications":
      return createEmptyCertificationEntry() as RepeatableCollectionMap[K];
    case "languages":
      return createEmptyLanguageEntry() as RepeatableCollectionMap[K];
    case "awards":
      return createEmptyAwardEntry() as RepeatableCollectionMap[K];
    case "publications":
      return createEmptyPublicationEntry() as RepeatableCollectionMap[K];
    case "research":
    case "volunteer":
    case "leadership":
    case "training":
    case "conferences":
    case "memberships":
      return createEmptyActivityEntry() as RepeatableCollectionMap[K];
    case "references":
      return createEmptyReferenceEntry() as RepeatableCollectionMap[K];
  }
}

export interface CVStoreState {
  // Strictly in-memory CV state (never persisted to localStorage/IndexedDB/cookies)
  document: CVDocument;
  past: CVDocument[];
  future: CVDocument[];
  lastHistoryGroupKey: string | null;
  lastHistoryTimestamp: number;
  isDirty: boolean;
  isDemoData: boolean;

  // Workspace UI state
  activeSection: EditorSectionId;
  zoom: number;
  fitMode: FitMode;
  activeMobileTab: MobileTab;
  isCustomizeOpen: boolean;

  // UI actions
  setActiveSection: (section: EditorSectionId) => void;
  setZoom: (zoom: number) => void;
  setFitMode: (mode: FitMode) => void;
  setActiveMobileTab: (tab: MobileTab) => void;
  setCustomizeOpen: (open: boolean) => void;

  // Core field mutations
  updatePersonalInfo: (patch: Partial<PersonalInfo>, groupKey?: string) => void;
  updateSummary: (summary: string) => void;
  setInterests: (interests: string[]) => void;

  // Generic repeatable entry mutations
  addEntry: <K extends RepeatableCollectionKey>(
    collection: K,
    entry?: RepeatableCollectionMap[K]
  ) => string;
  updateEntry: <K extends RepeatableCollectionKey>(
    collection: K,
    id: string,
    patch: Partial<RepeatableCollectionMap[K]>,
    groupKey?: string
  ) => void;
  removeEntry: <K extends RepeatableCollectionKey>(collection: K, id: string) => void;
  duplicateEntry: <K extends RepeatableCollectionKey>(collection: K, id: string) => string | null;
  reorderEntries: <K extends RepeatableCollectionKey>(
    collection: K,
    fromIndex: number,
    toIndex: number
  ) => void;

  // Custom section mutations
  addCustomSection: (title: string) => SectionKey;
  renameCustomSection: (sectionId: string, title: string) => void;
  removeCustomSection: (sectionId: string) => void;
  addCustomSectionItem: (sectionId: string) => string;
  updateCustomSectionItem: (
    sectionId: string,
    itemId: string,
    patch: Partial<CustomSectionItem>,
    groupKey?: string
  ) => void;
  removeCustomSectionItem: (sectionId: string, itemId: string) => void;
  reorderCustomSectionItems: (sectionId: string, fromIndex: number, toIndex: number) => void;

  // Section layout & management
  reorderSections: (fromIndex: number, toIndex: number) => void;
  moveSection: (key: SectionKey, direction: "up" | "down") => void;
  toggleSectionVisibility: (key: SectionKey) => void;
  setSectionVisible: (key: SectionKey, visible: boolean) => void;
  resetSection: (section: EditorSectionId) => void;

  // Template & customization
  setTemplate: (templateId: TemplateId, applyTemplateStyle?: boolean) => void;
  updateColors: (patch: Partial<CVColors>) => void;
  updateTypography: (patch: Partial<CVTypography>) => void;
  updateLayout: (patch: Partial<CVLayoutSettings>) => void;
  updateCustomization: (next: CVCustomization) => void;
  applyDocumentTheme: (preset: DocumentThemePreset) => void;
  resetCustomization: () => void;

  // Demo, Backup & Reset
  loadDemoData: (templateId?: TemplateId) => void;
  importDocument: (document: CVDocument) => void;
  clearCV: (templateId?: TemplateId) => void;

  // Undo / Redo
  undo: () => void;
  redo: () => void;
}

export const useCVStore = create<CVStoreState>()((set, get) => {
  /**
   * Commits a document mutation with bounded undo history and optional keystroke coalescing.
   */
  function commitMutation(
    updater: (current: CVDocument) => CVDocument,
    options?: { groupKey?: string; markDemo?: boolean; markDirty?: boolean }
  ) {
    const state = get();
    const now = Date.now();
    const nextDoc = updater(state.document);

    const shouldCoalesce =
      Boolean(options?.groupKey) &&
      state.lastHistoryGroupKey === options?.groupKey &&
      now - state.lastHistoryTimestamp <= COALESCE_WINDOW_MS;

    const nextPast = shouldCoalesce
      ? state.past
      : [...state.past, cloneDocument(state.document)].slice(-MAX_HISTORY_ENTRIES);

    set({
      document: nextDoc,
      past: nextPast,
      future: [],
      lastHistoryGroupKey: options?.groupKey ?? null,
      lastHistoryTimestamp: now,
      isDirty: options?.markDirty ?? true,
      isDemoData: options?.markDemo ?? state.isDemoData,
    });
  }

  return {
    document: createEmptyCVDocument("modern"),
    past: [],
    future: [],
    lastHistoryGroupKey: null,
    lastHistoryTimestamp: 0,
    isDirty: false,
    isDemoData: false,

    activeSection: "personal",
    zoom: 1,
    fitMode: "fit-width",
    activeMobileTab: "edit",
    isCustomizeOpen: false,

    setActiveSection: (section) => set({ activeSection: section }),
    setZoom: (zoom) =>
      set({ zoom: Math.min(1.8, Math.max(0.4, Number(zoom.toFixed(2)))), fitMode: "custom" }),
    setFitMode: (mode) => set({ fitMode: mode }),
    setActiveMobileTab: (tab) => set({ activeMobileTab: tab }),
    setCustomizeOpen: (open) => set({ isCustomizeOpen: open }),

    updatePersonalInfo: (patch, groupKey = "personal") => {
      commitMutation(
        (doc) => ({
          ...doc,
          personalInfo: { ...doc.personalInfo, ...patch },
        }),
        { groupKey }
      );
    },

    updateSummary: (summary) => {
      commitMutation(
        (doc) => ({
          ...doc,
          summary,
        }),
        { groupKey: "summary" }
      );
    },

    setInterests: (interests) => {
      commitMutation((doc) => ({
        ...doc,
        interests,
      }));
    },

    addEntry: (collection, entry) => {
      const nextEntry = entry ?? createEmptyEntryForCollection(collection);
      commitMutation((doc) => {
        const currentList = doc[collection] as RepeatableCollectionMap[typeof collection][];
        const hiddenWithoutCollection = doc.hiddenSections.filter((s) => s !== collection);
        return {
          ...doc,
          [collection]: [...currentList, nextEntry],
          hiddenSections: hiddenWithoutCollection,
        };
      });
      return nextEntry.id;
    },

    updateEntry: (collection, id, patch, groupKey) => {
      commitMutation(
        (doc) => {
          const list = doc[collection] as RepeatableCollectionMap[typeof collection][];
          return {
            ...doc,
            [collection]: list.map((item) => (item.id === id ? { ...item, ...patch } : item)),
          };
        },
        { groupKey: groupKey ?? `${collection}:${id}` }
      );
    },

    removeEntry: (collection, id) => {
      commitMutation((doc) => {
        const list = doc[collection] as RepeatableCollectionMap[typeof collection][];
        return {
          ...doc,
          [collection]: list.filter((item) => item.id !== id),
        };
      });
    },

    duplicateEntry: (collection, id) => {
      const list = get().document[collection] as RepeatableCollectionMap[typeof collection][];
      const index = list.findIndex((item) => item.id === id);
      const original = list[index];
      if (!original) return null;

      const copy = {
        ...(JSON.parse(JSON.stringify(original)) as RepeatableCollectionMap[typeof collection]),
        id: createStableId(collection.slice(0, 4)),
      };

      commitMutation((doc) => {
        const currentList = doc[collection] as RepeatableCollectionMap[typeof collection][];
        const nextList = [...currentList];
        nextList.splice(index + 1, 0, copy);
        return {
          ...doc,
          [collection]: nextList,
        };
      });

      return copy.id;
    },

    reorderEntries: (collection, fromIndex, toIndex) => {
      commitMutation((doc) => {
        const list = doc[collection] as RepeatableCollectionMap[typeof collection][];
        return {
          ...doc,
          [collection]: reorderList(list, fromIndex, toIndex),
        };
      });
    },

    addCustomSection: (title) => {
      const section = createEmptyCustomSection(title.trim() || "Custom Section");
      const sectionKey: SectionKey = `custom:${section.id}`;
      commitMutation((doc) => ({
        ...doc,
        customSections: [...doc.customSections, section],
        sectionOrder: [...doc.sectionOrder, sectionKey],
      }));
      set({ activeSection: sectionKey });
      return sectionKey;
    },

    renameCustomSection: (sectionId, title) => {
      commitMutation(
        (doc) => ({
          ...doc,
          customSections: doc.customSections.map((sec) =>
            sec.id === sectionId ? { ...sec, title } : sec
          ),
        }),
        { groupKey: `custom-title:${sectionId}` }
      );
    },

    removeCustomSection: (sectionId) => {
      const targetKey: SectionKey = `custom:${sectionId}`;
      commitMutation((doc) => ({
        ...doc,
        customSections: doc.customSections.filter((sec) => sec.id !== sectionId),
        sectionOrder: doc.sectionOrder.filter((key) => key !== targetKey),
        hiddenSections: doc.hiddenSections.filter((key) => key !== targetKey),
      }));
      if (get().activeSection === targetKey) {
        set({ activeSection: "personal" });
      }
    },

    addCustomSectionItem: (sectionId) => {
      const item = createEmptyCustomSectionItem();
      commitMutation((doc) => ({
        ...doc,
        customSections: doc.customSections.map((sec) =>
          sec.id === sectionId ? { ...sec, items: [...sec.items, item] } : sec
        ),
      }));
      return item.id;
    },

    updateCustomSectionItem: (sectionId, itemId, patch, groupKey) => {
      commitMutation(
        (doc) => ({
          ...doc,
          customSections: doc.customSections.map((sec) =>
            sec.id === sectionId
              ? {
                  ...sec,
                  items: sec.items.map((item) =>
                    item.id === itemId ? { ...item, ...patch } : item
                  ),
                }
              : sec
          ),
        }),
        { groupKey: groupKey ?? `citem:${sectionId}:${itemId}` }
      );
    },

    removeCustomSectionItem: (sectionId, itemId) => {
      commitMutation((doc) => ({
        ...doc,
        customSections: doc.customSections.map((sec) =>
          sec.id === sectionId
            ? { ...sec, items: sec.items.filter((item) => item.id !== itemId) }
            : sec
        ),
      }));
    },

    reorderCustomSectionItems: (sectionId, fromIndex, toIndex) => {
      commitMutation((doc) => ({
        ...doc,
        customSections: doc.customSections.map((sec) =>
          sec.id === sectionId
            ? { ...sec, items: reorderList(sec.items, fromIndex, toIndex) }
            : sec
        ),
      }));
    },

    reorderSections: (fromIndex, toIndex) => {
      commitMutation((doc) => ({
        ...doc,
        sectionOrder: reorderList(doc.sectionOrder, fromIndex, toIndex),
      }));
    },

    moveSection: (key, direction) => {
      const order = get().document.sectionOrder;
      const currentIndex = order.indexOf(key);
      if (currentIndex === -1) return;
      const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
      if (targetIndex < 0 || targetIndex >= order.length) return;
      commitMutation((doc) => ({
        ...doc,
        sectionOrder: reorderList(doc.sectionOrder, currentIndex, targetIndex),
      }));
    },

    toggleSectionVisibility: (key) => {
      commitMutation((doc) => {
        const isHidden = doc.hiddenSections.includes(key);
        return {
          ...doc,
          hiddenSections: isHidden
            ? doc.hiddenSections.filter((item) => item !== key)
            : [...doc.hiddenSections, key],
        };
      });
    },

    setSectionVisible: (key, visible) => {
      commitMutation((doc) => {
        const isHidden = doc.hiddenSections.includes(key);
        if (visible && !isHidden) return doc;
        if (!visible && isHidden) return doc;
        return {
          ...doc,
          hiddenSections: visible
            ? doc.hiddenSections.filter((item) => item !== key)
            : [...doc.hiddenSections, key],
        };
      });
    },

    resetSection: (section) => {
      commitMutation((doc) => {
        if (section === "personal") {
          const empty = createEmptyCVDocument(doc.templateId);
          return { ...doc, personalInfo: empty.personalInfo };
        }
        if (section === "summary") {
          return { ...doc, summary: "" };
        }
        if (section === "interests") {
          return { ...doc, interests: [] };
        }
        if (section.startsWith("custom:")) {
          const customId = section.slice("custom:".length);
          return {
            ...doc,
            customSections: doc.customSections.map((sec) =>
              sec.id === customId ? { ...sec, items: [] } : sec
            ),
          };
        }

        const key = section as Exclude<
          ActivitySectionKey | RepeatableCollectionKey,
          never
        >;
        return {
          ...doc,
          [key]: [],
        };
      });
    },

    setTemplate: (templateId, applyTemplateStyle = true) => {
      commitMutation((doc) => {
        if (!applyTemplateStyle) {
          return { ...doc, templateId };
        }
        const defaults = getTemplateDefaultCustomization(templateId);
        // Preserve the user's chosen page size (A4 / Letter) when switching templates
        return {
          ...doc,
          templateId,
          customization: {
            ...defaults,
            layout: {
              ...defaults.layout,
              pageSize: doc.customization.layout.pageSize,
            },
          },
        };
      });
    },

    updateColors: (patch) => {
      commitMutation((doc) => ({
        ...doc,
        customization: {
          ...doc.customization,
          colors: { ...doc.customization.colors, ...patch },
        },
      }));
    },

    updateTypography: (patch) => {
      commitMutation((doc) => ({
        ...doc,
        customization: {
          ...doc.customization,
          typography: { ...doc.customization.typography, ...patch },
        },
      }));
    },

    updateLayout: (patch) => {
      commitMutation((doc) => ({
        ...doc,
        customization: {
          ...doc.customization,
          layout: { ...doc.customization.layout, ...patch },
        },
      }));
    },

    updateCustomization: (next) => {
      commitMutation((doc) => ({
        ...doc,
        customization: next,
      }));
    },

    applyDocumentTheme: (preset) => {
      commitMutation((doc) => {
        if (preset === "template-default") {
          const defaults = getTemplateDefaultCustomization(doc.templateId);
          return {
            ...doc,
            customization: {
              ...doc.customization,
              documentTheme: "template-default",
              colors: defaults.colors,
            },
          };
        }

        const match = DOCUMENT_THEME_PRESETS.find((item) => item.id === preset);
        if (!match?.colors) return doc;

        return {
          ...doc,
          customization: {
            ...doc.customization,
            documentTheme: preset,
            colors: { ...match.colors },
          },
        };
      });
    },

    resetCustomization: () => {
      commitMutation((doc) => ({
        ...doc,
        customization: getTemplateDefaultCustomization(doc.templateId),
      }));
    },

    loadDemoData: (templateId) => {
      const targetTemplate = templateId ?? get().document.templateId;
      commitMutation(() => createDemoCVDocument(targetTemplate), {
        markDemo: true,
        markDirty: true,
      });
    },

    importDocument: (imported) => {
      const cleanDoc = normalizeDocumentIntegrity(imported);
      commitMutation(() => cleanDoc, {
        markDemo: false,
        markDirty: true,
      });
      set({ activeSection: "personal" });
    },

    clearCV: (templateId) => {
      const targetTemplate = templateId ?? get().document.templateId;
      commitMutation(() => createEmptyCVDocument(targetTemplate), {
        markDemo: false,
        markDirty: false,
      });
      set({ activeSection: "personal" });
    },

    undo: () => {
      const state = get();
      if (state.past.length === 0) return;
      const previous = state.past[state.past.length - 1];
      if (!previous) return;

      set({
        document: cloneDocument(previous),
        past: state.past.slice(0, -1),
        future: [cloneDocument(state.document), ...state.future].slice(0, MAX_HISTORY_ENTRIES),
        lastHistoryGroupKey: null,
        lastHistoryTimestamp: 0,
      });
    },

    redo: () => {
      const state = get();
      if (state.future.length === 0) return;
      const next = state.future[0];
      if (!next) return;

      set({
        document: cloneDocument(next),
        past: [...state.past, cloneDocument(state.document)].slice(-MAX_HISTORY_ENTRIES),
        future: state.future.slice(1),
        lastHistoryGroupKey: null,
        lastHistoryTimestamp: 0,
      });
    },
  };
});