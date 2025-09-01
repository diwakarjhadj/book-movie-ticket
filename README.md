
# Movie Booking API (Express + Prisma + SQLite)

A demoable backend that satisfies the spec: movies, theaters, halls with layouts, showtimes, seat maps, group booking with contiguous seats, alternative suggestions, concurrency-safe bookings, and analytics.

## Quick Start (Local)

```bash
cd movie-booking-api
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run dev
```

The API will run at `http://localhost:3000`.

## Env

Uses SQLite by default:
```
DATABASE_URL="file:./dev.db"
```

To use Postgres (e.g., Neon, Supabase, Railway), set:
```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DB?schema=public"
```
and run `npm run prisma:deploy` on your server.

## Key Endpoints

### CRUD
- `GET/POST/PUT/DELETE /movies`
- `GET/POST/PUT/DELETE /theaters`
- `GET/POST/PUT/DELETE /halls`
- `PUT /halls/:id/layout` – replace hall rows
- `GET/POST/PUT/DELETE /shows`
- `GET /shows/:id/seats` – booked vs empty seats for a show

### Booking
- `POST /bookings`
  - Body (option 1, provide explicit seats):
    ```json
    { "showId": 1, "seats": [{"rowLabel":"A","seatNumber":3},{"rowLabel":"A","seatNumber":4}] }
    ```
  - Body (option 2, group booking contiguous seats):
    ```json
    { "showId": 1, "groupSize": 4 }
    ```
  - **Concurrency**: Protected by unique constraint `(showId,rowLabel,seatNumber)` within a transaction.

- If contiguous seats are not available, returns `409` with `suggestions` of other shows with suitable blocks.

### Analytics (BONUS)
- `GET /analytics/movie?movieId=1&from=2025-08-01&to=2025-08-31`
  - Returns `{ tickets, gmvCents, gmv }`

## Business Rules Encoded
- Each hall row has `seatCount >= 6`.
- Seat map built per row; booking looks for **contiguous** seats, same row, no gaps.
- Layout is flexible: rows can have different seat counts (>=6).

## Deploy (Free-ish)
- **Render**: Create a Web Service, set `Build Command: npm ci && npx prisma generate && npm run prisma:deploy`, `Start Command: npm start`. Use **Neon** (free Postgres) for `DATABASE_URL`.
- **Railway**: Similar setup; add Postgres plugin, set `DATABASE_URL`.
- **Fly.io**: Dockerize if needed.

## Notes
- This is a minimal demo. In production, add auth, rate-limiting, idempotency keys, seat holds with expiration, and better suggestion ranking.
