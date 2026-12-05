import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Home from './assets/pages/home';
// import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* <App /> */}
    <Home />
  </StrictMode>,
);
