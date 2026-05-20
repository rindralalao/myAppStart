import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';
import { setupFunctionsEmulator } from './firebase';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Connect to local Firebase Functions emulator when in dev
setupFunctionsEmulator();
