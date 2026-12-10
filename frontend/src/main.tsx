import { CssBaseline, GlobalStyles, ThemeProvider } from '@mui/material';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';

import App from './App';
import store from './redux/store';
import theme, { BLUE_PALETTE } from './theme';

const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <GlobalStyles
            styles={{
              '*': {
                boxSizing: 'border-box',
              },
              body: {
                margin: 0,
                fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif",
                backgroundColor: BLUE_PALETTE[50],
                color: BLUE_PALETTE[900],
                WebkitFontSmoothing: 'antialiased',
              },
            }}
          />
          <App />
        </ThemeProvider>
      </Provider>
    </React.StrictMode>,
  );
}
