import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.installEvent=e;dispatchEvent(new Event('installready'))});
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('./sw.js');
navigator.storage?.persist?.();
createRoot(document.getElementById('root')).render(<App/>);
