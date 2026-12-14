import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SkillSwapProvider } from './context/SkillSwapContext.jsx';
import { ToastContainer } from './components/ToastContainer.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { DashboardLayout } from './pages/DashboardLayout.jsx';
import { MarketplacePage } from './pages/MarketplacePage.jsx';
import { WalletPage } from './pages/WalletPage.jsx';
import { BookingPage } from './pages/BookingPage.jsx';
import { MySessionsPage } from './pages/MySessionsPage.jsx';
import { MentorDeskPage } from './pages/MentorDeskPage.jsx';

export default function App() {
  return (
    <SkillSwapProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<MarketplacePage />} />
            <Route path="wallet" element={<WalletPage />} />
            <Route path="book" element={<BookingPage />} />
            <Route path="sessions" element={<MySessionsPage />} />
            <Route path="mentor" element={<MentorDeskPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </SkillSwapProvider>
  );
}
