import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { prefetchProjects } from './services/projectService';
import './index.css';

if (window.location.pathname === '/') {
  prefetchProjects({ featured: true });
} else if (window.location.pathname === '/portfolio') {
  const cat = new URLSearchParams(window.location.search).get('category') || 'all';
  prefetchProjects({ category: cat });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
