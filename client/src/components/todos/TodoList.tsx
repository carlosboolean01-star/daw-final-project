'use client';

import { useState, useMemo } from 'react';
import { useTodos } from '@/hooks/useTodos';
import { TodoItem } from './TodoItem';
import { TodoFilters } from './TodoFilters';

export function TodoList() {
  const [filters, setFilters] = useState({
    priority: '',
    completed: '',
    search: '',
  });

  // Usar useMemo para evitar recriação do objeto em cada render
  const options = useMemo(() => filters, [filters]);

  const { todos, loading, refetch } = useTodos(options);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center text-gray-500">Carregando tarefas...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <TodoFilters filters={filters} setFilters={setFilters} onRefresh={refetch} />

      {todos.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Nenhuma tarefa encontrada</p>
          <p className="text-sm text-gray-400 mt-1">Crie uma nova tarefa ao lado</p>
        </div>
      ) : (
        <div className="space-y-4">
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
        </div>
      )}
    </div>
  );
}
