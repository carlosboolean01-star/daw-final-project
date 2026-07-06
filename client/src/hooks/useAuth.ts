import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { User, AuthResponse } from '@/types';
import { api } from '@/api/client';
import toast from 'react-hot-toast';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const userData = localStorage.getItem('userData');
      if (userData) {
        setUser(JSON.parse(userData));
      }
      // Verificar se o token ainda é válido
      await api.get('/todos');
    } catch (error) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('userData');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(
    async (data: { name: string; email: string; password: string }) => {
      try {
        const response = await api.post<AuthResponse>('/auth/register', data);
        toast.success('Registro realizado com sucesso!');
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao registrar';
        toast.error(message);
        throw error;
      }
    },
    []
  );

  const login = useCallback(
    async (data: { email: string; password: string }) => {
      try {
        const response = await api.post<AuthResponse>('/auth/login', data);
        const { accessToken, user } = response.data;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('userData', JSON.stringify(user));
        setUser(user);

        toast.success('Login realizado com sucesso!');
        router.push('/dashboard');
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao fazer login';
        toast.error(message);
        throw error;
      }
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('userData');
      setUser(null);
      router.push('/login');
      toast.success('Logout realizado com sucesso!');
    }
  }, [router]);

  return {
    user,
    loading,
    register,
    login,
    logout,
    isAuthenticated: !!user,
  };
}
