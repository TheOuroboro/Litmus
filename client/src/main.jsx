import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';

// The standalone demo build runs inside hosts that don't allow URL path routing.
const Router = __LITMUS_DEMO__ ? MemoryRouter : BrowserRouter;
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <App />
    </Router>
  </React.StrictMode>
);
