import type { Level } from '@/lib/supabase'
import { LETTERS, VOWELS } from './letters'

/** `id` is also the audio file name: public/audio/<id>.mp3 */
export type Card = { id: string; bo: string; sound: string; meaning: string }
export type Deck = { id: string; levels: Level[]; title: string; about: string; color: string; ask: 'sound' | 'meaning'; cards: Card[] }

const deck = (prefix: string, rows: [string, string, string, string][]): Card[] =>
  rows.map(([id, bo, sound, meaning]) => ({ id: `${prefix}-${id}`, bo, sound, meaning }))

export const DECKS: Deck[] = [
  {
    id: 'alphabet', levels: ['elementary'], title: 'The alphabet', about: 'All thirty consonants', color: 'f-blue', ask: 'sound',
    cards: LETTERS.map(l => ({ id: l.id, bo: l.bo, sound: l.wylie, meaning: l.hint })),
  },
  {
    id: 'vowels', levels: ['elementary'], title: 'Vowels', about: 'The four vowel signs', color: 'f-white', ask: 'sound',
    cards: VOWELS.map(v => ({ id: v.id, bo: v.bo, sound: v.wylie, meaning: `${v.name}: ${v.hint}` })),
  },
  {
    id: 'words', levels: ['elementary'], title: 'First words', about: 'A word for every letter', color: 'f-red', ask: 'meaning',
    cards: LETTERS.map(l => ({ id: `word-${l.id}`, bo: l.word, sound: l.wordSound, meaning: l.wordMeaning })),
  },
  {
    id: 'numbers', levels: ['elementary'], title: 'Numbers', about: 'One to ten', color: 'f-green', ask: 'meaning',
    cards: deck('num', [
      ['1', 'གཅིག', 'chik', 'one'], ['2', 'གཉིས', 'nyi', 'two'], ['3', 'གསུམ', 'sum', 'three'], ['4', 'བཞི', 'zhi', 'four'],
      ['5', 'ལྔ', 'nga', 'five'], ['6', 'དྲུག', 'druk', 'six'], ['7', 'བདུན', 'dün', 'seven'], ['8', 'བརྒྱད', 'gyé', 'eight'],
      ['9', 'དགུ', 'gu', 'nine'], ['10', 'བཅུ', 'chu', 'ten'],
    ]),
  },
  {
    id: 'greetings', levels: ['elementary'], title: 'Greetings', about: 'Meeting, thanking, parting', color: 'f-yellow', ask: 'meaning',
    cards: deck('greet', [
      ['tashi-delek', 'བཀྲ་ཤིས་བདེ་ལེགས།', 'tashi delek', 'hello, good wishes'],
      ['how-are-you', 'སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།', 'kusuk debo yinpé', 'how are you?'],
      ['thank-you', 'ཐུགས་རྗེ་ཆེ།', 'tukjé ché', 'thank you'],
      ['sorry', 'དགོངས་དག', 'gongda', 'sorry, excuse me'],
      ['bye-leaving', 'ག་ལེར་ཕེབས།', 'galer pep', 'goodbye (to someone leaving)'],
      ['bye-staying', 'ག་ལེར་བཞུགས།', 'galer zhuk', 'goodbye (to someone staying)'],
    ]),
  },
  {
    id: 'verbs', levels: ['elementary', 'intermediate'], title: 'Everyday verbs', about: 'Go, eat, speak, need', color: 'f-blue', ask: 'meaning',
    cards: deck('verb', [
      ['go', 'འགྲོ་བ', 'drowa', 'to go'], ['come', 'ཡོང་བ', 'yongwa', 'to come'], ['eat', 'ཟ་བ', 'zawa', 'to eat'],
      ['drink', 'འཐུང་བ', 'tungwa', 'to drink'], ['speak', 'བཤད་པ', 'shepa', 'to speak, explain'], ['listen', 'ཉན་པ', 'nyenpa', 'to listen'],
      ['look', 'ལྟ་བ', 'tawa', 'to look'], ['buy', 'ཉོ་བ', 'nyowa', 'to buy'], ['need', 'དགོས་པ', 'göpa', 'to need, want'],
    ]),
  },
  {
    id: 'honorifics', levels: ['intermediate'], title: 'Honorifics', about: 'Zhé-sa, the respectful register', color: 'f-red', ask: 'meaning',
    cards: deck('hon', [
      ['go', 'ཕེབས་པ', 'pepa', 'to go or come (honorific)'], ['eat', 'མཆོད་པ', 'chöpa', 'to eat or drink (honorific)'],
      ['say', 'གསུང་བ', 'sungwa', 'to say (honorific)'], ['see', 'གཟིགས་པ', 'zikpa', 'to look or buy (honorific)'],
      ['stay', 'བཞུགས་པ', 'zhukpa', 'to sit or stay (honorific)'], ['head', 'དབུ', 'u', 'head (honorific)'],
      ['hand', 'ཕྱག', 'chak', 'hand (honorific)'], ['eye', 'སྤྱན', 'chen', 'eye (honorific)'], ['name', 'མཚན', 'tsen', 'name (honorific)'],
    ]),
  },
  {
    id: 'news', levels: ['intermediate', 'advanced'], title: 'Reading the news', about: 'Government, economy, environment', color: 'f-green', ask: 'meaning',
    cards: deck('news', [
      ['news', 'གསར་འགྱུར', 'sargyur', 'news'], ['government', 'སྲིད་གཞུང', 'sizhung', 'government'], ['policy', 'སྲིད་བྱུས', 'sijü', 'policy'],
      ['economy', 'དཔལ་འབྱོར', 'penjor', 'economy'], ['environment', 'ཁོར་ཡུག', 'khoryuk', 'environment'], ['public', 'མི་དམངས', 'mimang', 'the people, the public'],
      ['international', 'རྒྱལ་སྤྱི', 'gyelchi', 'international'], ['health', 'འཕྲོད་བསྟེན', 'trötén', 'health, public health'], ['education', 'སློབ་གསོ', 'lopso', 'education'],
      ['peace', 'ཞི་བདེ', 'zhidé', 'peace'], ['parliament', 'གྲོས་ཚོགས', 'drötsok', 'parliament, assembly'], ['culture', 'རིག་གནས', 'rikné', 'culture'],
    ]),
  },
  {
    id: 'philosophy', levels: ['advanced'], title: 'Philosophy', about: 'Emptiness, valid cognition, the two truths', color: 'f-yellow', ask: 'meaning',
    cards: deck('phil', [
      ['emptiness', 'སྟོང་པ་ཉིད', 'tongpanyi', 'emptiness'], ['dependent', 'རྟེན་འབྲེལ', 'tendrel', 'dependent arising'],
      ['ultimate', 'དོན་དམ་བདེན་པ', 'döndam denpa', 'ultimate truth'], ['conventional', 'ཀུན་རྫོབ་བདེན་པ', 'kündzop denpa', 'conventional truth'],
      ['cognition', 'ཚད་མ', 'tsema', 'valid cognition'], ['perception', 'མངོན་སུམ', 'ngönsum', 'direct perception'], ['inference', 'རྗེས་དཔག', 'jepak', 'inference'],
      ['bodhicitta', 'བྱང་ཆུབ་ཀྱི་སེམས', 'jangchup kyi sem', 'mind of awakening'], ['compassion', 'སྙིང་རྗེ', 'nyingjé', 'compassion'], ['wisdom', 'ཤེས་རབ', 'shérap', 'wisdom, discernment'],
      ['samsara', 'འཁོར་བ', 'khorwa', 'cyclic existence'], ['nirvana', 'མྱང་འདས', 'nyangdé', 'nirvana'], ['view', 'ལྟ་བ', 'tawa', 'view, philosophical position'],
    ]),
  },
  {
    id: 'literature', levels: ['advanced'], title: 'Literature', about: 'Genres and parts of a text', color: 'f-red', ask: 'meaning',
    cards: deck('lit', [
      ['poetry', 'སྙན་ངག', 'nyenngak', 'ornate poetry'], ['biography', 'རྣམ་ཐར', 'namtar', 'life story of a master'], ['history', 'ལོ་རྒྱུས', 'logyü', 'history'],
      ['proverb', 'གཏམ་དཔེ', 'tampé', 'proverb'], ['sutra', 'མདོ', 'do', 'sutra'], ['tantra', 'རྒྱུད', 'gyü', 'tantra, continuum'], ['commentary', 'འགྲེལ་པ', 'drelpa', 'commentary'],
      ['treatise', 'བསྟན་བཅོས', 'tenchö', 'treatise'], ['author', 'རྩོམ་པ་པོ', 'tsompapo', 'author'], ['chapter', 'ལེའུ', 'lé-u', 'chapter'], ['verse', 'ཚིགས་བཅད', 'tsikché', 'verse'], ['prose', 'ཚིག་ལྷུག', 'tsiklhuk', 'prose'],
    ]),
  },
]
export const deckById = (id?: string | null) => DECKS.find(d => d.id === id)
