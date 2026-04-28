import React, { useEffect, useMemo, useRef } from 'react';
import grapesjs from 'grapesjs';
import { useBuilderStore, applyWidgetSettingsToComponent, safeJsonParse, safeJsonStringify } from '../../store/useBuilderStore';

type WidgetNode = {
  id: string;
  type: string;
  settings: Record<string, any>;
  children: WidgetNode[];
};

const randomId = () => Math.random().toString(36).slice(2, 10);

const getDefaultsFromControls = (controls: Record<string, any> | undefined) => {
  const defaults: Record<string, any> = {};
  if (!controls) return defaults;

  Object.entries(controls).forEach(([id, control]) => {
    if (!control) return;
    if (control.type === 'section') {
      Object.entries(control.controls || {}).forEach(([childId, childControl]: [string, any]) => {
        if (childControl && typeof childControl.default !== 'undefined') {
          defaults[childId] = childControl.default;
        }
      });
      return;
    }
    if (typeof control.default !== 'undefined') {
      defaults[id] = control.default;
    }
  });

  return defaults;
};

const buildHtmlFromTemplate = (template: string, attrs: Record<string, string>, innerHtml: string) => {
  const parsed = new DOMParser().parseFromString(template || '<div></div>', 'text/html');
  const el = parsed.body.firstElementChild as HTMLElement | null;
  if (!el) return template;
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  el.innerHTML = innerHtml;
  return el.outerHTML;
};

const buildHtmlFromWidgets = (widgets: WidgetNode[], templatesByType: Record<string, string>) => {
  const renderNode = (node: WidgetNode): string => {
    const template = templatesByType[node.type] || `<div data-wp-composer-type="${node.type}"></div>`;
    const childrenHtml = (node.children || []).map(renderNode).join('');
    return buildHtmlFromTemplate(
      template,
      {
        'data-wp-composer-type': node.type,
        'data-wp-composer-id': node.id,
        'data-wp-composer-settings': safeJsonStringify(node.settings || {}),
      },
      childrenHtml
    );
  };

  return (widgets || []).map(renderNode).join('');
};

const iconToDashicon = (icon: string | undefined | null) => {
  const normalized = (icon || '').trim();
  if (!normalized) return 'dashicons-screenoptions';
  if (normalized.startsWith('dashicons-')) return normalized;

  const map: Record<string, string> = {
    layout: 'dashicons-layout',
    heading: 'dashicons-editor-textcolor',
    'editor-paragraph': 'dashicons-editor-paragraph',
    wordpress: 'dashicons-wordpress',
  };

  return map[normalized] || `dashicons-${normalized}`;
};

