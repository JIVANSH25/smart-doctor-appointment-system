import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // This is correct
import App from './App';
// Remove reportWebVitals if not using it
// import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Remove or comment out if not using
// reportWebVitals();