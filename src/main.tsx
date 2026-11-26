import React from 'react';
import ReactDOM from 'react-dom/client';
import { FluentProvider } from '@fluentui/react-components';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ThemeProvider, useAppTheme } from './hooks/useAppTheme';
import { RefreshIntervalProvider } from './hooks/useRefreshInterval';
import ErrorBoundary from './components/ErrorBoundary';
import './styles.css';

function ThemedApplication() {
  const { theme } = useAppTheme();
  return (
    <FluentProvider theme={theme}>
      <App />
    </FluentProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <RefreshIntervalProvider>
          <BrowserRouter>
            <ThemedApplication />
          </BrowserRouter>
        </RefreshIntervalProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
