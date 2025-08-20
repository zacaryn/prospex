# Prospex CRM

A modern CRM application for freelancers and small businesses to manage client relationships and project workflows.

## Core Features

- **Contact Management** - Full CRUD operations with detailed client information
- **Visual Pipeline** - Kanban-style workflow (Prospect → Active → Completed)
- **Task System** - Per-contact tasks with priorities and due dates
- **Dashboard** - Key metrics and upcoming reminders
- **Search & Filtering** - Real-time search across contacts and categories

## Tech Stack

**Frontend:** React, TypeScript, Tailwind CSS, React Router  
**Backend:** Python, FastAPI, SQLAlchemy  
**Database:** SQLite  

## Quick Start

```bash
# Install dependencies
pip install -r requirements.txt
npm install --legacy-peer-deps

# Start application
start-crm.bat
```

**Access:** http://localhost:3000  
**API Docs:** http://localhost:8000/docs

## Development

```bash
# Backend
cd backend && python -m uvicorn main:app --reload --port 8000

# Frontend
npm start
```

## Project Structure

```
├── backend/app/          # FastAPI application
├── src/                  # React frontend
├── database.example.sql  # Database schema
└── env.example          # Environment template
```
