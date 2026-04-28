import { create } from 'zustand';

interface WidgetData {
  id: string;
  type: string;
  settings: Record<string, any>;
  children: WidgetData[];
}

export const safeJsonParse = (value: string | undefined | null) => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export const safeJsonStringify = (value: any) => {
  try {
    return JSON.stringify(value ?? {});
  } catch {
    return '{}';
  }
};

export const applyWidgetSettingsToComponent = (
  component: any,
  widgetType: string,
  settings: Record<string, any>,
  widgetId?: string
) => {
  const existingId = component?.getAttributes?.()?.['data-wp-composer-id'];
  const idToUse = widgetId || existingId;

  component.addAttributes({
    'data-wp-composer-type': widgetType,
    'data-wp-composer-settings': safeJsonStringify(settings),
    ...(idToUse ? { 'data-wp-composer-id': idToUse } : {}),
  });

  if (widgetType === 'section') {
    if (settings.background_color) {
      component.addStyle({ 'background-color': settings.background_color });
    } else {
      component.addStyle({ 'background-color': '' });
    }
  }

  if (widgetType === 'row') {
    const direction = settings.direction ?? 'row';
    const justify = settings.justify ?? 'flex-start';
    const align = settings.align ?? 'stretch';
    const gap = settings.gap ?? 20;

    component.addStyle({
      display: 'flex',
      'flex-direction': direction,
      'justify-content': justify,
      'align-items': align,
      gap: `${gap}px`,
    });

    if (settings.margin) component.addStyle({ margin: settings.margin });
    if (settings.padding) component.addStyle({ padding: settings.padding });

    const bg = settings.background ?? null;
    const bgColor = bg?.color;
    const bgImage = bg?.image;
    if (bgColor) {
      component.addStyle({ 'background-color': bgColor });
    }
    if (bgImage) {
      component.addStyle({
        'background-image': `url(${bgImage})`,
        'background-size': 'cover',
        'background-position': 'center',
      });
    } else {
      component.addStyle({ 'background-image': '' });
    }
  }

  if (widgetType === 'column') {
    if (settings.width) component.addStyle({ width: settings.width });
    if (settings.min_height) component.addStyle({ 'min-height': `${settings.min_height}px` });
  }

  if (widgetType === 'heading') {
    if (settings.tag) component.set('tagName', settings.tag);
    if (typeof settings.title === 'string') component.components(settings.title);
    if (settings.color) {
      component.addStyle({ color: settings.color });
    } else {
      component.addStyle({ color: '' });
    }
  }

  if (widgetType === 'text-editor') {
    if (typeof settings.content === 'string') {
      component.components(settings.content);
    }
  }
};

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
  editor: any | null;
  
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
  setEditor: (editor: any | null) => void;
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
  editor: null,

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

    const findAndUpdate = (items: WidgetData[]): WidgetData | null => {
      for (const item of items) {
        if (item.id === id) {
          item.settings = { ...item.settings, ...settings };
          return item;
        }
        if (item.children) {
          const found = findAndUpdate(item.children);
          if (found) return found;
        }
      }
      return null;
    };

    const updatedWidget = findAndUpdate(newWidgets as WidgetData[]);
    set({ widgets: newWidgets });

    const editor = get().editor;
    if (editor && updatedWidget) {
      const wrapper = editor.DomComponents.getWrapper();
      const matches = wrapper.find(`[data-wp-composer-id="${id}"]`);
      const component = matches?.[0];
      if (component) {
        applyWidgetSettingsToComponent(component, updatedWidget.type, updatedWidget.settings, id);
      }
    }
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

  setEditor: (editor) => set({ editor }),
}));
