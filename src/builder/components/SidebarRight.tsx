import React from 'react';
import { useBuilderStore } from '../../store/useBuilderStore';
import { ControlRenderer } from '../../controls/ControlRenderer';
import { Settings, Layout, Palette, Zap, X, HelpCircle } from 'lucide-react';

export const SidebarRight: React.FC = () => {
  const { widgets, selectedWidgetId, updateWidget, config, selectWidget } = useBuilderStore();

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

  if (!selectedWidget) return null;

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col z-40 shadow-xl">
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

      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        {[
          { id: 'content', icon: Layout, label: 'Content' },
          { id: 'style', icon: Palette, label: 'Style' },
          { id: 'advanced', icon: Zap, label: 'Advanced' },
        ].map(tab => (
          <button
            key={tab.id}
            className={`flex-1 py-3 flex flex-col items-center gap-1 border-b-2 transition-all ${
              tab.id === 'content' 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            <tab.icon size={14} />
            <span className="text-[9px] font-bold uppercase tracking-wider">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-5 space-y-6 custom-scrollbar">
        {widgetConfig?.controls && Object.entries(widgetConfig.controls).map(([id, control]: [string, any]) => (
          <div key={id} className="group">
            <ControlRenderer
              type={control.type}
              label={control.label}
              options={control.options}
              value={selectedWidget.settings[id] ?? control.default}
              onChange={(value) => updateWidget(selectedWidgetId!, { [id]: value })}
            />
          </div>
        ))}

        {!widgetConfig?.controls && (
          <div className="py-10 text-center">
            <HelpCircle size={24} className="mx-auto text-gray-200 mb-2" />
            <p className="text-xs text-gray-400">No controls defined for this element.</p>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-center">
        <button className="text-[10px] font-bold text-blue-500 hover:text-blue-600 uppercase tracking-widest flex items-center gap-1 transition-colors">
          View Documentation
        </button>
      </div>
    </div>
  );
};
