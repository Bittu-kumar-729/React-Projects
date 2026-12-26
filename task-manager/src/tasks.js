export const storageKey = 'daylist.tasks.v1'
export const blankTask = {
  title: '',
  notes: '',
  priority: 'normal',
  due: '',
}

const priorities = {
  high: 0,
  normal: 1,
  low: 2,
}

export function isValidTask(task) {
  return (
    task !== null
    && typeof task === 'object'
    && typeof task.id === 'string'
    && typeof task.title === 'string'
    && typeof task.notes === 'string'
    && typeof task.due === 'string'
    && Object.hasOwn(priorities, task.priority)
    && typeof task.completed === 'boolean'
    && typeof task.created === 'number'
  )
}

export function parseTasks(value) {
  try {
    const tasks = JSON.parse(value)
    return Array.isArray(tasks) ? tasks.filter(isValidTask) : []
  } catch {
    return []
  }
}

export function localDate(now = new Date()) {
  const pad = number => String(number).padStart(2, '0')
  return [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
  ].join('-')
}

export function isOverdue(task, today = localDate()) {
  return !task.completed && Boolean(task.due) && task.due < today
}

export function stats(tasks, today = localDate()) {
  return {
    total: tasks.length,
    open: tasks.filter(task => !task.completed).length,
    done: tasks.filter(task => task.completed).length,
    overdue: tasks.filter(task => isOverdue(task, today)).length,
  }
}

export function getVisibleTasks(tasks, filter, query, sort, today = localDate()) {
  const search = query.trim().toLowerCase()
  return tasks.filter(task => {
    const matchesQuery = (task.title + ' ' + task.notes).toLowerCase().includes(search)
    const matchesFilter = filter === 'all'
      || (filter === 'open' && !task.completed)
      || (filter === 'done' && task.completed)
      || (filter === 'overdue' && isOverdue(task, today))
    return matchesQuery && matchesFilter
  }).sort((a, b) => {
    if (sort === 'due') {
      return (a.due || '9999-99-99').localeCompare(b.due || '9999-99-99')
    }
    if (sort === 'priority') {
      return priorities[a.priority] - priorities[b.priority]
    }
    return b.created - a.created
  })
}

export function formatDue(date) {
  return date
    ? new Date(date + 'T12:00:00').toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'No deadline'
}
