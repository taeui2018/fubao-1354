import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/gowun-batang/korean-400.css';
import '@fontsource/gowun-batang/korean-700.css';
import '@fontsource/gowun-batang/latin-400.css';
import '@fontsource/gowun-batang/latin-700.css';
import App from './App';
import './index.css';
import { syncFromOtherTab } from './store/useGameStore';

const container = document.getElementById('root');
if (!container) {
  throw new Error('#root 요소를 찾을 수 없습니다.');
}

// 다른 탭에서 진행한 내용을 이 탭이 옛 상태로 덮어쓰지 않도록 맞춥니다.
window.addEventListener('storage', (event) => syncFromOtherTab(event.key, event.newValue));

// Enter를 누르고 있으면 브라우저가 클릭을 계속 만들어 내므로, 한 번 누름은 한 번만 반영합니다.
document.addEventListener('keydown', (event) => {
  if (event.repeat && event.key === 'Enter' && event.target instanceof HTMLButtonElement) {
    event.preventDefault();
  }
});

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
