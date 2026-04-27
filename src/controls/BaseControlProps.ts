import React from 'react';

export interface BaseControlProps {
  label: string;
  value: any;
  onChange: (value: any) => void;
  description?: string;
}