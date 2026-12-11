import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';

import App from './App';
import { ThemeModeProvider } from './context/ThemeModeContext';
import store from './redux/store';

const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <Provider store={store}>
        <ThemeModeProvider>
          <App />
        </ThemeModeProvider>
      </Provider>
    </React.StrictMode>,
  );
}
