import { Capacitor } from '@capacitor/core';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initNativeAndroidShell } from './utils/nativeShell';

const isDevPreview =
  typeof window !== 'undefined' &&
  (window.location.hostname.startsWith('ais-dev-') ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1');

if (!Capacitor.isNativePlatform() && !isDevPreview && 'serviceWorker' in navigator) {
  const swUrl = `${import.meta.env.BASE_URL}sw.js`;
  const swScope = import.meta.env.BASE_URL;
  const registerSw = () => {
    navigator.serviceWorker.register(swUrl, { scope: swScope }).catch(() => {});
  };
  if (document.readyState === 'complete') {
    registerSw();
  } else {
    window.addEventListener('load', registerSw, { once: true });
  }
}

void initNativeAndroidShell();

createRoot(document.getElementById('root')!).render(<App />);
