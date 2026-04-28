import React, { useEffect } from 'react';
import { SidebarLeft } from './components/SidebarLeft';
import { Canvas } from './components/Canvas';
import { TopBar } from './components/TopBar';
import { useBuilderStore } from '../store/useBuilderStore';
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

export const BuilderApp: React.FC = () => {
  const { previewMode, setConfig, setWidgets } = useBuilderStore();

  useEffect(() => {
    const fetchData = async () => {
      const { restUrl, nonce, postId } = window.wpComposerData;
      
      try {
        // Fetch config
        const configRes = await axios.get(`${restUrl}/builder/config`, {
          headers: { 'X-WP-Nonce': nonce }
        });
        setConfig(configRes.data);

        // Fetch post data
        if (postId) {
          const postRes = await axios.get(`${restUrl}/builder/${postId}`, {
            headers: { 'X-WP-Nonce': nonce }
          });
          if (postRes.data.data) {
            setWidgets(postRes.data.data);
          }
        }
      } catch (err) {
        console.error('Failed to fetch builder data:', err);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-100 overflow-hidden font-sans text-gray-900">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <SidebarLeft />
        <main className="flex-1 overflow-hidden bg-gray-100">
          <div className={`bg-white shadow-xl transition-all duration-300 h-full ${
            previewMode === 'mobile' ? 'w-[375px] mx-auto' :
            previewMode === 'tablet' ? 'w-[768px] mx-auto' : 'w-full'
          }`}>
            <Canvas />
          </div>
        </main>
      </div>
    </div>
  );
};
