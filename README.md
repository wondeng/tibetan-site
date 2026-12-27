# Tibetan Language Site for Columbia, NYU, UPenn and Cornell

An interactive site for learning to read Tibetan, made for Professor Sonam's courses at Columbia University (MESAAS).

- **Entrance**: sign in, create an account, or continue as a guest, then choose a level
- **Beginner**: alphabet with tracing, syllable builder, first words
- **Intermediate**: short texts, particle drills, honorifics, news vocabulary
- **Advanced**: classical texts with tap-to-gloss, all particles, verb stems, philosophy and literature
- **Practice**: flashcards and quizzes with spaced review, including words saved while reading
- **Lessons**: video, audio and files for each course, managed by the professor at `/teach`
- **Prayer flags**: WebGL cloth that a gust tears loose when you enter or scroll (it hangs still for people who prefer reduced motion)

Built with Next.js, Supabase and Vercel. Guests' progress stays in their browser; signed-in students' progress follows them.

## Run it

```bash
npm install
cp .env.example .env.local   # then add your Supabase URL and anon key
npm run dev
```

Without a working database the site still runs, and course pages show sample lessons.

## Set up the database

1. In [Supabase](https://supabase.com/dashboard), restore the old project or create a new one.
2. Open **SQL Editor**, paste in all of `supabase-schema.sql`, and run it. It keeps any existing lessons.
3. In **Authentication > Users**, add the professor with an email and password.
4. In the SQL Editor, run this with that email:
   `insert into editors select id from auth.users where email = '...';`
5. Put the project URL and anon key in `.env.local` and in Vercel's environment variables, then redeploy.

6. In **Authentication > URL Configuration**, set the Site URL to the live site.
7. For student sign-ups, Supabase's built-in email only reaches your own team. Either connect an email service under **Authentication > SMTP**, or turn off "Confirm email" (then password reset emails won't reach students).

Only people in the `editors` table can add, change or delete lessons. The database enforces this.

## Add recordings

Name each recording as listed in [docs/recordings.md](docs/recordings.md), put it in `public/audio/`, and push. Its play button appears on the next deploy.

## Where things are

- `src/data/`: letters, spelling and pronunciation rules, reading texts, grammar, practice sets, sample lessons
- `src/components/`: the interactive parts
- `src/lib/`: database, audio lookup, review progress
