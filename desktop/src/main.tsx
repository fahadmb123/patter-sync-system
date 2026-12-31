import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import {
  convertUnicodeToIsfocKarthika,
  registerMlttKarthikaConverter,
} from './utils/mlttKarthikaConverter';
import './styles/index.css';

registerMlttKarthikaConverter(convertUnicodeToIsfocKarthika);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
