# CampaignPro — Full Stack Email Campaign Manager System

CampaignPro is a full-stack bulk email marketing platform built with **Spring Boot 3.5.4 (Java 21)**, **MongoDB Atlas**, **Spring Security + JWT**, and **React + TypeScript + Redux Toolkit + TailwindCSS**.

## Live Deployment & API Documentation
- **Live Web Application:** http://65.2.75.232
- **Swagger API Documentation:** http://65.2.75.232/swagger-ui/index.html
- **GitHub Repository:** https://github.com/mownasri7820/campaignpro-email-manager
- **Cloud Infrastructure:** AWS EC2 (Ubuntu) + Docker + Nginx Reverse Proxy + MongoDB Atlas

## Features
- **User & Role Management**: JWT-based authentication, profile updates, and Role-Based Access Control (`ROLE_USER`, `ROLE_ADMIN`).
- **Centralized Contact Management**: Full CRUD, search & group filtering, CSV bulk upload, and 1-click unsubscribe compliance.
- **Email Template Designer**: Rich-text HTML templates with dynamic placeholders (`{{firstName}}`, `{{lastName}}`, `{{email}}`) and live preview.
- **Campaign Lifecycle & Scheduler**: Save drafts, send immediately (async bulk dispatch), or schedule for future delivery via background cron worker.
- **Reliable Delivery & Retry**: SMTP delivery with automatic `@Retryable` exponential backoff on transient failures.
- **Real-Time Tracking**: `1x1` open-tracking pixel, click-through URL tracking redirects, and unsubscribe links.
- **Analytics & Admin Dashboards**: Delivery rate, open rate, click rate charts (`Recharts`), user management, and platform-wide audit visibility.

## Folder Structure
```text
campaignpro-email-manager/
├── backend/    # Spring Boot 3.5.4 REST API + Swagger UI + Dockerfile
├── frontend/   # Vite + React + TypeScript + Redux Toolkit + TailwindCSS
└── README.md
```

## Quick Start
### 1. Backend (`/backend`)
Set environment variables (see `backend/.env.example`):
```bash
cd backend
./mvnw spring-boot:run
```
Swagger UI: `http://localhost:8080/swagger-ui/index.html`

### 2. Frontend (`/frontend`)
```bash
cd frontend
npm install
npm run dev
```
App URL: `http://localhost:5173`
