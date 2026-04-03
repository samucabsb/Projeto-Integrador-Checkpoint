import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Shield, Plus, Trash2, Loader2, Gamepad2, Upload } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../lib/useAuth';
import { Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Admin() {
  const authUser = useAuth();
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    genre: '',
    release_date: '',
    image_url: '',
  });

  // Redirect non-admins
  if (authUser?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  const { data: games, isLoading } = useQuery({
    queryKey: ['games'],
    queryFn: async () => {
      const res = await api.get('/games');
      return res.data.data;
    }
  });

  const createGame = useMutation({
    mutationFn: async (data: typeof formData) => {
      let imageUrl = data.image_url;

      // Handle file upload if present
      if (file) {
        const uploadData = new FormData();
        uploadData.append('image', file);
        const uploadRes = await api.post('/upload', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        imageUrl = uploadRes.data.data.url;
      }

      const payload: any = { name: data.name };
      if (data.description) payload.description = data.description;
      if (data.genre) payload.genre = data.genre;
      if (data.release_date) payload.release_date = data.release_date;
      if (imageUrl) payload.image_url = imageUrl;
      
      const res = await api.post('/games', payload);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Jogo adicionado com sucesso!');
      queryClient.invalidateQueries({ queryKey: ['games'] });
      setFormData({ name: '', description: '', genre: '', release_date: '', image_url: '' });
      setFile(null);
      setShowForm(false);
    },
    onError: (err: any) => {
      console.error('Create Game Error:', err);
      const msg = err.response?.data?.error?.message || err.message || 'Erro ao adicionar jogo';
      toast.error(`Falha: ${msg}`);
    }
  });

  const deleteGame = useMutation({
    mutationFn: async (gameId: number) => {
      const res = await api.delete(`/games/${gameId}`);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Jogo removido');
      queryClient.invalidateQueries({ queryKey: ['games'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Erro ao remover jogo');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('O nome do jogo é obrigatório');
      return;
    }
    createGame.mutate(formData);
  };

  return (
    <div className="py-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
          <Shield className="text-amber-400 w-8 h-8"/>
          Painel Admin
        </h1>
        <p className="text-zinc-400 mt-2">Gerencie os jogos do catálogo.</p>
      </div>

      {/* Add Game Toggle */}
      <div className="mb-6">
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="w-4 h-4" /> Adicionar Jogo
        </Button>
      </div>

      {/* Add Game Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="glass p-6 rounded-2xl mb-8 space-y-4">
          <h2 className="text-xl font-bold text-white mb-2">Novo Jogo</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Nome *</label>
              <Input
                placeholder="Nome do jogo"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Gênero</label>
              <Input
                placeholder="RPG, FPS, etc."
                value={formData.genre}
                onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Data de Lançamento</label>
              <Input
                type="date"
                value={formData.release_date}
                onChange={(e) => setFormData({ ...formData, release_date: e.target.value })}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium text-zinc-300">Capa do Jogo</label>
              <div className="flex gap-4 items-start">
                <div className="flex-1 space-y-2">
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="gap-2 relative overflow-hidden"
                      onClick={() => document.getElementById('file-upload')?.click()}
                    >
                      <Upload className="w-4 h-4" /> Escolher do Computador
                      <input 
                        id="file-upload" 
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            setFile(f);
                            setFormData({ ...formData, image_url: f.name });
                          }
                        }}
                      />
                    </Button>
                    <span className="text-xs text-zinc-500 self-center">ou</span>
                  </div>
                  <Input
                    placeholder="Cole uma URL da internet..."
                    value={formData.image_url}
                    disabled={!!file}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  />
                  {file && (
                    <div className="text-xs text-primary flex items-center gap-1">
                      Arquivo selecionado: {file.name} 
                      <button type="button" onClick={() => { setFile(null); setFormData({...formData, image_url: ''}); }} className="text-red-500 hover:text-red-400 font-bold ml-1">Remover</button>
                    </div>
                  )}
                </div>
                <div className="w-20 h-28 bg-zinc-800 rounded-lg overflow-hidden shrink-0 border border-white/5 flex items-center justify-center">
                   {file ? (
                     <img src={URL.createObjectURL(file)} alt="Preview" className="w-full h-full object-cover" />
                   ) : formData.image_url && formData.image_url.startsWith('http') ? (
                     <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                   ) : (
                     <Gamepad2 className="w-8 h-8 text-zinc-600" />
                   )}
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Descrição</label>
            <textarea
              className="flex w-full rounded-md border border-border bg-card/50 px-3 py-2 text-sm ring-offset-background placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all min-h-[80px] resize-none"
              placeholder="Descreva o jogo..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="flex gap-3">
            <Button type="submit" isLoading={createGame.isPending} className="gap-2">
              <Plus className="w-4 h-4" /> Adicionar
            </Button>
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      )}

      {/* Games List */}
      <h2 className="text-xl font-bold text-white mb-4">Jogos Cadastrados ({games?.length || 0})</h2>

      {isLoading && (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}

      <div className="space-y-2">
        {games?.map((game: any) => (
          <div key={game.id} className="glass p-4 rounded-xl flex items-center gap-4 group hover:border-primary/30 transition">
            <div className="w-12 h-16 bg-zinc-800 rounded-lg overflow-hidden shrink-0">
              {game.image_url ? (
                <img src={game.image_url} alt={game.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Gamepad2 className="w-5 h-5 text-zinc-600" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-white truncate">{game.name}</h3>
              <p className="text-xs text-zinc-500">{game.genre || 'Sem gênero'} • {game.release_date ? new Date(game.release_date).getFullYear() : 'TBA'}</p>
            </div>
            <button
              onClick={() => {
                if (window.confirm(`Tem certeza que deseja remover "${game.name}"?`)) {
                  deleteGame.mutate(game.id);
                }
              }}
              className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400 transition-all p-2"
              title="Remover jogo"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
