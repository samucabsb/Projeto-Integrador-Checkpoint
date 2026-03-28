import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Gamepad2, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await api.post('/auth/login', formData);
      const { accessToken, refreshToken, user } = res.data.data;

      localStorage.setItem('checkpoint_access_token', accessToken);
      localStorage.setItem('checkpoint_refresh_token', refreshToken);
      
      toast.success(`Bem-vindo de volta, ${user.username}!`);
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Erro ao realizar login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Decorações Visuais de Fundo */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md z-10 p-8 glass rounded-2xl border border-white/5 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <Gamepad2 className="w-12 h-12 text-primary mb-2" />
          <h1 className="text-3xl font-bold text-white tracking-tight">Checkpoint</h1>
          <p className="text-zinc-400 mt-1">Sua rede social de jogos.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">E-mail</label>
            <Input 
              type="email" 
              placeholder="seu@gamer.com" 
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Senha</label>
            <div className="relative">
              <Input 
                type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••" 
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          
          <Button type="submit" className="w-full mt-6" isLoading={loading}>
            Entrar
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-zinc-400">
          Novo por aqui?{' '}
          <Link to="/register" className="text-primary hover:underline hover:text-purple-400 transition-colors font-medium">
            Crie sua conta
          </Link>
        </p>
      </div>
    </div>
  );
}
