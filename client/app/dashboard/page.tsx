'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthContext } from '../../src/context/AuthContext';
import { TodoList } from '../../src/components/todos/TodoList';
import { TodoForm } from '../../src/components/todos/TodoForm';
import { Layout } from '../../src/components/layout/Layout';
import { FiBarChart2, FiUsers } from 'react-icons/fi';

export default function DashboardPage() {
  const { isAuthenticated, loading, user } = useAuthContext();
  const router = useRouter();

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

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Minhas Tarefas</h1>
            <p className="mt-2 text-gray-600">Gerencie suas tarefas de forma eficiente</p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/stats"
              className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
            >
              <FiBarChart2 className="mr-2" />
              Estatísticas
            </Link>
            {user?.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
              >
                <FiUsers className="mr-2" />
                Admin
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <TodoForm />
          </div>
          <div className="lg:col-span-2">
            <TodoList />
          </div>
        </div>
      </div>
    </Layout>
  );
}
