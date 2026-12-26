import test from 'node:test'
import assert from 'node:assert/strict'
import { formatDue, getVisibleTasks, isOverdue, localDate, parseTasks, stats } from '../src/tasks.js'

const task = (id, changes = {}) => ({
  id,
  title: 'Task ' + id,
  notes: '',
  priority: 'normal',
  due: '',
  completed: false,
  created: 1,
  ...changes,
})
const tasks = [
  task('a', { due: '2026-01-01', priority: 'high' }),
  task('b', { completed: true, due: '2026-01-02' }),
  task('c', { notes: 'Study React', created: 2, priority: 'low' }),
]

test('reads valid stored tasks and handles invalid JSON', () => {
  assert.deepEqual(parseTasks(JSON.stringify([...tasks, {}])), tasks)
  assert.deepEqual(parseTasks('broken'), [])
  assert.deepEqual(parseTasks('null'), [])
})

test('completed tasks are not overdue', () => {
  assert.equal(isOverdue(tasks[0], '2026-02-01'), true)
  assert.equal(isOverdue(tasks[1], '2026-02-01'), false)
  assert.equal(isOverdue(tasks[2], '2026-02-01'), false)
})

test('calculates statistics', () => {
  assert.deepEqual(stats(tasks, '2026-02-01'), {
    total: 3,
    open: 2,
    done: 1,
    overdue: 1,
  })
})

test('searches, filters and sorts without changing input', () => {
  assert.deepEqual(
    getVisibleTasks(tasks, 'all', 'react', 'recent').map(t => t.id),
    ['c'],
  )
  assert.deepEqual(
    getVisibleTasks(tasks, 'done', '', 'recent').map(t => t.id),
    ['b'],
  )
  assert.deepEqual(
    getVisibleTasks(tasks, 'overdue', '', 'recent', '2026-02-01').map(t => t.id),
    ['a'],
  )
  assert.deepEqual(
    getVisibleTasks(tasks, 'all', '', 'due').map(t => t.id),
    ['a', 'b', 'c'],
  )
  assert.deepEqual(
    getVisibleTasks(tasks, 'all', '', 'recent').map(t => t.id),
    ['c', 'a', 'b'],
  )
  assert.deepEqual(tasks.map(t => t.id), ['a', 'b', 'c'])
})

test('formats local dates', () => {
  assert.equal(localDate(new Date(2026, 0, 5)), '2026-01-05')
  assert.equal(formatDue(''), 'No deadline')
})
