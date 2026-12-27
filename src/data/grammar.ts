type Rule = { after: string; ends: string[]; form: string; example: string }
export type Particle = { id: string; name: string; bo: string; use: string; advanced?: boolean; verbs?: boolean; rules: Rule[] }

// '' stands for a syllable with no suffix (it ends in a vowel).
export const PARTICLES: Particle[] = [
  {
    id: 'genitive', name: 'Genitive', bo: 'འབྲེལ་སྒྲ།', use: 'Links one noun to another: of, ’s.',
    rules: [
      { after: 'ད བ ས', ends: ['ད', 'བ', 'ས'], form: 'ཀྱི', example: 'བོད་ཀྱི' },
      { after: 'ག ང', ends: ['ག', 'ང'], form: 'གི', example: 'མིག་གི' },
      { after: 'ན མ ར ལ', ends: ['ན', 'མ', 'ར', 'ལ'], form: 'གྱི', example: 'ལམ་གྱི' },
      { after: 'འ or a vowel', ends: ['འ', ''], form: 'འི', example: 'བླ་མའི' },
    ],
  },
  {
    id: 'agentive', name: 'Agentive', bo: 'བྱེད་སྒྲ།', use: 'Marks who does something, or what with: by, with.',
    rules: [
      { after: 'ད བ ས', ends: ['ད', 'བ', 'ས'], form: 'ཀྱིས', example: 'སངས་རྒྱས་ཀྱིས' },
      { after: 'ག ང', ends: ['ག', 'ང'], form: 'གིས', example: 'བདག་གིས' },
      { after: 'ན མ ར ལ', ends: ['ན', 'མ', 'ར', 'ལ'], form: 'གྱིས', example: 'ཡོན་ཏན་གྱིས' },
      { after: 'འ or a vowel', ends: ['འ', ''], form: 'ས', example: 'བླ་མས' },
    ],
  },
  {
    id: 'ladon', name: 'La-dön', bo: 'ལ་དོན།', use: 'Marks place, goal or purpose: to, at, as, for.',
    rules: [
      { after: 'ས', ends: ['ས'], form: 'སུ', example: 'གངས་སུ' },
      { after: 'ག བ', ends: ['ག', 'བ'], form: 'ཏུ', example: 'ཁབ་ཏུ' },
      { after: 'ང ད ན མ ར ལ', ends: ['ང', 'ད', 'ན', 'མ', 'ར', 'ལ'], form: 'དུ', example: 'ཡུལ་དུ' },
      { after: 'འ or a vowel', ends: ['འ', ''], form: 'ར', example: 'མདོར' },
    ],
  },
  {
    id: 'indefinite', name: 'Indefinite', bo: 'ཅིག་སྒྲ།', use: 'Marks something unspecified: a, some.',
    rules: [
      { after: 'ག ད བ', ends: ['ག', 'ད', 'བ'], form: 'ཅིག', example: 'དེབ་ཅིག' },
      { after: 'ང ན མ འ ར ལ or a vowel', ends: ['ང', 'ན', 'མ', 'འ', 'ར', 'ལ', ''], form: 'ཞིག', example: 'མི་ཞིག' },
      { after: 'ས', ends: ['ས'], form: 'ཤིག', example: 'དུས་ཤིག' },
    ],
  },
  {
    id: 'continuative', name: 'Continuative', bo: 'ལྷག་བཅས།', use: 'Leaves a clause open with more to come: and, having done so.', advanced: true, verbs: true,
    rules: [
      { after: 'ན ར ལ ས', ends: ['ན', 'ར', 'ལ', 'ས'], form: 'ཏེ', example: 'བྱས་ཏེ' },
      { after: 'ད', ends: ['ད'], form: 'དེ', example: 'ཡོད་དེ' },
      { after: 'ག ང བ མ འ or a vowel', ends: ['ག', 'ང', 'བ', 'མ', 'འ', ''], form: 'སྟེ', example: 'མཐོང་སྟེ' },
    ],
  },
  {
    id: 'final', name: 'Final particle', bo: 'སླར་བསྡུ།', use: 'Closes a sentence by echoing its last suffix and adding “o”.', advanced: true, verbs: true,
    rules: [
      { after: 'ན', ends: ['ན'], form: 'ནོ', example: 'ཡིན་ནོ' },
      { after: 'ས', ends: ['ས'], form: 'སོ', example: 'བྱས་སོ' },
      { after: 'ད', ends: ['ད'], form: 'དོ', example: 'ཡོད་དོ' },
      { after: 'ང', ends: ['ང'], form: 'ངོ', example: 'སོང་ངོ' },
      { after: 'ལ', ends: ['ལ'], form: 'ལོ', example: 'གསོལ་ལོ' },
      { after: 'བ', ends: ['བ'], form: 'བོ', example: 'བཏབ་བོ' },
      { after: 'a vowel', ends: [''], form: 'འོ', example: 'འགྲོའོ' },
    ],
  },
]

