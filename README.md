# CarBond — Car Dealership Management System

A Next.js app that simulates a car dealership management system with inventory, sales, reports, user management, and role-based access control.

## Features

- **Car Inventory** — Add, edit, delete, search, and filter vehicles
- **Sales Management** — Record sales and track buyer information
- **Reports & Analytics** — Revenue, sales trends, inventory by status, top makes
- **User Management** — Add/edit users with role-based access
- **Access Profiles** — 4 roles: Admin, Manager, Sales, Viewer (each with different permissions)

## Demo Login

Use any of these emails (password can be anything for demo):

| Email | Role | Permissions |
|-------|------|-------------|
| admin@carbond.com | Admin | Full access |
| manager@carbond.com | Manager | All except user management |
| sales@carbond.com | Sales | View inventory, create sales, view reports |
| viewer@carbond.com | Viewer | View only, no edits or new sales |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with one of the demo accounts.

## Project Structure

```
src/
├── app/           # Next.js App Router pages
├── components/    # Layout, Sidebar, etc.
└── lib/           # Types, mock data, global store
```