export const Canvas: React.FC = () => {
  const editorContainerRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<any | null>(null);
  const registeredRef = useRef(false);
  const hydratedRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);
  const templatesByTypeRef = useRef<Record<string, string>>({});
  const defaultsByTypeRef = useRef<Record<string, Record<string, any>>>({});
  const selectedWidgetIdRef = useRef<string | null>(null);

  const { config, widgets, setWidgets, selectWidget, selectedWidgetId, setEditor } = useBuilderStore();
  useEffect(() => {
    selectedWidgetIdRef.current = selectedWidgetId;
  }, [selectedWidgetId]);

  const templatesByType = useMemo(() => {
    const map: Record<string, string> = {};
    (config.widgets || []).forEach((w: any) => {
      if (w?.name) map[w.name] = w?.editor?.template || '';
    });
    return map;
  }, [config.widgets]);

  const categoriesById = useMemo(() => {
    const map: Record<string, any> = {};
    Object.entries(config.categories || {}).forEach(([id, cat]: [string, any]) => {
      map[id] = cat;
    });
    return map;
  }, [config.categories]);

  const scheduleSync = () => {
    if (!editorRef.current) return;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);

    syncTimerRef.current = window.setTimeout(() => {
      const editor = editorRef.current;
      const wrapper = editor.DomComponents.getWrapper();
      const rootModels = wrapper.components().models || [];

      const buildTree = (models: any[]): WidgetNode[] => {
        const out: WidgetNode[] = [];
        models.forEach((m: any) => {
          const attrs = m.getAttributes ? m.getAttributes() : {};
          const type = attrs?.['data-wp-composer-type'];
          if (!type) {
            const childModels = m.components ? m.components().models : [];
            out.push(...buildTree(childModels));
            return;
          }

          const id = attrs?.['data-wp-composer-id'] || randomId();
          if (!attrs?.['data-wp-composer-id']) {
            m.addAttributes({ 'data-wp-composer-id': id });
          }

          const settings = (safeJsonParse(attrs?.['data-wp-composer-settings']) as any) || {};
          const children = buildTree((m.components ? m.components().models : []) || []);
          out.push({ id, type, settings, children });
        });
        return out;
      };

      const nextWidgets = buildTree(rootModels);
      setWidgets(nextWidgets);

      const currentSelectedId = selectedWidgetIdRef.current;
      if (currentSelectedId) {
        const hasId = (nodes: WidgetNode[]): boolean => {
          for (const n of nodes) {
            if (n.id === currentSelectedId) return true;
            if (n.children && hasId(n.children)) return true;
          }
          return false;
        };
        if (!hasId(nextWidgets)) selectWidget(null);
      }
    }, 120);
  };

  useEffect(() => {
    if (!editorContainerRef.current) return;
    if (editorRef.current) return;

    const assetsUrl = (window as any)?.wpComposerData?.assetsUrl || '';
    const builderCssUrl = (window as any)?.wpComposerData?.builderCssUrl || (assetsUrl ? `${assetsUrl}index.css` : '');

    const editor = grapesjs.init({
      container: editorContainerRef.current,
      height: '100%',
      width: '100%',
      storageManager: false,
      panels: { defaults: [] },
      blockManager: {
        appendTo: '#wp-composer-gjs-blocks',
      },
      canvas: {
        styles: builderCssUrl ? [builderCssUrl] : [],
      },
    });

    editorRef.current = editor;
    setEditor(editor);

    editor.on('component:selected', (component: any) => {
      let current = component;
      let id: string | null = null;
      while (current && !id) {
        const attrs = current?.getAttributes?.() || {};
        id = attrs?.['data-wp-composer-id'] || null;
        current = current?.parent?.();
      }
      if (id) {
        selectWidget(id);
      } else {
        selectWidget(null);
      }
    });

    editor.on('component:deselected', () => {
      selectWidget(null);
    });

    editor.on('component:add', (component: any) => {
      const attrs = component?.getAttributes?.() || {};
      const type = attrs?.['data-wp-composer-type'];
      if (!type) return;

      const id = attrs?.['data-wp-composer-id'] || randomId();
      const settingsAttr = attrs?.['data-wp-composer-settings'];
      const settings =
        (safeJsonParse(settingsAttr) as any) ??
        defaultsByTypeRef.current[type] ??
        {};

      applyWidgetSettingsToComponent(component, type, settings, id);
      scheduleSync();
    });

    editor.on('component:remove', scheduleSync);
    editor.on('component:move', scheduleSync);
    editor.on('component:update', scheduleSync);
    editor.on('component:drag:end', scheduleSync);

    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
      try {
        editor.destroy();
      } finally {
        editorRef.current = null;
        setEditor(null);
      }
    };
  }, []);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (registeredRef.current) return;
    if (!config.widgets || config.widgets.length === 0) return;

    templatesByTypeRef.current = templatesByType;

    (config.widgets || []).forEach((widget: any) => {
      const widgetType = widget?.name;
      if (!widgetType) return;

      defaultsByTypeRef.current[widgetType] = getDefaultsFromControls(widget.controls);

      editor.DomComponents.addType(widgetType, {
        isComponent: (el: HTMLElement) => el.getAttribute('data-wp-composer-type') === widgetType,
        model: {
          defaults: {
            ...(widget?.editor?.rules || {}),
            attributes: {
              'data-wp-composer-type': widgetType,
            },
          },
        },
      });

      const categoryId = Array.isArray(widget.categories) ? widget.categories[0] : null;
      const categoryTitle = categoryId && categoriesById[categoryId]?.title ? categoriesById[categoryId].title : 'Widgets';

      const template = widget?.editor?.template || `<div data-wp-composer-type="${widgetType}"></div>`;
      const defaults = defaultsByTypeRef.current[widgetType] || {};
      const content = buildHtmlFromTemplate(
        template,
        {
          'data-wp-composer-type': widgetType,
          'data-wp-composer-id': randomId(),
          'data-wp-composer-settings': safeJsonStringify(defaults),
        },
        ''
      );

      editor.BlockManager.add(widgetType, {
        label: widget.title || widgetType,
        category: categoryTitle,
        media: `<span class="dashicons ${iconToDashicon(widget.icon)}"></span>`,
        content,
      });
    });

    registeredRef.current = true;
  }, [config.widgets, templatesByType, categoriesById]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (!registeredRef.current) return;
    if (hydratedRef.current) return;

    const html = buildHtmlFromWidgets((widgets as any) || [], templatesByTypeRef.current);
    editor.setComponents(html || '<div></div>');

    const wrapper = editor.DomComponents.getWrapper();
    const all = wrapper.find('[data-wp-composer-type]');
    all.forEach((component: any) => {
      const attrs = component?.getAttributes?.() || {};
      const type = attrs?.['data-wp-composer-type'];
      const id = attrs?.['data-wp-composer-id'] || randomId();
      const settings = (safeJsonParse(attrs?.['data-wp-composer-settings']) as any) || defaultsByTypeRef.current[type] || {};
      applyWidgetSettingsToComponent(component, type, settings, id);
    });

    hydratedRef.current = true;
    scheduleSync();
  }, [widgets, config.widgets]);

  return <div className="h-full w-full" ref={editorContainerRef} />;
};
