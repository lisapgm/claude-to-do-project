"use client";

import { useState, useEffect } from "react";
import { Todo } from "@/types/todo";
import TodoForm from "@/components/TodoForm";
import TodoItem from "@/components/TodoItem";

const STORAGE_KEY = "todos";

function loadTodos(): Todo[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return parsed.map((t: Todo) => ({ ...t, createdAt: new Date(t.createdAt) }));
  } catch {
    return [];
  }
}

type Filter = "all" | "active" | "completed";

export default function HomePage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setTodos(loadTodos());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }
  }, [todos, hydrated]);

  function addTodo(text: string) {
    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        text,
        completed: false,
        createdAt: new Date(),
      },
      ...prev,
    ]);
  }

  function toggleTodo(id: string) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  function deleteTodo(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function clearCompleted() {
    setTodos((prev) => prev.filter((t) => !t.completed));
  }

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  const filterLabels: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "completed", label: "Completed" },
  ];

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {activeCount} task{activeCount !== 1 ? "s" : ""} remaining
          </p>
        </div>

        {/* Add task form */}
        <div className="mb-4">
          <TodoForm onAdd={addTodo} />
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 mb-4 bg-white border border-gray-100 rounded-lg p-1 shadow-sm">
          {filterLabels.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
                filter === key
                  ? "bg-blue-600 text-white"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Task list */}
        {!hydrated ? null : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">
            {filter === "completed"
              ? "No completed tasks yet."
              : filter === "active"
              ? "No active tasks — you're all caught up!"
              : "No tasks yet. Add one above!"}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
              />
            ))}
          </div>
        )}

        {/* Footer */}
        {completedCount > 0 && (
          <div className="mt-4 text-right">
            <button
              onClick={clearCompleted}
              className="text-xs text-gray-400 hover:text-red-400 transition-colors"
            >
              Clear {completedCount} completed
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
