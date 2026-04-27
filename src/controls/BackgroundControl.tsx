import React from 'react';
import { BaseControlProps } from './BaseControlProps';
import { ColorControl } from './ColorControl'; // Assuming ColorControl is already split
import { ImageControl } from './ImageControl'; // Assuming ImageControl is already split

export const BackgroundControl: React.FC<BaseControlProps> = ({ label, value, onChange }) => {
  const [activeTab, setActiveTab] = React.useState('color'); // 'color', 'gradient', 'image'

  return (
    <div className="space-y-2">
      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{label}</label>
      <div className="flex bg-gray-50 rounded p-1 border border-gray-100">
        {['color', 'gradient', 'image'].map(tab => (
          <button
            key={tab}
            className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition-colors ${
              activeTab === tab
                ? 'bg-white shadow-sm text-blue-600'
                : 'text-gray-400 hover:text-gray-600'
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="pt-2">
        {activeTab === 'color' && (
          <ColorControl label="Background Color" value={value?.color} onChange={(val) => onChange({ ...value, color: val })} />
        )}
        {activeTab === 'gradient' && (
          <div className="text-[10px] font-medium text-gray-400 py-4 text-center border border-dashed border-gray-200 rounded">
            Gradient controls coming soon...
          </div>
        )}
        {activeTab === 'image' && (
          <ImageControl label="Background Image" value={value?.image} onChange={(val) => onChange({ ...value, image: val })} />
        )}
      </div>
    </div>
  );
};