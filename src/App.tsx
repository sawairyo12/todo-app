import { useState, useRef, useEffect } from 'react'
import type { KeyboardEvent } from 'react'
import { useTodos } from './useTodos'
import type { Todo, FilterType } from './types'
import './App.css'

interface TodoItemProps {
  todo: Todo
  onToggle: () => void
  onDelete: () => void
  onEdit: (text: string) => void
}

function TodoItem({ todo, onToggle, onDelete, onEdit }: TodoItemProps) {
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(todo.text)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  const startEdit = () => {
    setEditText(todo.text)
    setEditing(true)
  }

  const saveEdit = () => {
    onEdit(editText)
    setEditing(false)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') saveEdit()
    if (e.key === 'Escape') {
      setEditText(todo.text)
      setEditing(false)
    }
  }

  if (editing) {
    return (
      <li className="todo-item editing">
        <input
          ref={inputRef}
          className="edit-input"
          value={editText}
          onChange={e => setEditText(e.target.value)}
          onBlur={saveEdit}
          onKeyDown={handleKeyDown}
        />
      </li>
    )
  }

  return (
    <li className={`todo-item${todo.completed ? ' completed' : ''}`}>
      <label className="checkbox-wrapper" title="完了切り替え">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={onToggle}
          className="checkbox"
        />
        <span className="checkmark" />
      </label>
      <span
        className="todo-text"
        onDoubleClick={startEdit}
        title="ダブルクリックで編集"
      >
        {todo.text}
      </span>
      <button className="delete-btn" onClick={onDelete} aria-label="削除">
        ✕
      </button>
    </li>
  )
}

const FILTER_LABELS: Record<FilterType, string> = {
  all: 'すべて',
  active: '未完了',
  completed: '完了済み',
}
const FILTERS: FilterType[] = ['all', 'active', 'completed']

export default function App() {
  const [inputValue, setInputValue] = useState('')
  const {
    todos,
    filter,
    setFilter,
    addTodo,
    toggleTodo,
    deleteTodo,
    editTodo,
    clearCompleted,
    toggleAll,
    activeCount,
    completedCount,
    totalCount,
  } = useTodos()

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      addTodo(inputValue)
      setInputValue('')
    }
  }

  const allCompleted = totalCount > 0 && activeCount === 0

  return (
    <div className="container">
      <div className="card">
        <header className="app-header">
          <h1 className="title">todos</h1>
          <div className="input-row">
            {totalCount > 0 && (
              <button
                className={`toggle-all-btn${allCompleted ? ' rotated' : ''}`}
                onClick={toggleAll}
                title={allCompleted ? 'すべて未完了にする' : 'すべて完了にする'}
              >
                ❯
              </button>
            )}
            <input
              className="new-todo-input"
              type="text"
              placeholder="タスクを入力して Enter で追加..."
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={handleInputKeyDown}
              autoFocus
            />
          </div>
        </header>

        {todos.length > 0 && (
          <ul className="todo-list">
            {todos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={() => toggleTodo(todo.id)}
                onDelete={() => deleteTodo(todo.id)}
                onEdit={text => editTodo(todo.id, text)}
              />
            ))}
          </ul>
        )}

        {todos.length === 0 && (
          <div className="empty-state">
            {totalCount === 0 ? (
              <>
                <div className="empty-icon">☑</div>
                <p className="empty-title">タスクがありません</p>
                <p className="empty-hint">上の入力欄からタスクを追加してください</p>
              </>
            ) : (
              <p className="empty-title">該当するタスクがありません</p>
            )}
          </div>
        )}

        {totalCount > 0 && (
          <footer className="app-footer">
            <span className="count">
              <strong>{activeCount}</strong> 件残っています
            </span>
            <div className="filters">
              {FILTERS.map(f => (
                <button
                  key={f}
                  className={`filter-btn${filter === f ? ' active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {FILTER_LABELS[f]}
                </button>
              ))}
            </div>
            {completedCount > 0 && (
              <button className="clear-btn" onClick={clearCompleted}>
                完了済みを削除
              </button>
            )}
          </footer>
        )}
      </div>
    </div>
  )
}
