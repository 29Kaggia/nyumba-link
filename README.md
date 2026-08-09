# House Hunt Nairobi

House Hunt Nairobi is a full-stack property-listing application for browsing homes, saving favourites, arranging viewings, and managing listings. It supports three user roles: tenants, owners, and administrators.

## Technology

| Area | Technology |
| --- | --- |
| Client | React 19, Vite, React Router, Axios, Tailwind CSS |
| API | PHP 8.2+, CakePHP 5 |
| Database | MySQL-compatible database via CakePHP ORM |
| Authentication | JWT (`Authorization: Bearer <token>`) |

## Features

- Public property search and listing-detail pages.
- Tenant sign-up, login, saved favourites, and viewing requests.
- Owner dashboard for managing their own listings, images, profile contact details, and viewing-request statuses.
- Admin dashboard for managing all listings and creating owner accounts.
- Multiple property photos, including a selected primary image.

## Roles and permissions

| Role | Capabilities |
| --- | --- |
| Tenant | Browse listings, create an account, save favourites, request viewings, and see their own requests. |
| Owner | Create, edit, and delete only listings assigned to their account; manage those listings’ images; view and respond to requests for them. |
| Admin | Manage all listings and listing images; create owner and admin accounts. |

An owner account must be created by an authenticated admin. The API rejects `role: "owner"` and `role: "admin"` sign-up requests from everyone else with HTTP `403`.

## Project structure

```text
house-hunt/
├── frontend/                 # React single-page application
│   └── src/
│       ├── pages/            # Screens for listings, dashboards, auth, etc.
│       └── api/axios.js      # API base URL and JWT request interceptor
├── backend/                  # CakePHP API
│   ├── src/Controller/       # API controllers
│   ├── src/Model/            # Entities, validation, and associations
│   ├── config/Migrations/    # Database schema migrations
│   └── seed.sql              # Optional Nairobi sample data
└── README.md
```

## Local setup

### Prerequisites

- Node.js and npm
- PHP 8.2 or later
- Composer
- MySQL or MariaDB

### 1. Configure and start the backend

```bash
cd backend
composer install
cp config/app_local.example.php config/app_local.php
```

Edit `config/app_local.php` and set the database `host`, `username`, `password`, and `database`. Create that database, then run:

```bash
bin/cake migrations migrate
bin/cake server -p 8765
```

The API is then available at `http://localhost:8765`.

Optional: load the example users and Nairobi listings after running migrations. Use your database client to execute [`backend/seed.sql`](backend/seed.sql). The seeded users all use the password `password123`; the admin account is `admin2@househunt.co.ke`.

### 2. Configure and start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite prints the local application URL (normally `http://localhost:5173`). The frontend currently targets `http://localhost:8765`; change [`frontend/src/api/axios.js`](frontend/src/api/axios.js) if the API uses another address or port.

## Main frontend routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` and `/listings` | Public | Browse properties |
| `/listings/:id` | Public | Property details |
| `/login`, `/signup` | Public | Tenant authentication and registration |
| `/favorites` | Signed-in tenant | Saved listings |
| `/viewing-requests` | Signed-in tenant | Tenant viewing requests |
| `/admin` | Admin | Listing administration dashboard |
| `/admin/owners` | Admin | Create an owner account |
| `/owner-dashboard` | Owner | Owner’s listings and viewing requests |
| `/owner-profile` | Owner | Owner contact details |

## API overview

Send JSON to ordinary endpoints. Listing creation and updates may use `multipart/form-data` for `listing_images` uploads. Authenticated requests require:

```http
Authorization: Bearer <JWT>
```

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| `POST` | `/users/login` | Sign in and receive a 24-hour JWT | Public |
| `POST` | `/users/signup` | Create a tenant; admins may create owners/admins | Public / Admin by role |
| `GET`, `PATCH` | `/users/profile` | Read or update the signed-in owner’s public details | Owner |
| `GET` | `/listings` | List properties | Public |
| `GET` | `/listings/:id` | Get a property and its images | Public |
| `POST` | `/listings` | Create a listing | Owner or Admin |
| `PATCH`, `PUT` | `/listings/:id` | Update a listing | Its owner or Admin |
| `DELETE` | `/listings/:id` | Delete a listing | Its owner or Admin |
| `GET` | `/listings/owner-dashboard` | Get the signed-in owner’s listings | Owner |
| `GET`, `POST`, `DELETE` | `/favorites` | List, save, or remove favourites | Signed-in user |
| `GET`, `POST`, `PATCH` | `/viewing-requests` | List, create, or update viewing requests | Tenant/Owner, action dependent |
| `GET`, `POST`, `PATCH`, `DELETE` | `/listing-images` | Manage listing-image records | Auth and ownership checks apply to changes |

CakePHP resource routes also provide standard paths such as `/favorites/:id`, `/viewing-requests/:id`, and `/listing-images/:id`.

## Common workflows

### Add an owner as an admin

1. Log in with an account whose `users.role` is `admin`.
2. Open **Owners** in the sidebar (`/admin/owners`).
3. Enter the owner’s name, unique email, optional phone, and a password of at least eight characters.
4. Submit the form. The browser includes the saved JWT automatically.

If the API returns “Only admins can create admin or owner accounts,” log out and back in as an admin. JWTs expire after 24 hours.

### Create a listing as an owner

1. Log in as an owner and open **My Listings**.
2. Create a listing. The API sets `admin_id` to the signed-in owner, preventing an owner from assigning it to someone else.
3. Add images; the first uploaded image becomes primary unless a primary image is selected.

## Data model

```text
users (admin | owner | tenant)
  ├── listings (admin_id → users.id)
  │     ├── listing_images (listing_id → listings.id)
  │     └── viewing_requests (listing_id → listings.id)
  ├── viewing_requests (tenant_id → users.id)
  └── favorites (user_id → users.id, listing_id → listings.id)
```

## Verification commands

```bash
# Frontend
cd frontend
npm run lint
npm run build

# Backend
cd backend
composer test
composer run cs-check
```

## Security and deployment notes

- The current JWT signing key is defined directly in `backend/src/Application.php` and `backend/src/Controller/UsersController.php`. Replace it with a long, environment-provided secret before deployment, and keep the signing and verification values identical.
- `config/app_local.php` contains local credentials and should not be committed.
- CORS currently permits all origins for local development. Restrict `Access-Control-Allow-Origin` to the deployed frontend’s domain in production.
- Use HTTPS, a production database account with least privilege, and a proper file-storage strategy for uploaded images before production use.
# nyumba-link
