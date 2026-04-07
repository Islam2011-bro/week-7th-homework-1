import { useState, useEffect } from "react";

export default function App() {
  const [text, setText] = useState("");
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("none");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  // ⏱ таймер
  const [seconds, setSeconds] = useState(0);

  // 📦 загрузка из localStorage (один раз)
  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) {
      setTodos(JSON.parse(saved));
    }
  }, []);

  // 💾 сохранение в localStorage
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  // ⏱ запуск таймера
  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const total = todos.length;
  const done = todos.filter((t) => t.completed).length;
  const active = total - done;
  const progress = total === 0 ? 0 : Math.round((done / total) * 100);

  const addTodo = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;

    const newTodo = {
      id: Date.now(),
      text: value,
      completed: false,
    };

    setTodos((prev) => [...prev, newTodo]);
    setText("");
  };

  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const completeTodo = (id) => {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  };

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const saveEdit = (id) => {
    const value = editText.trim();
    if (!value) return;

    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text: value } : t))
    );
    setEditingId(null);
  };

  // 🔽 фильтр
  let filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "done") return t.completed;
    return true;
  });

  // ❗ НЕ мутируем — создаём копию
  let sortedTodos = [...filteredTodos];

  if (sort === "status") {
    sortedTodos.sort((a, b) => a.completed - b.completed);
  }

  if (sort === "alpha") {
    sortedTodos.sort((a, b) => a.text.localeCompare(b.text));
  }

  // ⏱ формат времени
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <div className="app">
      <h1>Todo App</h1>

      <form onSubmit={addTodo}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Напиши задачу"
        />
        <button type="submit">Добавить</button>
      </form>

      {/* фильтр */}
      <div>
        <button onClick={() => setFilter("all")}>Все</button>
        <button onClick={() => setFilter("active")}>Активные</button>
        <button onClick={() => setFilter("done")}>Выполненные</button>
      </div>

      {/* сортировка */}
      <div>
        <button onClick={() => setSort("status")}>По статусу</button>
        <button onClick={() => setSort("alpha")}>По алфавиту</button>
      </div>

      <ul>
        {sortedTodos.map((todo) => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => completeTodo(todo.id)}
            />

            {editingId === todo.id ? (
              <input
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveEdit(todo.id);
                  if (e.key === "Escape") setEditingId(null);
                }}
                autoFocus
              />
            ) : (
              <span
                onDoubleClick={() => startEdit(todo)}
                style={{
                  textDecoration: todo.completed ? "line-through" : "none",
                  cursor: "pointer",
                }}
              >
                {todo.text}
              </span>
            )}

            <button onClick={() => deleteTodo(todo.id)}>×</button>
          </li>
        ))}
      </ul>

      {/* 📊 статистика */}
      <div>
        <p>Всего: {total}</p>
        <p>Активные: {active}</p>
        <p>Выполнено: {done}</p>

        <div style={{ background: "#eee", height: 10 }}>
          <div
            style={{
              width: `${progress}%`,
              background: "green",
              height: "100%",
            }}
          />
        </div>

        <p>{progress}%</p>
      </div>

      {/* ⏱ время */}
      <p>
        Вы в приложении: {minutes} мин {secs} сек
      </p>
    </div>
  );
}