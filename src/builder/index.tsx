import React from 'react';
import ReactDOM from 'react-dom/client';
import { BuilderApp } from './BuilderApp';

const rootElement = document.getElementById('wp-composer-builder-root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <BuilderApp />
    </React.StrictMode>
  );
}
