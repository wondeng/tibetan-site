import type { Lesson } from '@/lib/supabase'

// Shown only when the database can't be reached, so the course pages are never blank.
const S = (level: Lesson['level'], semester: Lesson['semester'], n: number, title: string, description: string, deck: string | null): Lesson => ({
  id: `sample-${level}-${semester}-${n}`, created_at: '', level, semester, lesson_number: n, title, description,
  youtube_url: null, article_url: null, deck, published: true, lesson_files: [],
})

export const SAMPLE_LESSONS: Lesson[] = [
  S('elementary', 'fall', 1, 'The Tibetan alphabet', 'Introduction to the 30 Tibetan consonants (Uchen script) and their pronunciation.', 'alphabet'),
  S('elementary', 'fall', 2, 'Vowels and stacking', 'The four Tibetan vowel markers, superscribed and subscribed letters, and syllable formation.', 'vowels'),
  S('elementary', 'fall', 3, 'Basic greetings', 'Common greetings and introductions in colloquial Tibetan (Lhasa dialect).', 'greetings'),
  S('elementary', 'spring', 1, 'Everyday verbs', 'High-frequency verbs: to go, to eat, to speak, to want. Conjugation in present and past tenses.', 'verbs'),
  S('intermediate', 'fall', 1, 'Complex verb forms', 'Future and conditional verb conjugations. Honorific and humble verb registers (zhe-sa).', 'honorifics'),
  S('advanced', 'fall', 1, 'Classical Tibetan grammar', 'Introduction to chöke (literary Tibetan). Key differences from colloquial.', null),
  S('advanced', 'fall', 2, 'Reading: “Broken Wings”', 'Tibetan translation of Kahlil Gibran’s “Broken Wings” (གཤོག་པ་རལ་བ།). Close reading of opening chapters.', null),
]
