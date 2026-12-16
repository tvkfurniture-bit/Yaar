import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './app/App';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Failed to find root DOM element (#root) in document.');
}

const root = createRoot(container);

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
