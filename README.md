# Pickleball Round Robin Manager

A modern, responsive web app for managing co-ed pickleball club Round Robin sessions. Built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Features

- **Smart matchmaking** — Prioritizes same-skill courts; allows Beginner+Intermediate or Intermediate+Advanced mixes; never Beginner+Advanced on the same court
- **Flexible match formats** — Courts are automatically **Men vs Men**, **Women vs Women**, or **Co-ed** (2 men + 2 women with mixed-gender teams)
- **Partner rotation** — Minimizes repeat partners and opponents across rounds
- **Court & waitlist** — Configurable court count; overflow players queue automatically
- **Queue rotation** — Finished players move to the back; next players rotate onto courts
- **Next Up panel** — Shows the next 4–8 players in line
- **Reclub CSV import** — Upload roster CSV (Name, Skill Level, Gender columns)
- **Session export** — Download current session state as CSV
- **Live attendance** — Toggle check-in; late arrivals join waitlist tail; early departures leave gracefully

## Getting Started

```bash
cd pickleball-round-robin
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Reclub CSV Format

Example header row:

```csv
Name,Skill Level,Gender
Alex Rivera,Intermediate,Male
Jordan Kim,Advanced,Female
```

Supported column names (case-insensitive): `Name`, `Skill`/`Level`/`Tier`, `Gender`/`Sex`.

## Usage Flow

1. Check in players using the Present toggle
2. Optionally import roster from Reclub CSV
3. Set number of available courts and begin session
4. Tap **Generate Next Round** to assign matches
5. When a round ends, generate the next round to rotate players

## Tech Stack

- Next.js 15 (App Router)
- React 19 + TypeScript
- Tailwind CSS
- Local storage persistence (no database required)
