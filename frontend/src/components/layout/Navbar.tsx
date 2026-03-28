import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Gamepad2, Search, LogOut, User, LayoutList } from 'lucide-react';
import { Button } from '../ui/Button';

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('checkpoint_access_token');
    localStorage.removeItem('checkpoint_refresh_token');
    navigate('/login');
  };

  // Futuramente extraído do state global
  const userId = 1; 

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

        {/* Search */}
        <div className="hidden md:flex flex-1 items-center max-w-md mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-50" />
            <input 
              type="text" 
              placeholder="Buscar jogos..." 
              className="w-full h-10 bg-card/60 border border-border rounded-full pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-zinc-500"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          <Link to="/games">
            <Button variant="ghost" size="sm" className="hidden sm:flex" aria-label="Catálogo">
              Catálogo
            </Button>
          </Link>
          
          <Link to={`/profile/${userId}`}>
            <Button variant="ghost" size="icon" aria-label="Perfil">
              <User className="w-5 h-5" />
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
