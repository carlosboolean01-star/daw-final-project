'use client';

import { Dispatch, SetStateAction } from 'react';

interface Filters {
  priority: string;
  completed: string;
  search: string;
}

interface TodoFiltersProps {
  filters: Filters;
  setFilters: Dispatch<SetStateAction<Filters>>;
  onRefresh: () => void;
}

export function TodoFilters({ filters, setFilters, onRefresh }: TodoFiltersProps) {
  const handleFilterChange = (key: keyof Filters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ priority: '', completed: '', search: '' });
  };

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder="Buscar tarefas..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div className="min-w-[150px]">
          <select
            value={filters.priority}
            onChange={(e) => handleFilterChange('priority', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Todas prioridades</option>
            <option value="LOW">Baixa</option>
            <option value="MEDIUM">Média</option>
            <option value="HIGH">Alta</option>
          </select>
        </div>

        <div className="min-w-[150px]">
          <select
            value={filters.completed}
            onChange={(e) => handleFilterChange('completed', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Todos status</option>
            <option value="true">Concluídas</option>
            <option value="false">Pendentes</option>
          </select>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={onRefresh}
            className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-md hover:bg-indigo-100"
          >
            🔄 Atualizar
          </button>
          {(filters.search || filters.priority || filters.completed) && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              ✕ Limpar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
