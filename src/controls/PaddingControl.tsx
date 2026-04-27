import React from 'react';
import { BaseControlProps } from './BaseControlProps';

export const PaddingControl: React.FC<BaseControlProps> = ({ label, value, onChange }) => {
  const [linked, setLinked] = React.useState(true);
  const [paddingValues, setPaddingValues] = React.useState({
    top: '',
    right: '',
    bottom: '',
    left: '',
  });

  React.useEffect(() => {
    if (typeof value === 'string') {
      const parts = value.split(' ').filter(p => p !== '');
      if (parts.length === 1) {
        setPaddingValues({ top: parts[0], right: parts[0], bottom: parts[0], left: parts[0] });
        setLinked(true);
      } else if (parts.length === 4) {
        setPaddingValues({ top: parts[0], right: parts[1], bottom: parts[2], left: parts[3] });
        setLinked(false);
      }
    } else {
      setPaddingValues({ top: '', right: '', bottom: '', left: '' });
    }
  }, [value]);

  const handleChange = (side: 'top' | 'right' | 'bottom' | 'left', val: string) => {
    const newValues = { ...paddingValues, [side]: val };
    if (linked) {
      const allSame = val;
      setPaddingValues({ top: allSame, right: allSame, bottom: allSame, left: allSame });
      onChange(allSame === '' ? '' : `${allSame}px`);
    } else {
      setPaddingValues(newValues);
      const { top, right, bottom, left } = newValues;
      onChange(`${top || '0'}px ${right || '0'}px ${bottom || '0'}px ${left || '0'}px`);
    }
  };

  const handleLinkToggle = () => {
    const newLinked = !linked;
    setLinked(newLinked);
    if (newLinked) {
      const allSame = paddingValues.top;
      setPaddingValues({ top: allSame, right: allSame, bottom: allSame, left: allSame });
      onChange(allSame === '' ? '' : `${allSame}px`);
    } else {
      const { top, right, bottom, left } = paddingValues;
      onChange(`${top || '0'}px ${right || '0'}px ${bottom || '0'}px ${left || '0'}px`);
    }
  };

  const inputClass = "w-full px-1 py-2 text-center bg-white border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-blue-500";
  const labelClass = "text-[10px] text-gray-400 uppercase mt-1";

  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-gray-700 flex items-center justify-between">
        {label}
        <span className="text-gray-400 text-[10px]">px</span>
      </label>
      <div className="flex items-end gap-1">
        <div className="flex-1 grid grid-cols-4 gap-1">
          <div className="flex flex-col items-center">
            <input type="number" className={inputClass} value={paddingValues.top} onChange={(e) => handleChange('top', e.target.value)} />
            <span className={labelClass}>Top</span>
          </div>
          <div className="flex flex-col items-center">
            <input type="number" className={inputClass} value={paddingValues.right} onChange={(e) => handleChange('right', e.target.value)} />
            <span className={labelClass}>Right</span>
          </div>
          <div className="flex flex-col items-center">
            <input type="number" className={inputClass} value={paddingValues.bottom} onChange={(e) => handleChange('bottom', e.target.value)} />
            <span className={labelClass}>Bottom</span>
          </div>
          <div className="flex flex-col items-center">
            <input type="number" className={inputClass} value={paddingValues.left} onChange={(e) => handleChange('left', e.target.value)} />
            <span className={labelClass}>Left</span>
          </div>
        </div>
        <button 
          onClick={handleLinkToggle}
          className={`p-2 border border-gray-300 rounded-md text-gray-500 hover:border-blue-500 hover:text-blue-500 transition-colors ${linked ? 'bg-blue-50 text-blue-500' : ''}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-link"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.54-7.54l-1.17 1.17"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.54 7.54l1.17-1.17"/></svg>
        </button>
      </div>
    </div>
  );
};