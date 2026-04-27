import React, { useState, useEffect } from 'react';
import {
  Search,
  Layout,
  Type,
  Image as ImageIcon,
  Square,
  MousePointer2,
  Plus,
  Grid,
  Settings,
  X,
  Palette,
  Zap,
  HelpCircle,
  ChevronRight
} from 'lucide-react';
import { useBuilderStore } from '../../store/useBuilderStore';
import { ControlRenderer } from '../../controls/ControlRenderer';

const ICON_MAP: Record<string, any> = {
  layout: Layout,
  type: Type,
  image: ImageIcon,
  square: Square,
  button: MousePointer2,
  plus: Plus,
  heading: Type,
  'editor-paragraph': Type,
};

const ControlSection: React.FC<{
  id: string;
  label: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}> = ({ label, isOpen, onToggle, children }) => {
  return (
    <div className="border-b border-gray-100 last:border-0">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors group"
      >
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest group-hover:text-blue-500 transition-colors">
          {label}
        </span>
        <ChevronRight
          size={12}
          className={`text-gray-300 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
        />
      </button>
      {isOpen && (
        <div className="px-4 pb-4 space-y-4">
          {children}
        </div>
      )}
    </div>
  );
};

export const SidebarLeft: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('widgets');
  const [settingsTab, setSettingsTab] = useState('content');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleSection = (id: string) => {
    setOpenSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const { config, selectedWidgetId, widgets, updateWidget, selectWidget } = useBuilderStore();

  useEffect(() => {
    if (selectedWidgetId) {
      setActiveTab('settings');
      setSettingsTab('content');
    }
  }, [selectedWidgetId]);

  const findWidget = (items: any[]): any => {
    for (const item of items) {
      if (item.id === selectedWidgetId) return item;
      if (item.children) {
        const found = findWidget(item.children);
        if (found) return found;
      }
    }
    return null;
  };

  const selectedWidget = findWidget(widgets);
  const widgetConfig = selectedWidget ? config.widgets.find(w => w.name === selectedWidget.type) : null;

  const categories = Object.entries(config.categories).map(([id, cat]: [string, any]) => ({
    id,
    title: cat.title,
    icon: ICON_MAP[cat.icon] || Plus
  }));

  const widgetIcons = config.widgets.map(w => ({
    ...w,
    icon: ICON_MAP[w.icon] || Plus
  }));

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col z-40 shadow-xl">
      <div className="flex border-b border-gray-100 bg-gray-50/50">
        <button
          onClick={() => setActiveTab('widgets')}
          className={`flex-1 py-2.5 flex flex-col items-center gap-0.5 border-b-2 transition-all ${
            activeTab === 'widgets'
            ? 'border-blue-500 text-blue-600 bg-white'
            : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100/50'
          }`}
        >
          <Grid size={14} />
          <span className="text-[9px] font-bold uppercase tracking-widest">Widgets</span>
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-2.5 flex flex-col items-center gap-0.5 border-b-2 transition-all ${
            activeTab === 'settings'
            ? 'border-blue-500 text-blue-600 bg-white'
            : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100/50'
          }`}
        >
          <Settings size={14} />
          <span className="text-[9px] font-bold uppercase tracking-widest">Settings</span>
        </button>
      </div>

      {activeTab === 'widgets' ? (
        <>
          <div className="p-3 bg-white border-b border-gray-100">
            <div className="relative group">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-blue-500 transition-colors" size={12} />
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-100 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-auto custom-scrollbar">
            {categories.map(category => (
              <div key={category.id} className="mb-1">
                <div className="px-3 py-1.5 bg-gray-50/50 border-y border-gray-100 flex items-center justify-between group cursor-pointer">
                  <h3 className="text-[9px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <category.icon size={10} className="text-gray-300" />
                    {category.title}
                  </h3>
                  <Plus size={10} className="text-gray-300 group-hover:text-blue-500" />
                </div>
                <div className="p-2 grid grid-cols-3 gap-2">
                  {widgetIcons
                    .filter(w => w.categories.includes(category.id))
                    .filter(w => w.title.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map(widget => (
                    <div
                      key={widget.name}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('widgetType', widget.name);
                      }}
                      className="flex flex-col items-center justify-center aspect-square p-1.5 bg-white border border-gray-100 rounded hover:border-blue-500 hover:shadow-md hover:-translate-y-0.5 cursor-grab active:cursor-grabbing transition-all group"
                    >
                      <div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors mb-1">
                        <widget.icon size={16} />
                      </div>
                      <span className="text-[9px] text-gray-500 group-hover:text-gray-900 font-medium text-center leading-tight">{widget.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
              <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Sync Active</span>
            </div>
          </div>
        </>
      ) : (
        <>
          {selectedWidget ? (
            <>
              <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center text-white">
                    <Settings size={12} />
                  </div>
                  <span className="text-[10px] font-bold text-gray-700 uppercase tracking-widest">
                    {selectedWidget.type} Settings
                  </span>
                </div>
                <button
                  onClick={() => selectWidget(null)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex border-b border-gray-100">
                {[
                  { id: 'content', icon: Layout, label: 'Content' },
                  { id: 'style', icon: Palette, label: 'Style' },
                  { id: 'advanced', icon: Zap, label: 'Advanced' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setSettingsTab(tab.id)}
                    className={`flex-1 py-2.5 flex flex-col items-center gap-0.5 border-b-2 transition-all text-[9px] font-bold uppercase tracking-wider ${
                      tab.id === settingsTab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    <tab.icon size={12} />
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-auto custom-scrollbar">
                {widgetConfig?.controls && (
                  <div className="divide-y divide-gray-100">
                    {Object.entries(widgetConfig.controls)
                      .filter(([_, control]: [string, any]) => {
                        // If it's a section, check its tab
                        if (control.type === 'section') {
                          return control.tab === settingsTab;
                        }
                        // If it's a top-level control, default to 'content' tab
                        return settingsTab === 'content';
                      })
                      .map(([id, control]: [string, any]) => {
                        if (control.type === 'section') {
                          return (
                            <ControlSection
                              key={id}
                              id={id}
                              label={control.label}
                              isOpen={openSections[id] !== false}
                              onToggle={() => toggleSection(id)}
                            >
                              {Object.entries(control.controls || {}).map(([childId, childControl]: [string, any]) => (
                                <div key={childId} className="group">
                                  <ControlRenderer
                                    type={childControl.type}
                                    label={childControl.label}
                                    options={childControl.options}
                                    value={selectedWidget.settings[childId] ?? childControl.default}
                                    onChange={(value) => updateWidget(selectedWidgetId!, { [childId]: value })}
                                  />
                                </div>
                              ))}
                            </ControlSection>
                          );
                        }

                        return (
                          <div key={id} className="p-4 group border-b border-gray-100 last:border-0">
                            <ControlRenderer
                              type={control.type}
                              label={control.label}
                              options={control.options}
                              value={selectedWidget.settings[id] ?? control.default}
                              onChange={(value) => updateWidget(selectedWidgetId!, { [id]: value })}
                            />
                          </div>
                        );
                      })}
                  </div>
                )}

                {!widgetConfig?.controls && (
                  <div className="py-10 text-center">
                    <HelpCircle size={24} className="mx-auto text-gray-200 mb-2" />
                    <p className="text-xs text-gray-400">No controls defined for this element.</p>
                  </div>
                )}
              </div>

              <div className="p-3 border-t border-gray-100 bg-gray-50">
                <button className="w-full text-[10px] font-bold text-blue-500 hover:text-blue-600 uppercase tracking-widest flex items-center justify-center gap-1 transition-colors">
                  View Documentation
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-300 mb-4">
                <Settings size={28} />
              </div>
              <h3 className="text-sm font-bold text-gray-500 mb-2">No Widget Selected</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Select a widget on the canvas to edit its settings here.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};