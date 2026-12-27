export type Letter = {
  id: string // also the audio file name: public/audio/<id>.mp3
  bo: string
  wylie: string
  tone: 'high' | 'low'
  hint: string
  word: string
  wordSound: string
  wordMeaning: string
}

const L = (id: string, bo: string, wylie: string, tone: 'high' | 'low', hint: string, word: string, wordSound: string, wordMeaning: string): Letter =>
  ({ id, bo, wylie, tone, hint, word, wordSound, wordMeaning })

// In traditional order. Pronunciation hints are approximate and follow Lhasa Tibetan.
export const LETTERS: Letter[] = [
  L('ka', 'ཀ', 'ka', 'high', 'k as in “sky”, with no puff of air', 'ཀ་བ', 'kawa', 'pillar'),
  L('kha', 'ཁ', 'kha', 'high', 'k as in “kite”, with a puff of air', 'ཁ', 'kha', 'mouth'),
  L('ga', 'ག', 'ga', 'low', 'a low, breathy k, close to g', 'ག་ལེ', 'galé', 'slowly'),
  L('nga', 'ང', 'nga', 'low', 'ng as in “singer”, but starting the syllable', 'ང', 'nga', 'I, me'),
  L('ca', 'ཅ', 'ca', 'high', 'ch as in “church”, with no puff of air', 'ཅ་ལག', 'chalak', 'things'),
  L('cha', 'ཆ', 'cha', 'high', 'ch as in “cheese”, with a strong puff of air', 'ཆུ', 'chu', 'water'),
  L('ja', 'ཇ', 'ja', 'low', 'a low, breathy ch, close to j', 'ཇ', 'ja', 'tea'),
  L('nya', 'ཉ', 'nya', 'low', 'ny as in “canyon”', 'ཉ', 'nya', 'fish'),
  L('ta', 'ཏ', 'ta', 'high', 't as in “stop”, with no puff of air', 'ཏིང', 'ting', 'offering bowl'),
  L('tha', 'ཐ', 'tha', 'high', 't as in “top”, with a puff of air', 'ཐག་པ', 'takpa', 'rope'),
  L('da', 'ད', 'da', 'low', 'a low, breathy t, close to d', 'ད་ལྟ', 'danta', 'now'),
  L('na', 'ན', 'na', 'low', 'n as in “not”', 'ནང', 'nang', 'inside, home'),
  L('pa', 'པ', 'pa', 'high', 'p as in “spin”, with no puff of air', 'པར', 'par', 'photograph'),
  L('pha', 'ཕ', 'pha', 'high', 'p as in “pin”, with a puff of air (never f)', 'ཕ', 'pa', 'father'),
  L('ba', 'བ', 'ba', 'low', 'a low, breathy p, close to b', 'བ', 'ba', 'cow'),
  L('ma', 'མ', 'ma', 'low', 'm as in “mother”', 'མར', 'mar', 'butter'),
  L('tsa', 'ཙ', 'tsa', 'high', 'ts as in “cats”, with no puff of air', 'ཙི་ཙི', 'tsitsi', 'mouse'),
  L('tsha', 'ཚ', 'tsha', 'high', 'ts with a strong puff of air', 'ཚ་པོ', 'tsapo', 'hot'),
  L('dza', 'ཛ', 'dza', 'low', 'a low, breathy ts, close to dz', 'ཛ་ཏི', 'dzati', 'nutmeg'),
  L('wa', 'ཝ', 'wa', 'low', 'w as in “water”', 'ཝ་མོ', 'wamo', 'fox'),
  L('zha', 'ཞ', 'zha', 'low', 'a low, soft sh', 'ཞིམ་པོ', 'zhimpo', 'delicious'),
  L('za', 'ཟ', 'za', 'low', 'a low, soft s', 'ཟ་ཁང', 'zakhang', 'restaurant'),
  L('a-chung', 'འ', "'a", 'low', 'a low, open a; often silent beside other letters', 'འུག་པ', 'ukpa', 'owl'),
  L('ya', 'ཡ', 'ya', 'low', 'y as in “yard”', 'ཡི་གེ', 'yigé', 'letter, writing'),
  L('ra', 'ར', 'ra', 'low', 'r with the tongue lightly curled', 'ར', 'ra', 'goat'),
  L('la', 'ལ', 'la', 'low', 'l as in “land”', 'ལ', 'la', 'mountain pass'),
  L('sha', 'ཤ', 'sha', 'high', 'sh as in “ship”', 'ཤ', 'sha', 'meat'),
  L('sa', 'ས', 'sa', 'high', 's as in “sun”', 'ས', 'sa', 'earth, ground'),
  L('ha', 'ཧ', 'ha', 'high', 'h as in “hat”', 'ཧ་ཅང', 'hachang', 'very'),
  L('a', 'ཨ', 'a', 'high', 'a high, clear a, as in “father”', 'ཨ་མ', 'ama', 'mother'),
]

export const VOWELS = [
  { id: 'vowel-i', bo: 'ཨི', mark: 'ི', wylie: 'i', name: 'gigu', hint: 'i as in “machine”' },
  { id: 'vowel-u', bo: 'ཨུ', mark: 'ུ', wylie: 'u', name: 'zhapkyu', hint: 'u as in “flute”' },
  { id: 'vowel-e', bo: 'ཨེ', mark: 'ེ', wylie: 'e', name: 'drengbu', hint: 'e as in “café”' },
  { id: 'vowel-o', bo: 'ཨོ', mark: 'ོ', wylie: 'o', name: 'naro', hint: 'o as in “so”' },
]

// Five flag colours, one per row of four letters, repeating.
export const FLAG_CLASSES = ['f-blue', 'f-white', 'f-red', 'f-green', 'f-yellow']
export const rowClass = (i: number) => FLAG_CLASSES[Math.floor(i / 4) % 5]
