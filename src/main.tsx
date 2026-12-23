document.documentElement.dataset.theme = localStorage.getItem('theme') ?? 'light';
import { createRoot } from 'react-dom/client';
import { App } from './App';

createRoot(document.getElementById('root')!).render(<App />);
