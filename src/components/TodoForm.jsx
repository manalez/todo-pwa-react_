import React, { useState } from 'react';

function TodoForm({ onAdd }) {
  const [input, setInput] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    await onAdd(input);
    setInput('');
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ajouter une tâche..."
        autoFocus
      />
      <button type="submit" className="btn-add">
        ➕ Ajouter
      </button>
    </form>
  );
}

export default TodoForm;