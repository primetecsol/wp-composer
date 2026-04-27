import React from 'react';
import { useBuilderStore } from '../../store/useBuilderStore';
import { Plus, GripVertical, Settings, Copy, Trash2, Edit2, ArrowLeftRight } from 'lucide-react';

interface WidgetProps {
  widget: any;
  depth: number;
}

const parseWidth = (width: string | undefined): number => {
  if (!width) return 0;
  if (width.includes('/')) {
    const [num, den] = width.split('/').map(Number);
    return den ? num / den : 0;
  }
  if (width.includes('%')) {
    return parseFloat(width) / 100;
  }
  return 0;
};

const widthToFraction = (width: string | undefined): string => {
  if (!width) return '1/1';
  if (width.includes('/')) return width;
  if (width.includes('%')) {
    const pct = parseFloat(width);
    if (pct >= 49.5 && pct <= 50.5) return '1/2';
    if (pct >= 32.5 && pct <= 34) return '1/3';
    if (pct >= 24.5 && pct <= 26) return '1/4';
    if (pct >= 64.5 && pct <= 66) return '2/3';
    if (pct >= 74.5 && pct <= 76) return '3/4';
  }
  return '1/1';
};

const fractionToPercent = (fraction: string): number => {
  if (fraction.includes('/')) {
    const [num, den] = fraction.split('/').map(Number);
    return den ? (num / den) * 100 : 100;
  }
  if (fraction.includes('%')) {
    return parseFloat(fraction);
  }
  return 100;
};

const ColumnResizer: React.FC<{
  columnIndex: number;
  rowColumns: any[];
  onResize: (columnIndex: number, newWidth: string) => void;
}> = ({ columnIndex, rowColumns, onResize }) => {
  const [isDragging, setIsDragging] = React.useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);

    const startX = e.clientX;
    const currentCol = rowColumns[columnIndex];
    const nextCol = rowColumns[columnIndex + 1];
    const currentWidth = parseWidth(currentCol.settings?.width) || (1 / rowColumns.length);
    const nextWidth = parseWidth(nextCol?.settings?.width) || (1 / rowColumns.length);
    const totalWidth = currentWidth + nextWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const containerWidth = document.querySelector('.wp-composer-row-container')?.clientWidth || 1;
      const deltaRatio = deltaX / containerWidth;

      const newCurrentRatio = Math.max(0.1, Math.min(totalWidth - 0.1, currentWidth + deltaRatio));
      const newNextRatio = totalWidth - newCurrentRatio;

      const currentFr = `${Math.round(newCurrentRatio * 100)}%`;
      const nextFr = `${Math.round(newNextRatio * 100)}%`;

      onResize(columnIndex, currentFr);
      if (nextCol) {
        onResize(columnIndex + 1, nextFr);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div
      className={`absolute top-0 right-0 w-2 h-full cursor-col-resize z-20 group-hover:bg-blue-500/30 transition-colors ${isDragging ? 'bg-blue-500/50' : ''}`}
      onMouseDown={handleMouseDown}
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-6 bg-gray-300 group-hover:bg-blue-500 rounded-full" />
    </div>
  );
};

