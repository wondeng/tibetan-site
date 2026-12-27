import { LETTERS } from './letters'

export type Parts = {
  prefix: string
  top: string
  root: string
  sub: string
  vowel: string
  suffix: string
  suffix2: string
}
export type Slot = keyof Parts

export const EMPTY: Parts = { prefix: '', top: '', root: 'ཀ', sub: '', vowel: '', suffix: '', suffix2: '' }

export const SLOTS: { slot: Slot; label: string; options: string[] }[] = [
  { slot: 'root', label: 'Root letter', options: LETTERS.map(l => l.bo) },
  { slot: 'top', label: 'Letter on top', options: ['ར', 'ལ', 'ས'] },
  { slot: 'sub', label: 'Letter below', options: ['ཡ', 'ར', 'ལ'] },
  { slot: 'vowel', label: 'Vowel', options: ['ི', 'ུ', 'ེ', 'ོ'] },
  { slot: 'prefix', label: 'Before', options: ['ག', 'ད', 'བ', 'མ', 'འ'] },
  { slot: 'suffix', label: 'After', options: ['ག', 'ང', 'ད', 'ན', 'བ', 'མ', 'འ', 'ར', 'ལ', 'ས'] },
  { slot: 'suffix2', label: 'Second after', options: ['ས'] },
]

const has = (list: string, x: string) => list.split(' ').includes(x)

const TOPS: Record<string, string> = {
  ར: 'ཀ ག ང ཇ ཉ ཏ ད ན བ མ ཙ ཛ',
  ལ: 'ཀ ག ང ཅ ཇ ཏ ད པ བ ཧ',
  ས: 'ཀ ག ང ཉ ཏ ད ན པ བ མ ཙ',
}
const SUBS: Record<string, string> = {
  ཡ: 'ཀ ཁ ག པ ཕ བ མ',
  ར: 'ཀ ཁ ག ཏ ཐ ད པ ཕ བ མ ས ཧ',
  ལ: 'ཀ ག བ ཟ ར ས',
}
// Three-storey stacks, written top + root + sub
const TRIPLES = 'རཀཡ རགཡ རམཡ སཀཡ སགཡ སཔཡ སབཡ སམཡ སཀར སགར སཔར སབར'
// Stacks each prefix may stand before, written top + root + sub
const PREFIXES: Record<string, string> = {
  ག: 'ཅ ཉ ཏ ད ན ཙ ཞ ཟ ཡ ཤ ས',
  ད: 'ཀ ག ང པ བ མ ཀཡ གཡ པཡ བཡ མཡ ཀར གར པར བར',
  བ: 'ཀ ག ཅ ཏ ད ཙ ཞ ཟ ཤ ས ཀཡ གཡ ཀར གར སར ཀལ ཟལ རལ སལ རཀ རག རང རཇ རཉ རཏ རད རན རཙ རཛ ལཅ ལཏ ལད སཀ སག སང སཉ སཏ སད སན སཙ རཀཡ རགཡ སཀཡ སགཡ སཀར སགར',
  མ: 'ཁ ག ང ཆ ཇ ཉ ཐ ད ན ཚ ཛ ཁཡ གཡ ཁར གར',
  འ: 'ཁ ག ཆ ཇ ཐ ད ཕ བ ཚ ཛ ཁཡ གཡ ཕཡ བཡ ཁར གར དར ཕར བར',
}

export function isValid(p: Parts): boolean {
  if (p.top && !has(TOPS[p.top], p.root)) return false
  if (p.sub && !has(SUBS[p.sub], p.root)) return false
  if (p.top && p.sub && !has(TRIPLES, p.top + p.root + p.sub)) return false
  if (p.prefix && !has(PREFIXES[p.prefix], p.top + p.root + p.sub)) return false
  if (p.suffix2 && !has('ག ང བ མ', p.suffix)) return false
  return true
}

