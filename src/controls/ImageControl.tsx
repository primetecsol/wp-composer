import React from 'react';
import { BaseControlProps } from './BaseControlProps';
import { Plus, Image as ImageIcon, Database, Sparkles, Monitor } from 'lucide-react';

export const ImageControl: React.FC<BaseControlProps> = ({ label, value, onChange }) => {
  const handleSelectImage = () => {
    const wp = (window as any).wp;
    if (!wp || !wp.media) return;

    const frame = wp.media({
      title: 'Select or Upload Image',
      button: {
        text: 'Use this image',
      },
      multiple: false,
    });

    frame.on('select', () => {
      const attachment = frame.state().get('selection').first().toJSON();
      onChange(attachment.url);
    });

    frame.open();
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{label}</label>
          <Monitor size={10} className="text-gray-400" />
        </div>
        <Sparkles size={12} className="text-magenta-500 text-pink-500" />
      </div>
      
      <div 
        className="relative aspect-video bg-[#b0b4b8] rounded-sm overflow-hidden group cursor-pointer transition-all"
        onClick={handleSelectImage}
      >
        {value ? (
          <img src={value} alt="Selected" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400/50">
            <div className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center">
              <Plus size={20} strokeWidth={3} />
            </div>
          </div>
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
           {/* We could add an icon here if needed, but the prompt emphasizes the text in the bar */}
        </div>

        {/* Bottom Bar - Only visible on hover as per request "show select image text when hover only" */}
        <div className="absolute bottom-0 left-0 w-full flex items-stretch h-8 bg-[#1c1c1c] translate-y-full group-hover:translate-y-0 transition-transform duration-200">
          <div className="flex-1 flex items-center justify-center border-r border-white/10">
            <span className="text-[11px] font-bold text-white tracking-tight">Choose Image</span>
          </div>
          <div className="w-9 flex items-center justify-center hover:bg-white/10 transition-colors">
            <Database size={14} className="text-white/70" />
          </div>
        </div>
      </div>
    </div>
  );
};