/** [word, its last suffix, meaning] */
export const NOUNS: [string, string, string][] = [
  ['བླ་མ', '', 'teacher'], ['རྒྱལ་པོ', '', 'king'], ['མདོ', '', 'sutra'], ['བསྟན་པ', '', 'the teachings'], ['བོད', 'ད', 'Tibet'],
  ['ཁྱོད', 'ད', 'you'], ['ལམ', 'མ', 'path'], ['གནམ', 'མ', 'sky'], ['གངས', 'ས', 'snow'], ['ཆོས', 'ས', 'dharma'], ['སེམས', 'ས', 'mind'],
  ['ཐབས', 'ས', 'method'], ['ཡུལ', 'ལ', 'place'], ['དངུལ', 'ལ', 'silver'], ['ཤར', 'ར', 'east'], ['གསེར', 'ར', 'gold'], ['ཡོན་ཏན', 'ན', 'quality'],
  ['དོན', 'ན', 'meaning'], ['རྒྱུ་མཚན', 'ན', 'reason'], ['མིག', 'ག', 'eye'], ['བདག', 'ག', 'self'], ['ཞིང', 'ང', 'field'], ['དགེ་སློང', 'ང', 'monk'],
  ['དེབ', 'བ', 'book'], ['ཁབ', 'བ', 'palace'], ['ནམ་མཁའ', 'འ', 'sky, space'],
]
export const VERBS: [string, string, string][] = [
  ['ཡིན', 'ན', 'to be'], ['འཛིན', 'ན', 'to hold'], ['བྱས', 'ས', 'did'], ['བསམས', 'ས', 'thought'], ['ཡོད', 'ད', 'to exist'], ['བཤད', 'ད', 'explained'],
  ['མཐོང', 'ང', 'to see'], ['སོང', 'ང', 'went'], ['བྱུང', 'ང', 'arose'], ['གསོལ', 'ལ', 'requested'], ['བཏབ', 'བ', 'cast, planted'], ['ཐོབ', 'བ', 'to obtain'], ['འགྲོ', '', 'to go'],
]

/** A particle that fuses with an open syllable replaces a final འ (ནམ་མཁའ + འི = ནམ་མཁའི). */
export const attach = (word: string, suffix: string, form: string) =>
  ['འི', 'ས', 'ར', 'འོ'].includes(form) && (suffix === '' || suffix === 'འ')
    ? (suffix === 'འ' ? word.slice(0, -1) : word) + form
    : `${word}་${form}`

/** Present, past, future, imperative */
export const STEMS: { meaning: string; forms: [string, string, string, string] }[] = [
  { meaning: 'to do', forms: ['བྱེད', 'བྱས', 'བྱ', 'བྱོས'] },
  { meaning: 'to look', forms: ['ལྟ', 'བལྟས', 'བལྟ', 'ལྟོས'] },
  { meaning: 'to take', forms: ['ལེན', 'བླངས', 'བླང', 'ལོངས'] },
  { meaning: 'to hold', forms: ['འཛིན', 'བཟུང', 'གཟུང', 'ཟུངས'] },
  { meaning: 'to send', forms: ['གཏོང', 'བཏང', 'གཏང', 'ཐོངས'] },
  { meaning: 'to cast, plant', forms: ['འདེབས', 'བཏབ', 'གདབ', 'ཐོབས'] },
  { meaning: 'to cut', forms: ['གཅོད', 'བཅད', 'གཅད', 'ཆོད'] },
  { meaning: 'to lead, pull', forms: ['འདྲེན', 'དྲངས', 'དྲང', 'དྲོངས'] },
  { meaning: 'to arrange', forms: ['གཤོམ', 'བཤམས', 'བཤམ', 'ཤོམས'] },
  { meaning: 'to conceal', forms: ['འཆབ', 'བཅབས', 'བཅབ', 'ཆོབས'] },
  { meaning: 'to blow', forms: ['འབུད', 'ཕུས', 'དབུ', 'ཕུས'] },
]
export const TENSES = ['present', 'past', 'future', 'imperative']
