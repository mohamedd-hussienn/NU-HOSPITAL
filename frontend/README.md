# CareBridge Frontend

React + Vite frontend for the modular healthcare backend at `/api/v1/`.

## Stack

- React
- Vite
- TailwindCSS
- React Router DOM
- Axios with JWT refresh interceptor
- TanStack React Query
- Zustand
- React Hook Form
- Framer Motion
- Recharts
- Lucide React

## Run

```powershell
cd C:\Users\hp\Documents\Codex\2026-05-15\you-are-a-senior-software-architect\frontend
npm.cmd install
npm.cmd run dev -- --port 5173
```

Open:

```text
http://127.0.0.1:5173/
```

The Vite dev server proxies `/api` and `/media` to:

```text
http://127.0.0.1:8000
```

Start the Django backend first:

```powershell
cd C:\Users\hp\Documents\Codex\2026-05-15\you-are-a-senior-software-architect\backend
python manage.py runserver 127.0.0.1:8000
```
