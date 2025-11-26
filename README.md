# TaskFlow

TaskFlow je napredna platforma za upravljanje projektima i timovima. Aplikacija omogućuje organizaciju zadataka, praćenje napretka i povećanje produktivnosti tima kroz intuitivno sučelje i moćne alate za suradnju.

## Funkcionalnosti

### Klijent (30 bodova)
- ✅ **Intuitivni i čist prikaz** - Moderni, čist dizajn s gradijentima i animacijama
- ✅ **Tri glavna view-a**:
  - **Dashboard** - Pregled aktivnih projekata i zadataka
  - **Profil** - Upravljanje korisničkim profilom s upload funkcionalnosti
  - **O nama** - Informacije o TaskFlow platformi i timu
- ✅ **Responsive design** - Prilagođeno za sve uređaje s flex/grid layout-om i media queries

### Poslužitelj (20 bodova)
- ✅ **CRUD operacije za 2 entiteta**:
  - **Users** - Upravljanje korisnicima (Create, Read, Update, Delete)
  - **Tasks** - Upravljanje zadacima (Create, Read, Update, Delete)
- ✅ **Poziv vanjskog API-ja** - Visual Crossing API s fallback simulacijom

### Integracija (10 bodova)
- ✅ **Upload/Download funkcionalnost** - Upload profilnih slika s validacijom i prikazom

## Tehnologije

### Frontend
- Angular 20
- TypeScript
- SCSS
- Responsive Design (Flex/Grid)

### Backend
- Node.js
- Express.js
- MongoDB
- Multer (file upload)
- Axios (HTTP client)
- CORS

## Instalacija i pokretanje

### Preduvjeti
- Node.js (v18 ili noviji)
- MongoDB (lokalno ili MongoDB Atlas)
- npm ili yarn

### Koraci

1. **Kloniraj repozitorij**
```bash
cd /Users/jana/projektzavecuocjenu3/taskflow-app
```

2. **Instaliraj sve dependencies**
```bash
npm run install-all
```

3. **Pokreni MongoDB**
```bash
# Lokalno
mongod

# Ili koristi MongoDB Atlas connection string
```

4. **Pokreni aplikaciju**
```bash
# Pokreni i frontend i backend
npm run dev

# Ili pokreni odvojeno:
npm run client  # Frontend na http://localhost:4200
npm run server  # Backend na http://localhost:5000
```

## API Endpoints

### Users
- `GET /api/users` - Dohvati sve korisnike
- `POST /api/users` - Kreiraj novog korisnika
- `GET /api/users/:id` - Dohvati korisnika po ID-u
- `PUT /api/users/:id` - Ažuriraj korisnika
- `DELETE /api/users/:id` - Obriši korisnika

### Tasks
- `GET /api/tasks` - Dohvati sve zadatke
- `POST /api/tasks` - Kreiraj novi zadatak
- `PUT /api/tasks/:id` - Ažuriraj zadatak
- `DELETE /api/tasks/:id` - Obriši zadatak

### Upload
- `POST /api/upload-profile` - Upload profilne slike

### External API
- `GET /api/weather` - Visual Crossing API s fallback simulacijom

### Health Check
- `GET /api/health` - Provjera statusa servera

## Struktura projekta

```
taskflow-app/
├── src/
│   └── app/
│       ├── components/
│       │   ├── home/          # Početna stranica s weather sekcijom
│       │   ├── profile/       # Profil korisnika
│       │   ├── about/         # O aplikaciji
│       │   ├── tasks/         # Upravljanje zadacima
│       │   └── admin/         # Admin panel
│       ├── app.html           # Glavni template
│       ├── app.scss           # Globalni stilovi
│       └── app.routes.ts      # Routing
├── server/
│   ├── server.js              # Node.js server
│   ├── package.json           # Server dependencies
│   └── uploads/               # Uploaded files
└── package.json               # Glavni package.json
```

## Responsive Design

Aplikacija koristi:
- **Flexbox** za navigaciju i layout
- **CSS Grid** za feature cards i tech grid
- **Media queries** za responsive breakpoints:
  - Desktop: > 768px
  - Tablet: 768px - 480px
  - Mobile: < 480px

## Napomene

- Upload datoteka ograničen na 5MB
- Podržani formati slika: JPEG, JPG, PNG, GIF
- MongoDB baza podataka: `simpleapp`
- CORS omogućen za development
- Weather API koristi Visual Crossing s fallback simulacijom
- Aplikacija ima duplikate User CRUD operacija (namjerno zadržano)