const WidgetRenderer: React.FC<WidgetProps> = ({ widget, depth }) => {
  const { selectWidget, selectedWidgetId, deleteWidget, addWidget, updateWidget, findParentId, getWidgetIndex, duplicateWidget } = useBuilderStore();
  const [dropPosition, setDropPosition] = React.useState<'above' | 'below' | 'inside' | null>(null);
  const isSelected = selectedWidgetId === widget.id;

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectWidget(widget.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const rect = e.currentTarget.getBoundingClientRect();
    const relativeY = e.clientY - rect.top;
    const threshold = rect.height * 0.2;

    const canAcceptChildren = ['section', 'row', 'column'].includes(widget.type);

    if (relativeY < threshold) {
      setDropPosition('above');
    } else if (relativeY > rect.height - threshold) {
      setDropPosition('below');
    } else if (canAcceptChildren) {
      setDropPosition('inside');
    } else {
      setDropPosition(relativeY < rect.height / 2 ? 'above' : 'below');
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDropPosition(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const currentDropPos = dropPosition;
    setDropPosition(null);

    const widgetType = e.dataTransfer.getData('widgetType');
    if (!widgetType) return;

    if (currentDropPos === 'inside') {
      addWidget(widget.id, {
        id: Math.random().toString(36).substr(2, 9),
        type: widgetType,
        settings: {},
        children: []
      });
    } else if (currentDropPos === 'above' || currentDropPos === 'below') {
      const parentId = findParentId(widget.id);
      const currentIndex = getWidgetIndex(widget.id);
      const targetIndex = currentDropPos === 'above' ? currentIndex : currentIndex + 1;

      addWidget(parentId, {
        id: Math.random().toString(36).substr(2, 9),
        type: widgetType,
        settings: {},
        children: []
      }, targetIndex);
    }
  };

  const handleColumnResize = (columnIndex: number, newWidth: string) => {
    const columns = widget.children;
    if (columns && columns[columnIndex]) {
      updateWidget(columns[columnIndex].id, { ...columns[columnIndex].settings, width: newWidth });
    }
  };

  const renderContent = () => {
    if (widget.type === 'section') {
      return (
        <div className="w-full space-y-2">
          {widget.children?.length > 0 ? (
            widget.children.map((child: any) => (
              <WidgetRenderer key={child.id} widget={child} depth={depth + 1} />
            ))
          ) : (
            <div className="border-2 border-dashed border-gray-200 rounded p-4 text-center text-xs text-gray-400">
              Empty Section - Drag elements or Rows here
            </div>
          )}
        </div>
      );
    }

    if (widget.type === 'row') {
      const settings = widget.settings || {};
      const columns = widget.children || [];
      const hasExplicitWidths = columns.length > 0 && columns.every((c: any) => c.settings?.width);

      const columnCount = columns.length || 1;
      const autoWidth = hasExplicitWidths
        ? columns.map((c: any) => c.settings?.width || '100%')
        : Array(columnCount).fill(`${Math.round(100 / columnCount)}%`);

      return (
        <div className="wp-composer-row-container relative">
          <div
            className="w-full border border-dashed border-blue-200 p-2 rounded bg-blue-50/10 flex flex-nowrap"
            style={{
              flexDirection: settings.direction || 'row',
              justifyContent: settings.justify || 'flex-start',
              alignItems: settings.align || 'stretch',
              gap: `${settings.gap || 20}px`,
              minHeight: '50px',
            }}
          >
            {columns.length > 0 ? (
              columns.map((child: any, idx: number) => (
                <div key={child.id} className="relative flex-none" style={{ width: autoWidth[idx] }}>
                  <WidgetRenderer widget={child} depth={depth + 1} />
                  {idx < columns.length - 1 && (
                    <ColumnResizer
                      columnIndex={idx}
                      rowColumns={columns}
                      onResize={handleColumnResize}
                    />
                  )}
                </div>
              ))
            ) : (
              <div className="flex-1 flex items-center justify-center text-[10px] text-blue-300 uppercase tracking-widest font-bold">
                Empty Row
              </div>
            )}
          </div>
        </div>
      );
    }

    if (widget.type === 'column') {
      const width = widget.settings?.width || '100%';
      const fraction = widthToFraction(width);
      return (
        <div
          className="min-h-[50px] border border-dashed border-gray-100 p-2 space-y-2 flex flex-col"
        >
          <div className="absolute top-1 left-1 bg-blue-500/80 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
            {fraction}
          </div>
          {widget.children?.length > 0 ? (
            widget.children.map((child: any) => (
              <WidgetRenderer key={child.id} widget={child} depth={depth + 1} />
            ))
          ) : (
            <div className="h-full flex items-center justify-center text-[10px] text-gray-300">
              Empty Column
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="bg-white border border-gray-200 p-3 rounded shadow-sm flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-50 rounded flex items-center justify-center text-blue-500">
          <Settings size={14} />
        </div>
        <div>
          <div className="text-xs font-bold text-gray-700">{widget.type.toUpperCase()}</div>
          <div className="text-[10px] text-gray-400">{widget.settings?.title || 'No content'}</div>
        </div>
      </div>
    );
  };

  const getWidgetStyles = () => {
    let styles = '';

    if (widget.type === 'section') {
      styles = `relative mb-6 border-t-4 border-t-gray-200 bg-gray-50/30 p-4 ${isSelected ? 'ring-2 ring-blue-500' : 'hover:bg-gray-50'}`;
    } else if (widget.type === 'column') {
      styles = `relative bg-white border border-gray-200 h-full ${isSelected ? 'ring-2 ring-blue-500' : ''}`;
    } else if (widget.type === 'row') {
      styles = `relative group ${isSelected ? 'ring-2 ring-blue-500' : ''}`;
    } else {
      styles = `relative group ${isSelected ? 'ring-2 ring-blue-500' : ''}`;
    }

    if (dropPosition === 'inside') {
      styles += ' ring-2 ring-blue-400 ring-inset bg-blue-50/20';
    }

    return styles;
  };

  return (
    <div
      className={getWidgetStyles()}
      onClick={handleSelect}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {dropPosition === 'above' && (
        <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 z-50 rounded-full -translate-y-1/2" />
      )}
      {dropPosition === 'below' && (
        <div className="absolute bottom-0 left-0 w-full h-1 bg-blue-500 z-50 rounded-full translate-y-1/2" />
      )}
      <div className={`absolute -top-7 right-0 flex items-center bg-blue-500 rounded-t overflow-hidden transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0'}`}>
        <button className="p-1.5 text-white hover:bg-blue-600 border-r border-blue-400">
          <GripVertical size={12} />
        </button>
        <button className="p-1.5 text-white hover:bg-blue-600 border-r border-blue-400">
          <Edit2 size={12} />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            duplicateWidget(widget.id);
          }}
          className="p-1.5 text-white hover:bg-blue-600 border-r border-blue-400"
        >
          <Copy size={12} />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteWidget(widget.id);
          }}
          className="p-1.5 text-white hover:bg-red-600"
        >
          <Trash2 size={12} />
        </button>
      </div>

      {isSelected && (
        <div className="absolute -top-7 left-0 bg-blue-500 text-white text-[10px] font-bold px-2 py-1 rounded-t uppercase tracking-wider">
          {widget.type}
        </div>
      )}

      {renderContent()}
    </div>
  );
};

export const Canvas: React.FC = () => {
  const { widgets, addWidget, selectWidget } = useBuilderStore();
  const [isDragOver, setIsDragOver] = React.useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const widgetType = e.dataTransfer.getData('widgetType');
    
    // Only allow dropping sections on the main canvas
    if (widgetType === 'section') {
      addWidget(null, {
        id: Math.random().toString(36).substr(2, 9),
        type: 'section',
        settings: {},
        children: []
      });
    }
  };

  return (
    <div 
      className={`min-h-full w-full bg-[#f1f1f1] p-10 transition-colors ${isDragOver ? 'bg-blue-50/50' : ''}`}
      onClick={() => selectWidget(null)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="max-w-5xl mx-auto">
        {widgets.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-20 flex flex-col items-center justify-center text-gray-400">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mb-6">
              <Plus size={32} />
            </div>
            <h2 className="text-xl font-bold text-gray-700 mb-2">Start Building Your Page</h2>
            <p className="text-sm mb-8">Add a section to start building your page.</p>
            <button 
              onClick={() => addWidget(null, {
                id: Math.random().toString(36).substr(2, 9),
                type: 'section',
                settings: {},
                children: []
              })}
              className="px-6 py-2 bg-blue-500 text-white rounded font-bold hover:bg-blue-600 transition-colors shadow-md flex items-center gap-2"
            >
              <Plus size={18} />
              ADD SECTION
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {widgets.map((widget) => (
              <WidgetRenderer key={widget.id} widget={widget} depth={0} />
            ))}
            
            <div className="flex justify-center pt-4">
              <button 
                onClick={() => addWidget(null, {
                  id: Math.random().toString(36).substr(2, 9),
                  type: 'section',
                  settings: {},
                  children: []
                })}
                className="group flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded text-gray-400 hover:text-blue-500 hover:border-blue-500 transition-all shadow-sm"
              >
                <Plus size={16} className="group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold uppercase tracking-wider">Add New Section</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
