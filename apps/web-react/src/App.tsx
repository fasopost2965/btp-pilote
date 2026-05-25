import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { AttendanceScreen } from './screens/AttendanceScreen';
import { ClosureScreen }    from './screens/ClosureScreen';
import { HomeScreen }       from './screens/HomeScreen';
import { IncidentsScreen }  from './screens/IncidentsScreen';
import { LoginScreen }      from './screens/LoginScreen';
import { MaterialsScreen }  from './screens/MaterialsScreen';
import { PhotosScreen }     from './screens/PhotosScreen';
import { TimelineScreen }   from './screens/TimelineScreen';
import { DashboardPage }    from './pages/DashboardPage';
import { useAppStore, isDirectionRole } from './store/useAppStore';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();
  if (loading) return <Splash />;
  if (!token)  return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireDirection({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();
  const user = useAppStore(s => s.user);
  if (loading) return <Splash />;
  if (!token)  return <Navigate to="/login" replace />;
  if (user && !isDirectionRole(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function Splash() {
  return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh', background:'#1E3A5F' }}>
      <span style={{ color:'#fff', fontSize:20, fontWeight:700 }}>BTP Pilote</span>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginScreen />} />

        <Route path="/" element={<RequireAuth><HomeScreen /></RequireAuth>} />
        <Route path="/dashboard" element={<RequireDirection><DashboardPage /></RequireDirection>} />

        <Route path="/journal/:journalId/attendance"
          element={<RequireAuth><AttendanceScreen /></RequireAuth>} />
        <Route path="/journal/:journalId/photos"
          element={<RequireAuth><PhotosScreen /></RequireAuth>} />
        <Route path="/journal/:journalId/incidents"
          element={<RequireAuth><IncidentsScreen /></RequireAuth>} />
        <Route path="/journal/:journalId/materials"
          element={<RequireAuth><MaterialsScreen /></RequireAuth>} />
        <Route path="/journal/:journalId/timeline"
          element={<RequireAuth><TimelineScreen /></RequireAuth>} />
        <Route path="/journal/:journalId/close"
          element={<RequireAuth><ClosureScreen /></RequireAuth>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
