# Tibetan Language Learning Platform for NYU, Columbia, Cornell, UPenn, etc.

A full-stack, interactive language learning platform designed to make Tibetan language education more accessible through structured coursework, interactive exercises, and personalized learning tools.

Developed for Professor Sonam's Tibetan language courses at Columbia University, the platform supports students across beginner, intermediate, and advanced proficiency levels.

**[Live Application](https://tibetan-site.vercel.app/)** · **[Source Code](https://github.com/wondeng/tibetan-site)**

## Overview

The platform brings Tibetan language instruction, grammar exercises, reading comprehension, and course materials into a centralized digital learning environment.

Students can explore the Tibetan writing system, practice constructing syllables, study grammatical structures, and work through authentic reading passages while tracking their learning progress.

## Core Features

| Feature | Implementation |
|---|---|
| Interactive Alphabet Trainer | Character recognition, handwriting tracing, and pronunciation resources |
| Syllable Builder | Interactive construction of Tibetan syllables and stacked characters |
| Reading Environment | Tibetan reading passages with interactive vocabulary definitions |
| Grammar Exercises | Practice with particles, honorifics, and verb stems |
| Adaptive Review | Flashcards and quizzes with spaced repetition |
| Authentication | Registered accounts and guest access through Supabase |
| Progress Persistence | Browser-based guest storage and database synchronization for authenticated users |
| Instructor Dashboard | Authorized management of course materials and multimedia lessons |
| Interactive Rendering | WebGL-based animated Tibetan prayer flags |

## Technical Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | CSS Modules |
| Database | PostgreSQL, Supabase |
| Authentication | Supabase Auth |
| Graphics | WebGL |
| Deployment | Vercel |
| Version Control | Git, GitHub |

## System Architecture

```text
                  Next.js / React
                         |
           +-------------+-------------+
           |             |             |
    Learning Modules  User Accounts  Instructor Portal
           |             |             |
    Review Engine    Supabase Auth   Authorization
           |             |             |
           +-------------+-------------+
                         |
                 PostgreSQL Database
```

The application separates learning content, interactive components, authentication, and data persistence into modular layers, allowing new exercises and course materials to be introduced without restructuring the core application.

## Engineering Highlights

### Interactive Tibetan Character Learning

Implemented character tracing, syllable construction, and interactive reading components designed around the linguistic structure of Tibetan, including its stacked characters and grammatical particles.

### Persistent Learning Progress

Supports both guest and authenticated learning sessions. Guest progress is maintained locally, while registered students can synchronize their learning progress across devices.

### Database-Level Authorization

Uses PostgreSQL row-level security policies to restrict lesson creation, modification, and deletion to authorized instructors, rather than relying solely on client-side access controls.

### WebGL Rendering

Incorporates an interactive prayer flag animation with simulated wind and cloth movement. The experience also respects reduced-motion accessibility preferences.

## Project Structure

```text
src/
├── app/           # Application routes and learning modules
├── components/    # Reusable interactive UI components
├── data/          # Linguistic content and exercise datasets
└── lib/           # Database integration and progress management

docs/              # Documentation and recording specifications
public/audio/      # Pronunciation and audio resources
supabase-schema.sql
```

## Running Locally

Clone the repository and install dependencies:

```bash
git clone https://github.com/wondeng/tibetan-site.git
cd tibetan-site
npm install
```

Configure the environment:

```bash
cp .env.example .env.local
```

Add your Supabase project credentials, then start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Motivation

As someone of Tibetan heritage, I wanted to apply my background in computer science to a project that contributes to the accessibility and preservation of the Tibetan language.

This project combines software engineering, interactive education, and cultural preservation to create a practical resource for Tibetan language learners.

## Author

**Wonden Gyatso**

Computer Science, New York University

[GitHub](https://github.com/wondeng)
