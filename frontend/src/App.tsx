import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from './app/store';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import ContactsPage from './pages/ContactsPage';
import TemplatesPage from './pages/TemplatesPage';
import CampaignsPage from './pages/CampaignsPage';
import AdminPage from './pages/AdminPage';
import Layout from './components/Layout';
import { CommandPalette } from './components/CommandPalette';

function Protected({ children }: { children: React.ReactNode }) {
  const { token } = useSelector((s: RootState) => s.auth);
  return token ? (
    <Layout>
      {children}
      <CommandPalette />
    </Layout>
  ) : (
    <Navigate to="/login" replace />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/dashboard" element={<Protected><DashboardPage /></Protected>} />
        <Route path="/contacts" element={<Protected><ContactsPage /></Protected>} />
        <Route path="/templates" element={<Protected><TemplatesPage /></Protected>} />
        <Route path="/campaigns" element={<Protected><CampaignsPage /></Protected>} />
        <Route path="/admin" element={<Protected><AdminPage /></Protected>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}