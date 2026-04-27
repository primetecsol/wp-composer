import React from 'react';
import { TextControl } from './TextControl';
import { SelectControl } from './SelectControl';
import { ColorControl } from './ColorControl';
import { NumberControl } from './NumberControl';
import { MarginControl } from './MarginControl';
import { PaddingControl } from './PaddingControl';
import { ImageControl } from './ImageControl';
import { BackgroundControl } from './BackgroundControl';
import { BaseControlProps } from './BaseControlProps';

interface ControlProps extends BaseControlProps {
  type: string;
  options?: Record<string, string>;
}

export const ControlRenderer: React.FC<ControlProps> = (props) => {
  switch (props.type) {
    case 'text':
      return <TextControl {...props} />;
    case 'number':
      return <NumberControl {...props} />;
    case 'select':
      return <SelectControl {...props} options={props.options || {}} />;
    case 'color':
      return <ColorControl {...props} />;
    case 'margin':
      return <MarginControl {...props} />;
    case 'padding':
      return <PaddingControl {...props} />;
    case 'image':
      return <ImageControl {...props} />;
    case 'background':
      return <BackgroundControl {...props} />;
    default:
      return (
        <div className="text-xs text-red-500 italic">
          Unknown control type: {props.type}
        </div>
      );
  }
};
