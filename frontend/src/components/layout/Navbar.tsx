import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Gamepad2, LogOut, User, Users, Shield } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../lib/useAuth';

export default function Navbar() {
  const navigate = useNavigate();
  const authUser = useAuth();

  const handleLogout = () => {
    localStorage.removeItem('checkpoint_access_token');
    localStorage.removeItem('checkpoint_refresh_token');
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 w-full glass border-b border-border/50">
      <div className="container mx-auto max-w-5xl h-16 flex items-center justify-between px-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
          <Gamepad2 className="w-8 h-8" />
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary to-purple-400 text-transparent bg-clip-text">
            Checkpoint
          </span>
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-3">
          <Link to="/games">
            <Button variant="ghost" size="sm" className="hidden sm:flex gap-1.5" aria-label="Catálogo">
              <Gamepad2 className="w-4 h-4" />
              Catálogo
            </Button>
          </Link>

          <Link to="/users">
            <Button variant="ghost" size="sm" className="hidden sm:flex gap-1.5" aria-label="Comunidade">
              <Users className="w-4 h-4" />
              Comunidade
            </Button>
          </Link>
          
          {authUser?.role === 'admin' && (
            <Link to="/admin">
              <Button variant="ghost" size="sm" className="hidden sm:flex gap-1.5 text-amber-400 hover:text-amber-300" aria-label="Admin">
                <Shield className="w-4 h-4" />
                Admin
              </Button>
            </Link>
          )}

          <Link to={`/profile/${authUser?.id || 1}`}>
            <Button variant="ghost" size="sm" className="gap-1.5" aria-label="Perfil">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">{authUser?.username || 'Perfil'}</span>
            </Button>
          </Link>

          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-zinc-400 hover:text-red-400" aria-label="Sair">
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
