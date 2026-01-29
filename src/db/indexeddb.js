const DB_NAME = 'todo-pwa-db';
const STORE_NAME = 'todos';

let db = null;

export async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { 
          keyPath: 'id', 
          autoIncrement: true 
        });
        store.createIndex('completed', 'completed', { unique: false });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
  });
}

export async function addTodo(text) {
  if (!text.trim()) return null;

  const todo = {
    text: text.trim(),
    completed: false,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  const transaction = db.transaction(STORE_NAME, 'readwrite');
  const store = transaction.objectStore(STORE_NAME);

  return new Promise((resolve, reject) => {
    const request = store.add(todo);
    request.onsuccess = () => {
      todo.id = request.result;
      resolve(todo);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getAllTodos() {
  const transaction = db.transaction(STORE_NAME, 'readonly');
  const store = transaction.objectStore(STORE_NAME);

  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => {
      const todos = request.result.sort((a, b) => b.createdAt - a.createdAt);
      resolve(todos);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function toggleTodo(id) {
  const transaction = db.transaction(STORE_NAME, 'readwrite');
  const store = transaction.objectStore(STORE_NAME);

  return new Promise((resolve, reject) => {
    const getRequest = store.get(id);
    getRequest.onsuccess = () => {
      const todo = getRequest.result;
      if (todo) {
        todo.completed = !todo.completed;
        const updateRequest = store.put(todo);
        updateRequest.onsuccess = () => resolve(todo);
        updateRequest.onerror = () => reject(updateRequest.error);
      }
    };
  });
}

export async function deleteTodo(id) {
  const transaction = db.transaction(STORE_NAME, 'readwrite');
  const store = transaction.objectStore(STORE_NAME);

  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteCompletedTodos() {
  const todos = await getAllTodos();
  const completedIds = todos.filter(t => t.completed).map(t => t.id);

  for (const id of completedIds) {
    await deleteTodo(id);
  }
}