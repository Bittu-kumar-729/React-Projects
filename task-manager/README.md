# Daylist — Task Manager

A small personal planner built with React, Vite and CSS. Tasks stay in the current browser using localStorage; there is no account or backend.

## Features

- Add, edit, complete and delete tasks.
- Set an optional deadline, priority and notes.
- Search tasks and filter by status, including overdue tasks.
- Sort by creation time, due date or priority.
- See task counts and completion progress.
- Keep tasks after refreshing the page, if browser storage is available.

## Run

From the root of the repository, install dependencies with `npm install` and run `npm run dev:tasks`. To build only this application, run `npm run build --workspace task-manager`.

## How the code works

- `src/App.jsx` manages task state and contains the form and task-list components.
- `src/tasks.js` contains the pure helpers for validation, local dates, filtering, sorting and statistics.
- The `useEffect` hook saves tasks to the browser whenever the task list changes.
- `test/tasks.test.js` checks filtering, sorting, overdue dates and storage parsing.

Try adding a confirmation or undo feature for deletion, or add custom categories as another practice exercise.
