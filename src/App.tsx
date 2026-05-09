/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import { Onboarding } from './pages/Onboarding';
import { DashboardLayout } from './layouts/DashboardLayout';
import { Dashboard } from './pages/Dashboard';
import { Chatbot } from './pages/Chatbot';
import { Roadmap } from './pages/Roadmap';
import { BrandDeal } from './pages/BrandDeal';
import { Community } from './pages/Community';

export default function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/" element={
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          } />
          <Route path="/chatbot" element={
            <DashboardLayout>
              <Chatbot />
            </DashboardLayout>
          } />
          <Route path="/roadmap" element={
            <DashboardLayout>
              <Roadmap />
            </DashboardLayout>
          } />
          <Route path="/brand-deals" element={
            <DashboardLayout>
              <BrandDeal />
            </DashboardLayout>
          } />
          <Route path="/community" element={
            <DashboardLayout>
              <Community />
            </DashboardLayout>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}
