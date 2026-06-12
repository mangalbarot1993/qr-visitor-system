# QR Visitor Registration System

QR code scan karke visitors apna detail form fill karte hain, jo PostgreSQL database me save hota hai. Admin panel se data dekh sakte ho, search kar sakte ho, aur PDF/Excel me export kar sakte ho.

## Features

- **Public visitor form** (`/visit`) — QR code scan karne par yeh page khulta hai
  - Fields: Name, Phone, Email, Address, Purpose of Visit
- **Admin dashboard** (`/admin/dashboard`) — login-protected
  - Sabhi visitor records dekho
  - Name, phone, email, purpose se search karo
  - Excel export (`.xlsx`)
  - PDF export
- **QR code generator** — store ke liye scannable QR image banata hai

## Setup steps

### 1. PostgreSQL setup

PostgreSQL install karo (agar nahi hai), aur ek database banao:

```sql
CREATE DATABASE qr_visitor_db;
```

### 2. Project setup

```bash
npm install
cp .env.example .env
```

`.env` file edit karo aur apni values daalo:

- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` — apne PostgreSQL credentials
- `ADMIN_USERNAME`, `ADMIN_PASSWORD` — admin login ke liye (badal dena production me)
- `SESSION_SECRET` — koi random long string
- `FORM_URL` — jab aapki app live ho jaye, uska public URL (e.g. `https://yourstore.com/visit`). QR isi URL ko encode karega.

### 3. Database table banao

```bash
npm run init-db
```

Yeh `visitors` table create karega.

### 4. Server start karo

```bash
npm start
```

- Visitor form: `http://localhost:3000/visit`
- Admin login: `http://localhost:3000/admin/login`

### 5. QR code banao

```bash
npm run generate-qr
```

`store-qr.png` file banegi — isko print karke store entrance/counter pe laga do.

> **Important**: QR code generate karne se pehle `.env` me `FORM_URL` ko apne live/deployed URL pe set karo (localhost QR sirf testing ke liye hai — customers ka phone aapka local server access nahi kar sakta).

## Deployment note

Production me chalane ke liye, app ko kisi server/hosting (Render, Railway, VPS, etc.) par deploy karna hoga jisse koi bhi mobile internet se `/visit` page access kar sake. Database bhi cloud-hosted PostgreSQL (e.g. Supabase, Neon, Railway Postgres) use karo.

## Security notes

- Production me strong `ADMIN_PASSWORD` aur `SESSION_SECRET` use karo.
- HTTPS zaroor use karo (login cookies secure rehte hain).
- Agar zyada admins chahiye, to ek `admins` table bana ke bcrypt-hashed passwords store karna better hoga (abhi single admin `.env` se).
