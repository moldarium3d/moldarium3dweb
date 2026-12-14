import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import Entrar from './assets/pages/Entrar';
import Home from './assets/pages/home';
import Cadastro from './assets/pages/login';
import UserRoute from './assets/pages/user/UserRoute';
// import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#9b83ff',
          colorBgBase: '#0b0a10',
          colorTextBase: '#f2eff8',
          colorBorder: '#353140',
          borderRadius: 12,
          fontFamily: "'Segoe UI', Arial, sans-serif",
        },
      }}
    >
      <HashRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Entrar />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/conta" element={<UserRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </ConfigProvider>
  </StrictMode>,
);
