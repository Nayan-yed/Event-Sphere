import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { MainLayout } from './layouts/MainLayout';
import { LandingPage } from './pages/LandingPage';
import { EventDiscoveryPage } from './pages/EventDiscoveryPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { MyTicketsPage } from './pages/MyTicketsPage';
import { TicketPage } from './pages/TicketPage';
import { OrganizerDashboardPage } from './pages/OrganizerDashboardPage';
import { ManageEventsPage } from './pages/ManageEventsPage';
import { EventFormPage } from './pages/EventFormPage';
import { EventAttendeesPage } from './pages/EventAttendeesPage';
import { QrCheckInPage } from './pages/QrCheckInPage';

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/events" element={<EventDiscoveryPage />} />
              <Route path="/events/:id" element={<EventDetailsPage />} />
              <Route path="/tickets" element={<MyTicketsPage />} />
              <Route path="/tickets/:id" element={<TicketPage />} />

              <Route path="/organizer" element={<OrganizerDashboardPage />} />
              <Route path="/organizer/events" element={<ManageEventsPage />} />
              <Route path="/organizer/events/new" element={<EventFormPage />} />
              <Route path="/organizer/events/:id/edit" element={<EventFormPage />} />
              <Route path="/organizer/events/:id/attendees" element={<EventAttendeesPage />} />
              <Route path="/organizer/checkin" element={<QrCheckInPage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
