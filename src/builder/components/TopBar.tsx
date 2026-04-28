import React, { useState } from 'react';
import {
  Monitor,
  Tablet,
  Smartphone,
  Undo,
  Redo,
  Save,
  Eye,
  Settings,
  ChevronLeft,
  Share2,
  Play,
  Loader
} from 'lucide-react';
import { useBuilderStore } from '../../store/useBuilderStore';
import axios from 'axios';

declare global {
  interface Window {
    wpComposerData: {
      restUrl: string;
      nonce: string;
      postId: number;
      assetsUrl: string;
      builderCssUrl: string;
    };
  }
}

export const TopBar: React.FC = () => {
  const { previewMode, setPreviewMode, undo, redo, widgets } = useBuilderStore();
  const [isSaving, setIsSaving] = useState(false);

  const handlePublish = async () => {
    setIsSaving(true);
    const { restUrl, nonce, postId } = window.wpComposerData;

    try {
      await axios.post(
        `${restUrl}/builder/${postId}`,
        { data: widgets },
        { headers: { 'X-WP-Nonce': nonce, 'Content-Type': 'application/json' } }
      );
      alert('Published successfully!');
    } catch (err) {
      console.error('Failed to publish:', err);
      alert('Failed to publish. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePreview = async () => {
    setIsSaving(true);
    const { restUrl, nonce, postId } = window.wpComposerData;

    try {
      await axios.post(
        `${restUrl}/builder/${postId}`,
        { data: widgets },
        { headers: { 'X-WP-Nonce': nonce, 'Content-Type': 'application/json' } }
      );
      window.open(`/wp-composer-preview?post_id=${postId}`, '_blank');
    } catch (err) {
      console.error('Failed to preview:', err);
      alert('Failed to save for preview. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    const { postId } = window.wpComposerData;
    if (postId) {
      window.location.href = `/wp-admin/post.php?post=${postId}&action=edit`;
    } else {
      window.location.href = '/wp-admin/edit.php';
    }
  };

  return (
    <div className="h-14 bg-[#23282d] border-b border-black/10 flex items-center justify-between px-4 z-50 shadow-md">
      <div className="flex items-center gap-4">
        <button onClick={handleBack} className="p-2 text-gray-400 hover:text-white transition-colors">
          <ChevronLeft size={20} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white font-bold">W</div>
          <span className="text-white font-medium text-sm hidden sm:block">WP Composer</span>
        </div>
        <div className="h-6 w-px bg-white/10 mx-2" />
        <div className="flex gap-1">
          {[
            { id: 'desktop', icon: Monitor },
            { id: 'tablet', icon: Tablet },
            { id: 'mobile', icon: Smartphone }
          ].map(({ id, icon: Icon }) => (
            <button 
              key={id}
              onClick={() => setPreviewMode(id as any)}
              className={`p-2 rounded transition-colors ${
                previewMode === id 
                ? 'bg-blue-600 text-white' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex gap-1 mr-2">
          <button onClick={undo} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded transition-colors">
            <Undo size={16} />
          </button>
          <button onClick={redo} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded transition-colors">
            <Redo size={16} />
          </button>
        </div>
        <div className="h-6 w-px bg-white/10 mx-2" />
        
        <button
          onClick={handlePreview}
          disabled={isSaving}
          className="flex items-center gap-2 px-3 py-1.5 text-gray-300 hover:text-white hover:bg-white/5 rounded text-xs transition-colors font-medium disabled:opacity-50"
        >
          {isSaving ? <Loader size={14} className="animate-spin" /> : <Eye size={14} />}
          PREVIEW
        </button>

        <button
          onClick={handlePublish}
          disabled={isSaving}
          className="flex items-center gap-2 px-4 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600 text-xs font-bold transition-all shadow-sm disabled:opacity-50"
        >
          {isSaving ? <Loader size={14} className="animate-spin" /> : <Save size={14} />}
          PUBLISH
        </button>

        <div className="h-6 w-px bg-white/10 mx-2" />
        
        <button className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded transition-colors">
          <Settings size={18} />
        </button>
      </div>
    </div>
  );
};
