import React from 'react';
import { BaseControlProps } from './BaseControlProps';

export const SelectControl: React.FC<BaseControlProps & { options: Record<string, string> }> = ({ label, value, onChange, options }) => (
  <div className="space-y-1">
    <label className="text-xs font-medium text-gray-700">{label}</label>
    <select 
      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
    >
      {Object.entries(options || {}).map(([val, label]) => (
        <option key={val} value={val}>{label}</option>
      ))}
    </select>
  </div>
);