/** Change one part. A new root (or suffix) drops any parts that can no longer attach to it. */
export function setPart(p: Parts, slot: Slot, value: string): Parts {
  const next = { ...p, [slot]: value }
  if (slot === 'root') {
    for (const s of ['prefix', 'top', 'sub'] as Slot[]) if (!isValid(next)) next[s] = ''
  }
  if (slot === 'suffix' && !isValid(next)) next.suffix2 = ''
  if ((slot === 'top' || slot === 'sub') && !isValid(next) && next.prefix) {
    const without = { ...next, prefix: '' }
    if (isValid(without)) return without
  }
  return next
}

/** A prefix before a bare root would read as root + suffix, so spelling adds a final འ (དགའ, མདའ). */
export const needsAchung = (p: Parts) => !!p.prefix && !p.top && !p.sub && !p.vowel && !p.suffix

const below = (c: string) => String.fromCharCode(c.charCodeAt(0) + 0x50)

export function spell(p: Parts): string {
  const stack = p.top ? p.top + below(p.root) : p.root
  return p.prefix + stack + (p.sub ? below(p.sub) : '') + p.vowel + (needsAchung(p) ? 'འ' : p.suffix) + p.suffix2
}

const ROOT_SOUND: Record<string, string> = {
  ཀ: 'k', ཁ: 'kh', ག: 'g', ང: 'ng', ཅ: 'ch', ཆ: 'ch', ཇ: 'j', ཉ: 'ny', ཏ: 't', ཐ: 't', ད: 'd', ན: 'n',
  པ: 'p', ཕ: 'p', བ: 'b', མ: 'm', ཙ: 'ts', ཚ: 'ts', ཛ: 'dz', ཝ: 'w', ཞ: 'zh', ཟ: 'z', འ: '', ཡ: 'y',
  ར: 'r', ལ: 'l', ཤ: 'sh', ས: 's', ཧ: 'h', ཨ: '',
}
const Y_SOUND: Record<string, string> = { ཀ: 'ky', ཁ: 'khy', ག: 'gy', པ: 'ch', ཕ: 'ch', བ: 'j', མ: 'ny' }
const R_SOUND: Record<string, string> = { ཀ: 'tr', ཁ: 'tr', ཏ: 'tr', ཐ: 'tr', པ: 'tr', ཕ: 'tr', ག: 'dr', ད: 'dr', བ: 'dr', མ: 'm', ས: 's', ཧ: 'hr' }
const VOWEL_SOUND: Record<string, string> = { '': 'a', 'ི': 'i', 'ུ': 'u', 'ེ': 'e', 'ོ': 'o' }
const FRONTED: Record<string, string> = { a: 'e', u: 'ü', o: 'ö', i: 'i', e: 'e' }
const END_SOUND: Record<string, string> = { ག: 'k', ང: 'ng', ད: '', ན: 'n', བ: 'p', མ: 'm', འ: '', ར: 'r', ལ: 'l', ས: '' }

export type Reading = { sound: string; tone: 'high' | 'low'; notes: { part: string; text: string }[] }

