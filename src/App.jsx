import React, { useEffect, useState } from 'react';
import { initDB, addTodo, getAllTodos, toggleTodo, deleteTodo, deleteCompletedTodos } from './db/indexeddb';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';
import './App.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    initApp();
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  async function initApp() {
    try {
      await initDB();
      await loadTodos();
      registerServiceWorker();
    } catch (error) {
      console.error('Erreur init:', error);
    }
  }

  async function loadTodos() {
    const data = await getAllTodos();
    setTodos(data);
  }

  async function handleAddTodo(text) {
    await addTodo(text);
    await loadTodos();
  }

  async function handleToggleTodo(id) {
    await toggleTodo(id);
    await loadTodos();
  }

  async function handleDeleteTodo(id) {
    await deleteTodo(id);
    await loadTodos();
  }

  async function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      try {
        await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker enregistré');
      } catch (error) {
        console.error('Erreur SW:', error);
      }
    }
  }

  const completed = todos.filter(t => t.completed).length;

  return (
    <div className="container">
      <header className="header">
        <h1>📝 Todo List</h1>
        <div className="status-bar">
          <span className={`status ${isOnline ? 'online' : 'offline'}`}>
            {isOnline ? '🌐 Online' : '📴 Offline'}
          </span>
        </div>
      </header>

      <TodoForm onAdd={handleAddTodo} />

      <div className="stats">
        <span>{todos.length} tâche{todos.length > 1 ? 's' : ''}</span>
        <span>{completed} complétée{completed > 1 ? 's' : ''}</span>
      </div>

      <TodoList 
        todos={todos}
        onToggle={handleToggleTodo}
        onDelete={handleDeleteTodo}
      />

      {todos.some(t => t.completed) && (
        <div className="footer-actions">
          <button 
            className="btn-secondary"
            onClick={async () => {
              await deleteCompletedTodos();
              await loadTodos();
            }}
          >
            🗑️ Supprimer les complétées
          </button>
        </div>
      )}
    </div>
  );
}

export default App;