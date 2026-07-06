'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '../../src/context/AuthContext';
import { useTodos } from '../../src/hooks/useTodos';
import { Layout } from '../../src/components/layout/Layout';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiClock, FiAlertCircle, FiBarChart2 } from 'react-icons/fi';

export default function StatsPage() {
  const { isAuthenticated, loading } = useAuthContext();
  const router = useRouter();
  const { todos } = useTodos();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">Carregando...</div>
        </div>
      </Layout>
    );
  }

  const total = todos.length;
  const completed = todos.filter(t => t.completed).length;
  const pending = total - completed;
  const highPriority = todos.filter(t => t.priority === 'HIGH').length;
  const mediumPriority = todos.filter(t => t.priority === 'MEDIUM').length;
  const lowPriority = todos.filter(t => t.priority === 'LOW').length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const stats = [
    { title: 'Total de Tarefas', value: total, icon: FiBarChart2, color: 'bg-blue-500' },
    { title: 'Concluídas', value: completed, icon: FiCheckCircle, color: 'bg-green-500' },
    { title: 'Pendentes', value: pending, icon: FiClock, color: 'bg-yellow-500' },
    { title: 'Alta Prioridade', value: highPriority, icon: FiAlertCircle, color: 'bg-red-500' },
  ];

  const priorities = [
    { label: 'Alta', value: highPriority, color: 'bg-red-500' },
    { label: 'Média', value: mediumPriority, color: 'bg-yellow-500' },
    { label: 'Baixa', value: lowPriority, color: 'bg-green-500' },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">📊 Estatísticas</h1>
          <p className="mt-2 text-gray-600">Visão geral das suas tarefas</p>
        </div>

        {/* Cards de Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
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

        {/* Gráfico de Prioridades */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Distribuição por Prioridade</h2>
          <div className="space-y-3">
            {priorities.map((priority, index) => {
              const percentage = total > 0 ? Math.round((priority.value / total) * 100) : 0;
              return (
                <div key={index}>
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>{priority.label}</span>
                    <span>{priority.value} ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1, delay: 0.2 }}
                      className={`${priority.color} h-3 rounded-full`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Taxa de Conclusão */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Taxa de Conclusão</h2>
          <div className="flex items-center gap-6">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  className="text-gray-200"
                  strokeWidth="8"
                  stroke="currentColor"
                  fill="transparent"
                  r="56"
                  cx="64"
                  cy="64"
                />
                <motion.circle
                  className="text-indigo-600"
                  strokeWidth="8"
                  stroke="currentColor"
                  fill="transparent"
                  r="56"
                  cx="64"
                  cy="64"
                  initial={{ strokeDashoffset: 351.858 }}
                  animate={{ strokeDashoffset: 351.858 - (351.858 * completionRate) / 100 }}
                  transition={{ duration: 1.5 }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-gray-900">{completionRate}%</span>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-gray-600">
                Você concluiu {completed} de {total} tarefas
              </p>
              <div className="mt-2 flex gap-2">
                <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                  {completed} concluídas
                </span>
                <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                  {pending} pendentes
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
