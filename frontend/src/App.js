import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import Header from './components/Header';
import Authentication from './components/Authentication';
import Dashboard from './components/Dashboard';
import AnimalRegistration from './components/AnimalRegistration';
import BreedInfo from './components/BreedInfo';
import SearchHistory from './components/SearchHistory';

import './styles/App.css';

const theme = createTheme({
  palette: {
    primary: { main: '#2e7d32' },
    secondary: { main: '#ff9800' },
    background: { default: '#f5f5f5' },
  },
  typography: {
    fontFamily: '"Roboto","Helvetica","Arial",sans-serif',
    h4: { fontWeight: 600 },
  },
});

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        {isAuthenticated && <Header user={user} onLogout={handleLogout} />}
        <main className="main-content">
          <Routes>
            <Route
              path="/"
              element={
                isAuthenticated
                  ? <Navigate to="/dashboard" />
                  : <Authentication onLogin={handleLogin} />
              }
            />
            <Route
              path="/dashboard"
              element={
                isAuthenticated
                  ? <Dashboard user={user} />
                  : <Navigate to="/" />
              }
            />
            <Route
              path="/register"
              element={
                isAuthenticated
                  ? <AnimalRegistration user={user} />
                  : <Navigate to="/" />
              }
            />
            <Route
              path="/breeds"
              element={
                isAuthenticated
                  ? <BreedInfo />
                  : <Navigate to="/" />
              }
            />
            <Route
              path="/search"
              element={
                isAuthenticated
                  ? <SearchHistory user={user} />
                  : <Navigate to="/" />
              }
            />
          </Routes>
        </main>
      </Router>
    </ThemeProvider>
  );
}

export default App;