/** Approximate Lhasa reading in simplified phonetics, with a note for what each part does. */
export function read(p: Parts): Reading {
  const notes: Reading['notes'] = []
  const letter = LETTERS.find(l => l.bo === p.root)!
  let tone = letter.tone
  let onset = ROOT_SOUND[p.root]
  notes.push({ part: p.root, text: `The root. On its own it reads “${onset}a” with a ${tone} tone.` })

  if (p.sub === 'ཡ') {
    onset = Y_SOUND[p.root]
    notes.push({ part: '◌ྱ', text: `Ya below changes the sound to “${onset}”.` })
  } else if (p.sub === 'ར') {
    const was = onset
    onset = R_SOUND[p.root]
    notes.push({ part: '◌ྲ', text: was === onset ? 'Ra below is silent here.' : `Ra below changes the sound to “${onset}”.` })
  } else if (p.sub === 'ལ') {
    if (p.root === 'ཟ') {
      onset = 'd'
      notes.push({ part: '◌ླ', text: 'Za with la below is an exception: it reads “d”.' })
    } else {
      onset = 'l'
      tone = 'high'
      notes.push({ part: '◌ླ', text: 'La below takes over: the root goes silent and you hear a high “l”.' })
    }
  }

  const dba = p.prefix === 'ད' && p.root === 'བ'
  if (p.top === 'ལ' && p.root === 'ཧ') {
    onset = 'lh'
    notes.push({ part: 'ལ', text: 'La over ha gives a breathy “lh”.' })
  }
  const raises = has('ང ཉ ན མ ཡ ར ལ ཝ', p.root) && tone === 'low'
  if (p.top && !(p.top === 'ལ' && p.root === 'ཧ')) {
    notes.push({ part: p.top, text: raises ? 'The top letter is silent, but lifts the tone to high.' : 'The top letter is silent here. It makes the root crisper, with less breath.' })
  }
  if (p.prefix) {
    if (dba) {
      onset = p.sub === 'ཡ' ? 'y' : p.sub === 'ར' ? 'r' : p.vowel && p.vowel !== 'ེ' ? '' : 'w'
      tone = 'high'
      notes.push({ part: p.prefix, text: 'Da before ba is special: the “b” sound disappears and the tone is high.' })
    } else {
      notes.push({ part: p.prefix, text: raises && !p.top ? 'The letter before is silent, but lifts the tone to high.' : 'The letter before is silent.' })
    }
  }
  if (raises && (p.top || p.prefix)) tone = 'high'

  let v = VOWEL_SOUND[p.vowel]
  if (p.vowel) notes.push({ part: '◌' + p.vowel, text: `The vowel sign turns “a” into “${v}”.` })

  let end = ''
  if (p.suffix) {
    end = END_SOUND[p.suffix]
    const fronts = has('ད ན ལ ས', p.suffix)
    const shifted = fronts ? FRONTED[v] : v
    const shift = shifted !== v ? ` and shifts the vowel to “${shifted}”` : ''
    notes.push({ part: p.suffix, text: end ? `After the root it closes the syllable with “${end}”${shift}.` : `After the root it is silent${shift}.` })
    v = shifted
  } else if (needsAchung(p)) {
    notes.push({ part: 'འ', text: 'Added by spelling rule: without it, the first letter would be read as the root.' })
  }
  if (p.suffix2) notes.push({ part: 'ས', text: 'The second letter after is silent.' })

  return { sound: onset + (v === 'e' && !end ? 'é' : v) + end, tone, notes }
}

const W = (parts: Partial<Parts>, meaning: string) => ({ parts: { ...EMPTY, ...parts }, meaning })

export const WORDS = [
  W({ prefix: 'བ', top: 'ར', root: 'ག', sub: 'ཡ', suffix: 'ད' }, 'eight'),
  W({ root: 'བ', vowel: 'ོ', suffix: 'ད' }, 'Tibet'),
  W({ top: 'ས', root: 'ཀ', suffix: 'ད' }, 'language, voice'),
  W({ root: 'ར', sub: 'ལ', vowel: 'ུ', suffix: 'ང' }, 'wind'),
  W({ top: 'ར', root: 'ཏ' }, 'horse'),
  W({ prefix: 'འ', root: 'བ', sub: 'ར', vowel: 'ུ', suffix: 'ག' }, 'dragon'),
  W({ root: 'ག', suffix: 'ང', suffix2: 'ས' }, 'snow'),
  W({ prefix: 'ག', root: 'ས', vowel: 'ུ', suffix: 'མ' }, 'three'),
  W({ root: 'ཆ', vowel: 'ོ', suffix: 'ས' }, 'dharma'),
  W({ top: 'ལ', root: 'ཧ' }, 'deity'),
  W({ prefix: 'ད', root: 'བ', sub: 'ཡ', suffix: 'ར' }, 'summer'),
  W({ prefix: 'ད', root: 'ག', suffix: 'འ' }, 'to like, joy'),
]
export const meaningOf = (s: string) => WORDS.find(w => spell(w.parts) === s)?.meaning
