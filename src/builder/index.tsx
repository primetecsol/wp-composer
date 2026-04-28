import React from 'react';
import ReactDOM from 'react-dom/client';
import { BuilderApp } from './BuilderApp';
import 'grapesjs/dist/css/grapes.min.css';

const rootElement = document.getElementById('wp-composer-builder-root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <BuilderApp />
    </React.StrictMode>
  );
}
