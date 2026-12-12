import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/global.css';
import './styles/report.css';

async function startApp() {
  const { worker } = await import('./mocks/browser');
  await worker.start({
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    onUnhandledRequest: 'bypass',
  });
  createRoot(document.getElementById('root')).render(<App />);
}

startApp();
