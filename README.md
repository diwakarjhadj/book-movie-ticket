# 🎬 Movie Booking API (Express + Prisma + SQLite)

A demoable backend that satisfies the spec: movies, theaters, halls with layouts, showtimes, seat maps, group booking with contiguous seats, alternative suggestions, concurrency-safe bookings, and analytics.

---

## 🚀 Quick Start (Local)

```bash
cd movie-booking-api
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run dev
```

The API will run at **http://localhost:3000**

---

## ⚙️ Env

Uses SQLite by default:
```
DATABASE_URL="file:./dev.db"
```

To use Postgres (e.g., Neon, Supabase, Railway), set:
```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DB?schema=public"
```

Then run:
```bash
npm run prisma:deploy
```

---

## 📌 Key Endpoints

### 🎥 Movies
- `GET /movies`
- `POST /movies`
- `PUT /movies/:id`
- `DELETE /movies/:id`

👉 Example:
```bash
curl -X POST http://localhost:3000/movies   -H "Content-Type: application/json"   -d '{"title":"Inception","price":250}'
```

---

### 🎭 Theaters
- `GET /theaters`
- `POST /theaters`
- `PUT /theaters/:id`
- `DELETE /theaters/:id`

👉 Example:
```bash
curl -X POST http://localhost:3000/theaters   -H "Content-Type: application/json"   -d '{"name":"PVR Cinemas","location":"Mumbai"}'
```

---

### 🏛️ Halls
- `GET /halls`
- `POST /halls`
- `PUT /halls/:id`
- `DELETE /halls/:id`
- `PUT /halls/:id/layout` – replace hall rows

👉 Example:
```bash
curl -X POST http://localhost:3000/halls   -H "Content-Type: application/json"   -d '{"theaterId":1,"name":"Hall 1"}'
```

---

### 🪑 Rows
- Add row layout to a hall

👉 Example:
```bash
curl -X POST http://localhost:3000/rows   -H "Content-Type: application/json"   -d '{"hallId":1,"label":"A","seatCount":8}'
```

---

### ⏰ Shows
- `GET /shows`
- `POST /shows`
- `PUT /shows/:id`
- `DELETE /shows/:id`
- `GET /shows/:id/seats` – booked vs empty seats for a show

👉 Example:
```bash
curl -X POST http://localhost:3000/shows   -H "Content-Type: application/json"   -d '{"movieId":1,"hallId":1,"startTime":"2025-09-05T18:00:00Z"}'
```

👉 Get seat map:
```bash
curl http://localhost:3000/shows/1/seats
```

---

### 🎟️ Booking
- `POST /bookings`

👉 Option 1: Explicit seats
```bash
curl -X POST http://localhost:3000/bookings   -H "Content-Type: application/json"   -d '{
    "showId": 1,
    "seats": [
      {"rowLabel":"A","seatNumber":3},
      {"rowLabel":"A","seatNumber":4}
    ]
  }'
```

👉 Option 2: Group booking contiguous seats
```bash
curl -X POST http://localhost:3000/bookings   -H "Content-Type: application/json"   -d '{"showId": 1, "groupSize": 4}'
```

📌 Notes:  
- Concurrency-safe (unique DB constraint).  
- If contiguous seats are unavailable, API returns `409` with `suggestions`.  

---

### 📊 Analytics (BONUS)
- `GET /analytics/movie?movieId=1&from=2025-08-01&to=2025-08-31`

👉 Example:
```bash
curl "http://localhost:3000/analytics/movie?movieId=1&from=2025-08-01&to=2025-08-31"
```

Returns:
```json
{
  "tickets": 25,
  "gmvCents": 62500,
  "gmv": 625.0
}
```

---

## ✅ Business Rules Encoded
- Each hall row has `seatCount >= 6`.
- Bookings require contiguous seats in the same row (no gaps).
- Layout is flexible: rows can have different seat counts (>=6).

---

## ☁️ Deploy (Free-ish)
- **Render**: 
  - Build Command:  
    ```bash
    npm ci && npx prisma generate && npm run prisma:deploy
    ```
  - Start Command:  
    ```bash
    npm start
    ```
  - Use Neon (free Postgres) for `DATABASE_URL`.

- **Railway**: Add Postgres plugin, set `DATABASE_URL`.

- **Fly.io**: Dockerize if needed.

---

## 🔒 Notes
- This is a demo. For production, add:
  - Authentication & authorization  
  - Rate limiting  
  - Idempotency keys  
  - Seat holds with expiration  
  - Smarter show suggestions  
