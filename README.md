# Blogify — Modern Full-Stack Integrated Blogging Platform

A responsive React blogging platform built from the Figma specification and fully integrated with the **Blogify REST API** (`https://blogify-oquvchi.vercel.app`).

## Features

- **Public Blog Experience**
  - **Home (`/`)**: Hero showcase, platform highlights, and live **Latest Posts** (`GET /api/posts?limit=3`).
  - **Explore Posts (`/posts`)**: Debounced live search, dynamic category tabs (`GET /api/categories`), and multi-page pagination (`GET /api/posts`).
  - **Post Detail (`/posts/:id`)**: Rich Markdown article rendering, view counter, author/date metadata, and **Related Posts** (`GET /api/posts/:id`).
- **Authentication & Route Protection**
  - **Admin Login (`/login`)**: JWT authentication (`POST /api/auth/login`), persistent session storage, automatic `401` token-expiry logout, `ProtectedRoute` for `/admin/*`, and `GuestRoute` for `/login`.
- **Admin Dashboard & Full CRUD**
  - **Dashboard (`/admin`)**: Real-time statistics (`GET /api/stats`) + quick post management.
  - **All Posts (`/admin/posts`)**: Search, category filter, `Published` / `Draft` admin status filter, pagination, edit, and delete (`DELETE /api/posts/:id`).
  - **Create & Edit Post (`/admin/create`, `/admin/posts/:id/edit`)**: Full form supporting `POST /api/posts` and `PUT /api/posts/:id`, drag-and-drop/file image compression or URL input, and `Published` / `Draft` publishing workflow.
- **Responsive Design**: Tailored layouts across Desktop (`1280px+`), Tablet (`768px–1100px`), and Mobile (`320px–767px`) with mobile navigation and slide-over admin sidebar drawer.

## Admin Demo Credentials

- **Login**: `admin`
- **Password**: `admin123`

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```
