import React from 'react';
import { BaseControlProps } from './BaseControlProps';

export const ColorControl: React.FC<BaseControlProps> = ({ label, value, onChange }) => (
  <div className="space-y-1">
    <label className="text-xs font-medium text-gray-700">{label}</label>
    <div className="flex items-center gap-2">
      <input 
        type="color" 
        className="w-8 h-8 p-0 border-0 bg-transparent cursor-pointer"
        value={value || '#000000'}
        onChange={(e) => onChange(e.target.value)}
      />
      <input 
        type="text" 
        className="flex-1 px-3 py-1 bg-white border border-gray-300 rounded-md text-xs"
        value={value || '#000000'}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  </div>
);