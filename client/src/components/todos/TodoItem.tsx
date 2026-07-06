'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Todo } from '@/types';
import { useTodos } from '@/hooks/useTodos';
import { FiEdit2, FiTrash2, FiCheck, FiClock } from 'react-icons/fi';

interface TodoItemProps {
  todo: Todo;
}

const priorityColors = {
  LOW: 'bg-green-100 text-green-800 border-green-200',
  MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  HIGH: 'bg-red-100 text-red-800 border-red-200',
};

const priorityLabels = {
  LOW: 'Baixa',
  MEDIUM: 'Média',
  HIGH: 'Alta',
};

export function TodoItem({ todo }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editData, setEditData] = useState({
    title: todo.title,
    description: todo.description || '',
    priority: todo.priority,
  });
  const { deleteTodo, toggleComplete, updateTodo } = useTodos();

  const handleToggleComplete = async () => {
    await toggleComplete(todo.id);
  };

  const handleDelete = async () => {
    if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
      setIsDeleting(true);
      await deleteTodo(todo.id);
    }
  };

  const handleUpdate = async () => {
    await updateTodo(todo.id, editData);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-2 border-indigo-300 rounded-lg p-4 bg-indigo-50"
      >
        <input
          type="text"
          value={editData.title}
          onChange={(e) => setEditData({ ...editData, title: e.target.value })}
          className="w-full px-3 py-2 border rounded-md mb-2 focus:ring-2 focus:ring-indigo-500"
        />
        <textarea
          value={editData.description}
          onChange={(e) => setEditData({ ...editData, description: e.target.value })}
          className="w-full px-3 py-2 border rounded-md mb-2 focus:ring-2 focus:ring-indigo-500"
          rows={2}
        />
        <select
          value={editData.priority}
          onChange={(e) => setEditData({ ...editData, priority: e.target.value as 'LOW' | 'MEDIUM' | 'HIGH' })}
          className="w-full px-3 py-2 border rounded-md mb-2 focus:ring-2 focus:ring-indigo-500"
        >
          <option value="LOW">Baixa</option>
          <option value="MEDIUM">Média</option>
          <option value="HIGH">Alta</option>
        </select>
        <div className="flex justify-end space-x-2">
          <button
            onClick={() => setIsEditing(false)}
            className="px-4 py-2 text-sm border rounded-md hover:bg-gray-100 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleUpdate}
            className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            Salvar
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        className={`border rounded-lg p-4 transition-all ${
          todo.completed ? 'bg-gray-50 opacity-75' : 'hover:shadow-md'
        } ${isDeleting ? 'opacity-50' : ''}`}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 flex-wrap gap-2">
              <button
                onClick={handleToggleComplete}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                  todo.completed 
                    ? 'bg-green-500 border-green-500' 
                    : 'border-gray-300 hover:border-indigo-500'
                }`}
              >
                {todo.completed && <FiCheck className="text-white w-4 h-4" />}
              </button>
              <h3
                className={`text-lg font-medium ${
                  todo.completed ? 'line-through text-gray-500' : 'text-gray-900'
                }`}
              >
                {todo.title}
              </h3>
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full border ${priorityColors[todo.priority]}`}
              >
                {priorityLabels[todo.priority]}
              </span>
              {todo.completed && (
                <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                  Concluída ✅
                </span>
              )}
            </div>

            {todo.description && (
              <p className="mt-2 text-sm text-gray-600 ml-9">{todo.description}</p>
            )}

            <div className="flex items-center gap-4 mt-2 ml-9">
              {todo.dueDate && (
                <div className="flex items-center text-xs text-gray-500">
                  <FiClock className="mr-1" />
                  Vence em: {new Date(todo.dueDate).toLocaleDateString('pt-BR')}
                </div>
              )}
              <div className="text-xs text-gray-400">
                Criado: {new Date(todo.createdAt).toLocaleDateString('pt-BR')}
              </div>
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
              title="Editar"
            >
              <FiEdit2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
              title="Excluir"
            >
              <FiTrash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
