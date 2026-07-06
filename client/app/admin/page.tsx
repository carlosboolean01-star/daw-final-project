'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '../../src/context/AuthContext';
import { Layout } from '../../src/components/layout/Layout';
import { api } from '../../src/api/client';
import { motion } from 'framer-motion';
import { 
  FiUsers, 
  FiCheckCircle, 
  FiClock, 
  FiBarChart2,
  FiUserCheck,
  FiUserX,
  FiShield,
  FiRefreshCw
} from 'react-icons/fi';
import toast from 'react-hot-toast';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'USER';
  isActive: boolean;
  provider: string;
  createdAt: string;
  _count: {
    todos: number;
  };
}

interface Stats {
  totalUsers: number;
  totalTodos: number;
  completedTodos: number;
  pendingTodos: number;
  usersWithTodos: number;
  completionRate: number;
}

export default function AdminPage() {
  const { isAuthenticated, loading, user } = useAuthContext();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
    if (user?.role !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [isAuthenticated, loading, router, user]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'ADMIN') {
      fetchData();
    }
  }, [isAuthenticated, user]);

  const fetchData = async () => {
    setLoadingData(true);
    try {
      const [usersRes, statsRes] = await Promise.all([
        api.get<{ users: User[] }>('/admin/users'),
        api.get<{ stats: Stats }>('/admin/stats'),
      ]);
      setUsers(usersRes.data.users);
      setStats(statsRes.data.stats);
    } catch (error) {
      toast.error('Erro ao carregar dados');
    } finally {
      setLoadingData(false);
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      const response = await api.patch(`/admin/users/${userId}/toggle`);
      toast.success(response.data.message);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao alterar status');
    }
  };

  const changeUserRole = async (userId: string, newRole: string) => {
    try {
      const response = await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      toast.success(response.data.message);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao alterar role');
    }
  };

  if (loading || loadingData) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">Carregando...</div>
        </div>
      </Layout>
    );
  }

  if (user?.role !== 'ADMIN') {
    return null;
  }

  const statsCards = [
    { 
      title: 'Total de Usuários', 
      value: stats?.totalUsers || 0, 
      icon: FiUsers, 
      color: 'bg-blue-500' 
    },
    { 
      title: 'Total de Tarefas', 
      value: stats?.totalTodos || 0, 
      icon: FiBarChart2, 
      color: 'bg-indigo-500' 
    },
    { 
      title: 'Tarefas Concluídas', 
      value: stats?.completedTodos || 0, 
      icon: FiCheckCircle, 
      color: 'bg-green-500' 
    },
    { 
      title: 'Tarefas Pendentes', 
      value: stats?.pendingTodos || 0, 
      icon: FiClock, 
      color: 'bg-yellow-500' 
    },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">👑 Painel Admin</h1>
            <p className="mt-2 text-gray-600">Gerencie usuários e veja estatísticas do sistema</p>
          </div>
          <button
            onClick={fetchData}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            <FiRefreshCw className="mr-2" />
            Atualizar
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsCards.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-md p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-full`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Taxa de Conclusão */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Taxa de Conclusão Global</h2>
          <div className="flex items-center gap-6">
            <div className="flex-1">
              <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${stats?.completionRate || 0}%` }}
                  transition={{ duration: 1 }}
                  className="bg-indigo-600 h-4 rounded-full"
                />
              </div>
              <p className="mt-2 text-sm text-gray-600">
                {stats?.completionRate || 0}% das tarefas concluídas
              </p>
            </div>
          </div>
        </div>

        {/* Tabela de Usuários */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Usuários</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Usuário
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tarefas
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((u) => (
                  <motion.tr
                    key={u.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-indigo-600 font-medium">
                              {u.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{u.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {u.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        u.role === 'ADMIN' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        u.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {u.isActive ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {u._count?.todos || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => toggleUserStatus(u.id, u.isActive)}
                          className={`p-1 rounded ${
                            u.isActive 
                              ? 'text-red-600 hover:bg-red-50' 
                              : 'text-green-600 hover:bg-green-50'
                          }`}
                          title={u.isActive ? 'Desativar' : 'Ativar'}
                        >
                          {u.isActive ? <FiUserX size={18} /> : <FiUserCheck size={18} />}
                        </button>
                        {u.role !== 'ADMIN' && (
                          <button
                            onClick={() => changeUserRole(u.id, 'ADMIN')}
                            className="p-1 text-purple-600 hover:bg-purple-50 rounded"
                            title="Tornar Admin"
                          >
                            <FiShield size={18} />
                          </button>
                        )}
                        {u.role === 'ADMIN' && u.id !== user?.id && (
                          <button
                            onClick={() => changeUserRole(u.id, 'USER')}
                            className="p-1 text-gray-600 hover:bg-gray-50 rounded"
                            title="Remover Admin"
                          >
                            <FiShield size={18} className="text-gray-400" />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
