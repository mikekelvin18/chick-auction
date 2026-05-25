# Chick Naming Auction 🐣

A fun auction website where people bid to name baby chicks! Built with Next.js + Supabase.

## Supabase Setup

Run this SQL in your Supabase **SQL Editor**:

```sql
create table chick_bids (
  id uuid default gen_random_uuid() primary key,
  chick_index int not null,
  bidder_name text not null,
  suggested_name text not null,
  amount numeric not null,
  created_at timestamptz default now()
);

create table chick_photos (
  chick_index int primary key,
  photo_url text not null,
  updated_at timestamptz default now()
);
```

Then create a **public** Storage bucket:
1. Go to **Storage** → **New bucket**
2. Name: `chick-photos`
3. Toggle **Public bucket** ON
4. Click Create

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

```bash
npx vercel --prod
```

Then in the Vercel dashboard → **Settings → Environment Variables**, add:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Pages

| Page | URL | Description |
|------|-----|-------------|
| Auction | `/` | 7 chick cards with bidding |
| Leaderboard | `/leaderboard` | Rankings by top bid |
| Admin | `/admin` | Upload chick photos (password: `chickadmin`) |

## Features

- 🐣 7 chick cards — photo, top bid, bidder name, bid count
- 💰 Click any chick to place a bid (must beat current top)
- 🏆 Leaderboard sorted by highest bid
- 📷 Admin photo upload per chick
- 🔄 Auto-refreshes every 10 seconds
- 💳 After winning bid → Zelle payment instructions shown
