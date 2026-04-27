import { create } from 'zustand';

interface WidgetData {
  id: string;
  type: string;
  settings: Record<string, any>;
  children: WidgetData[];
}

interface BuilderState {
  widgets: WidgetData[];
  config: {
    widgets: any[];
    categories: Record<string, any>;
  };
  selectedWidgetId: string | null;
  previewMode: 'desktop' | 'tablet' | 'mobile';
  history: WidgetData[][];
  historyIndex: number;
  
  // Actions
  setConfig: (config: any) => void;
  setWidgets: (widgets: WidgetData[]) => void;
  addWidget: (parentId: string | null, widget: WidgetData, index?: number) => void;
  updateWidget: (id: string, settings: Record<string, any>) => void;
  deleteWidget: (id: string) => void;
  duplicateWidget: (id: string) => void;
  selectWidget: (id: string | null) => void;
  findParentId: (id: string) => string | null;
  getWidgetIndex: (id: string) => number;
  setPreviewMode: (mode: 'desktop' | 'tablet' | 'mobile') => void;
  undo: () => void;
  redo: () => void;
}

export const useBuilderStore = create<BuilderState>((set, get) => ({
  widgets: [],
  config: {
    widgets: [],
    categories: {},
  },
  selectedWidgetId: null,
  previewMode: 'desktop',
  history: [[]],
  historyIndex: 0,

  setConfig: (config) => set({ config }),

  setWidgets: (widgets) => set({ widgets }),

  findParentId: (id) => {
    const { widgets } = get();
    let parentId: string | null = null;

    const search = (items: WidgetData[], currentParentId: string | null) => {
      for (const item of items) {
        if (item.id === id) {
          parentId = currentParentId;
          return true;
        }
        if (item.children && search(item.children, item.id)) return true;
      }
      return false;
    };

    search(widgets, null);
    return parentId;
  },

  getWidgetIndex: (id) => {
    const { widgets } = get();
    let index = -1;

    const search = (items: WidgetData[]) => {
      for (let i = 0; i < items.length; i++) {
        if (items[i].id === id) {
          index = i;
          return true;
        }
        if (items[i].children && search(items[i].children)) return true;
      }
      return false;
    };

    search(widgets);
    return index;
  },

  addWidget: (parentId, widget, index) => {
    const { widgets } = get();
    const newWidgets = JSON.parse(JSON.stringify(widgets));
    const newWidget = { ...widget, children: widget.children || [] };

    if (!parentId) {
      if (typeof index === 'number') {
        newWidgets.splice(index, 0, newWidget);
      } else {
        newWidgets.push(newWidget);
      }
    } else {
      const findAndAdd = (items: WidgetData[]): boolean => {
        for (const item of items) {
          if (item.id === parentId) {
            if (!item.children) item.children = [];
            if (typeof index === 'number') {
              item.children.splice(index, 0, newWidget);
            } else {
              item.children.push(newWidget);
            }
            return true;
          }
          if (item.children && findAndAdd(item.children)) return true;
        }
        return false;
      };
      findAndAdd(newWidgets);
    }

    set({ widgets: newWidgets });
  },

  updateWidget: (id, settings) => {
    const { widgets } = get();
    const newWidgets = JSON.parse(JSON.stringify(widgets));

    const findAndUpdate = (items: WidgetData[]): boolean => {
      for (const item of items) {
        if (item.id === id) {
          item.settings = { ...item.settings, ...settings };
          return true;
        }
        if (item.children && findAndUpdate(item.children)) return true;
      }
      return false;
    };

    findAndUpdate(newWidgets);
    set({ widgets: newWidgets });
  },

  deleteWidget: (id) => {
    const { widgets } = get();
    const newWidgets = JSON.parse(JSON.stringify(widgets));

    const findAndDelete = (items: WidgetData[]): boolean => {
      for (let i = 0; i < items.length; i++) {
        if (items[i].id === id) {
          items.splice(i, 1);
          return true;
        }
        if (items[i].children && findAndDelete(items[i].children)) return true;
      }
      return false;
    };

    findAndDelete(newWidgets);
    set({ widgets: newWidgets, selectedWidgetId: null });
  },

  duplicateWidget: (id) => {
    const { widgets } = get();
    const newWidgets = JSON.parse(JSON.stringify(widgets));
    let targetParent: WidgetData[] = [];
    let targetIndex = -1;

    const findAndLocate = (items: WidgetData[], parentArray: WidgetData[] | null, index: number): boolean => {
      for (let i = 0; i < items.length; i++) {
        if (items[i].id === id) {
          targetParent = parentArray !== null ? parentArray : items;
          targetIndex = parentArray !== null ? index : i;
          return true;
        }
        if (items[i].children && findAndLocate(items[i].children, items, i)) return true;
      }
      return false;
    };

    findAndLocate(newWidgets, null, -1);

    if (targetIndex >= 0) {
      const widgetToDuplicate = targetParent[targetIndex];
      const duplicatedWidget = JSON.parse(JSON.stringify(widgetToDuplicate));
      duplicatedWidget.id = Math.random().toString(36).substr(2, 9);
      if (duplicatedWidget.children) {
        duplicatedWidget.children = duplicatedWidget.children.map((child: any) => ({
          ...child,
          id: Math.random().toString(36).substr(2, 9)
        }));
      }
      targetParent.splice(targetIndex + 1, 0, duplicatedWidget);
      set({ widgets: newWidgets, selectedWidgetId: duplicatedWidget.id });
    }
  },

  selectWidget: (id) => set({ selectedWidgetId: id }),

  setPreviewMode: (mode) => set({ previewMode: mode }),

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      set({
        widgets: history[historyIndex - 1],
        historyIndex: historyIndex - 1,
      });
    }
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      set({
        widgets: history[historyIndex + 1],
        historyIndex: historyIndex + 1,
      });
    }
  },
}));
