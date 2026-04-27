import React from 'react';
import { BaseControlProps } from './BaseControlProps';

export const NumberControl: React.FC<BaseControlProps> = ({ label, value, onChange }) => (
  <div className="space-y-1">
    <label className="text-xs font-medium text-gray-700">{label}</label>
    <input 
      type="number" 
      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
    />
  </div>
);