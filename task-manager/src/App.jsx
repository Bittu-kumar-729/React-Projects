import React, { useEffect, useState } from 'react'
import {
  blankTask,
  formatDue,
  getVisibleTasks,
  isOverdue,
  localDate,
  parseTasks,
  stats,
  storageKey,
} from './tasks.js'

const filters = [
  ['all', 'All tasks'],
  ['open', 'Open'],
  ['done', 'Completed'],
  ['overdue', 'Overdue'],
]

function loadTasks() {
  try {
    return parseTasks(localStorage.getItem(storageKey))
  } catch {
    return []
  }
}

function TaskForm({ form, onChange, onSubmit, editing, onCancel }) {
  return (
    <form className="task-form panel" onSubmit={onSubmit}>
      <h2>{editing ? 'Edit task' : 'Add a task'}</h2>
      <label htmlFor="title">Task name</label>
      <input
        id="title"
        value={form.title}
        onChange={onChange}
        name="title"
        placeholder="e.g. Practise binary search"
        maxLength={100}
        required
      />
      <label htmlFor="notes">Notes <span className="muted">(optional)</span></label>
      <textarea
        id="notes"
        value={form.notes}
        onChange={onChange}
        name="notes"
        placeholder="What needs to be done?"
        rows="3"
        maxLength={500}
      />
      <div className="form-row">
        <div>
          <label htmlFor="due">Due date</label>
          <input id="due" type="date" name="due" value={form.due} onChange={onChange} />
        </div>
        <div>
          <label htmlFor="priority">Priority</label>
          <select id="priority" name="priority" value={form.priority} onChange={onChange}>
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>
      <button className="primary" type="submit">
        {editing ? 'Save changes' : 'Add task'}
      </button>
      {editing && (
        <button className="secondary" type="button" onClick={onCancel}>
          Cancel edit
        </button>
      )}
    </form>
  )
}

function TaskRow({ task, today, onToggle, onEdit, onDelete }) {
  const overdue = isOverdue(task, today)
  return (
    <li className={'task-row' + (task.completed ? ' completed' : '')}>
      <label className="check-task">
        <input
          type="checkbox"
          checked={task.completed}
          aria-label={'Mark ' + task.title + (task.completed ? ' open' : ' complete')}
          onChange={() => onToggle(task.id)}
        />
      </label>
      <div className="task-detail">
        <strong>{task.title}</strong>
        {task.notes && <p>{task.notes}</p>}
        <div className="task-meta">
          <span className={'priority ' + task.priority}>
            {task.priority} priority
          </span>
          <span className={overdue ? 'overdue' : ''}>
            {overdue && 'Overdue · '}
            {formatDue(task.due)}
          </span>
        </div>
      </div>
      <div className="task-actions">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={'Edit ' + task.title}
        >
          Edit
        </button>
        <button
          className="danger"
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={'Delete ' + task.title}
        >
          Delete
        </button>
      </div>
    </li>
  )
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [form, setForm] = useState(blankTask)
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recent')
  const [storageError, setStorageError] = useState(false)
  const [notice, setNotice] = useState('')

  // Save changes whenever the task list is updated.
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [tasks])

  const today = localDate()
  const summary = stats(tasks, today)
  const visible = getVisibleTasks(tasks, filter, query, sort, today)
  const completedPercent = summary.total
    ? Math.round(summary.done * 100 / summary.total)
    : 0

  function changeForm(event) {
    const { name, value } = event.target
    setForm(previous => ({ ...previous, [name]: value }))
  }

  function cancelEdit() {
    setEditing(null)
    setForm({ ...blankTask })
  }

  function saveTask(event) {
    event.preventDefault()
    const title = form.title.trim()
    if (!title) {
      setNotice('Please enter a task name.')
      return
    }
    const details = { ...form, title, notes: form.notes.trim() }
    if (editing) {
      setTasks(previous => previous.map(task =>
        task.id === editing ? { ...task, ...details } : task
      ))
      setNotice('Task updated.')
    } else {
      const id = globalThis.crypto?.randomUUID?.()
        || Date.now() + '-' + Math.random().toString(36).slice(2)
      setTasks(previous => [
        ...previous,
        { ...details, id, completed: false, created: Date.now() },
      ])
      setFilter('all')
      setQuery('')
      setNotice('Task added.')
    }
    cancelEdit()
  }

  function toggleTask(id) {
    setTasks(previous => previous.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
    setNotice('Task status updated.')
  }

  function editTask(task) {
    setEditing(task.id)
    setForm({
      title: task.title,
      notes: task.notes,
      priority: task.priority,
      due: task.due,
    })
    document.getElementById('title')?.focus()
  }

  function deleteTask(id) {
    setTasks(previous => previous.filter(task => task.id !== id))
    if (editing === id) {
      cancelEdit()
    }
    setNotice('Task deleted.')
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">✓</span>
          {' daylist.'}
        </div>
        <span className="date">
          {new Date().toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </span>
      </header>
      <section className="intro">
        <div>
          <p className="eyebrow">Personal planner</p>
          <h1>Make space for what matters.</h1>
        </div>
        <div className="progress">
          <div className="progress-label">
            <span>Task progress</span>
            <strong>{completedPercent}%</strong>
          </div>
          <progress value={completedPercent} max={100} aria-label="Task completion" />
        </div>
      </section>
      <section className="stats" aria-label="Task statistics">
        {[
          ['Total tasks', summary.total],
          ['Open', summary.open],
          ['Completed', summary.done],
          ['Overdue', summary.overdue],
        ].map(([label, value]) => (
          <div className="stat panel" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </section>
      <div className="workspace">
        <aside>
          <TaskForm
            form={form}
            onChange={changeForm}
            onSubmit={saveTask}
            editing={editing}
            onCancel={cancelEdit}
          />
        </aside>
        <section className="panel task-list">
          <div className="list-title">
            <h2>My tasks</h2>
            <span>{visible.length} shown</span>
          </div>
          <div className="filters" aria-label="Filter tasks">
            {filters.map(([key, label]) => (
              <button
                type="button"
                key={key}
                aria-pressed={filter === key}
                className={filter === key ? 'selected' : ''}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="list-tools">
            <input
              aria-label="Search tasks"
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search tasks"
            />
            <select
              aria-label="Sort tasks"
              value={sort}
              onChange={event => setSort(event.target.value)}
            >
              <option value="recent">Newest first</option>
              <option value="due">Due date</option>
              <option value="priority">Priority</option>
            </select>
          </div>
          {visible.length ? (
            <ul className="tasks">
              {visible.map(task => (
                <TaskRow
                  key={task.id}
                  task={task}
                  today={today}
                  onToggle={toggleTask}
                  onEdit={editTask}
                  onDelete={deleteTask}
                />
              ))}
            </ul>
          ) : (
            <div className="empty">
              <span aria-hidden="true">✓</span>
              <h3>{tasks.length ? 'No matching tasks' : 'A fresh start'}</h3>
              <p>
                {tasks.length
                  ? 'Try a different filter or search.'
                  : 'Add your first task using the form.'}
              </p>
            </div>
          )}
          <p role="status" className="notice">{notice}</p>
        </section>
      </div>
      <footer>
        {storageError
          ? 'Storage is unavailable. Changes may be lost when you refresh.'
          : 'Tasks are saved in this browser.'}
      </footer>
    </main>
  )
}
