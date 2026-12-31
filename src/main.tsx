import { createRoot } from 'react-dom/client';
import './index.css';
import { Scene } from './app/Scene';
import { Ui } from './app/ui/Ui';
window.__load?.(0.15, 'Opening the drawings');
createRoot(document.getElementById('root')!).render(<><Scene /><Ui /></>);
