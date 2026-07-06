import { useState, useCallback, useEffect, useRef } from 'react';
import { Todo } from '@/types';
import { api } from '@/api/client';
import toast from 'react-hot-toast';

interface UseTodosOptions {
  page?: number;
  limit?: number;
  search?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  completed?: boolean;
  allUsers?: boolean;
}

export function useTodos(options: UseTodosOptions = {}) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const isInitialMount = useRef(true);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(options).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });

      const response = await api.get<{ todos: Todo[] }>(`/todos?${params.toString()}`);
      setTodos(response.data.todos);
      setTotal(response.data.todos.length);
    } catch (error: any) {
      // Não mostrar toast para erro 401 (não autenticado)
      if (error.response?.status !== 401) {
        const message = error.response?.data?.message || 'Erro ao carregar tarefas';
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  }, [options]);

  useEffect(() => {
    // Evitar chamada duplicada na montagem inicial
    if (isInitialMount.current) {
      isInitialMount.current = false;
      fetchTodos();
    } else {
      fetchTodos();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(options)]);

  const createTodo = useCallback(
    async (data: Omit<Todo, 'id' | 'createdAt' | 'updatedAt' | 'userId' | 'user'>) => {
      try {
        const response = await api.post<{ todo: Todo; message: string }>('/todos', data);
        setTodos((prev) => [response.data.todo, ...prev]);
        toast.success('Tarefa criada com sucesso!');
        return response.data.todo;
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao criar tarefa';
        toast.error(message);
        throw error;
      }
    },
    []
  );

  const updateTodo = useCallback(
    async (id: string, data: Partial<Todo>) => {
      try {
        const response = await api.put<{ todo: Todo; message: string }>(`/todos/${id}`, data);
        setTodos((prev) =>
          prev.map((todo) => (todo.id === id ? response.data.todo : todo))
        );
        toast.success('Tarefa atualizada com sucesso!');
        return response.data.todo;
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao atualizar tarefa';
        toast.error(message);
        throw error;
      }
    },
    []
  );

  const deleteTodo = useCallback(
    async (id: string) => {
      try {
        await api.delete(`/todos/${id}`);
        setTodos((prev) => prev.filter((todo) => todo.id !== id));
        toast.success('Tarefa removida com sucesso!');
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao remover tarefa';
        toast.error(message);
        throw error;
      }
    },
    []
  );

  const toggleComplete = useCallback(
    async (id: string) => {
      const todo = todos.find((t) => t.id === id);
      if (!todo) return;
      await updateTodo(id, { completed: !todo.completed });
    },
    [todos, updateTodo]
  );

  return {
    todos,
    loading,
    total,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleComplete,
    refetch: fetchTodos,
  };
}
