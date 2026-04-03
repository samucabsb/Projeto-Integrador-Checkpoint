import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layout
import MainLayout from './components/layout/MainLayout';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Feed from './pages/feed/Feed';
import GameList from './pages/games/GameList';
import GameDetails from './pages/games/GameDetails';
import Profile from './pages/profile/Profile';
import UsersPage from './pages/users/Users';
import Admin from './pages/admin/Admin';
import Lists from './pages/lists/Lists';
import ListDetails from './pages/lists/ListDetails';
import ProfileConnections from './pages/profile/ProfileConnections';
import Ranking from './pages/games/Ranking';

// Guard para rotas protegidas
const requireAuth = () => {
  const token = localStorage.getItem('checkpoint_access_token');
  return !!token;
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  if (!requireAuth()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected System Routes */}
        <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route index element={<Feed />} />
          <Route path="games" element={<GameList />} />
          <Route path="games/:id" element={<GameDetails />} />
          <Route path="ranking" element={<Ranking />} />
          <Route path="lists" element={<Lists />} />
          <Route path="lists/:id" element={<ListDetails />} />
          <Route path="profile/:id" element={<Profile />} />
          <Route path="profile/:id/followers" element={<ProfileConnections />} />
          <Route path="profile/:id/following" element={<ProfileConnections />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="admin" element={<Admin />} />
        </Route>
      </Routes>
      <Toaster 
        position="bottom-right" 
        toastOptions={{ 
          className: 'glass text-foreground border-border',
          style: { background: '#18181b', color: '#fafafa' }
        }} 
      />
    </BrowserRouter>
  );
}
