import type { Level } from '@/lib/supabase'

/** Tibetan (with its own tsheg or shad), pronunciation, gloss */
export type Word = [bo: string, sound: string, gloss: string]
export type Line = { words: Word[]; en: string }
export type Text = { id: string; level: Exclude<Level, 'elementary'>; title: string; bo: string; about: string; source?: { name: string; url: string }; lines: Line[] }

// Classical wording follows the editions named in `source`. Translations and glosses are our own.
export const TEXTS: Text[] = [
  {
    id: 'snow-mountain', level: 'advanced', title: 'Song of the Eastern Snow Mountain', bo: 'ཤར་གངས་རི་མ།',
    about: 'Gendün Drup, the First Dalai Lama, remembers his teachers. The first and last verses.',
    source: { name: 'Johan van Manen, Minor Tibetan Texts (1919), Project Gutenberg', url: 'https://www.gutenberg.org/ebooks/67451' },
    lines: [
      { en: 'On the peak of the white snow mountain in the east,', words: [['ཤར་', 'shar', 'east'], ['གངས་རི་', 'gangri', 'snow mountain'], ['དཀར་པོའི་', 'karpö', 'white, with the genitive འི'], ['རྩེ་མོ་', 'tsemo', 'peak'], ['ན།', 'na', 'at, on (locative)']] },
      { en: 'a white cloud seems to be climbing into the sky.', words: [['སྤྲིན་', 'trin', 'cloud'], ['དཀར་པོ་', 'karpo', 'white'], ['གནམ་', 'nam', 'sky'], ['ལ་', 'la', 'to, toward'], ['བསྙེག་', 'nyek', 'to chase, reach for'], ['འདྲ་བ།', 'drawa', 'to seem, be like']] },
      { en: 'The moment I see it, I remember my teacher.', words: [['དེ་', 'dé', 'that'], ['མཐོང་བའི་', 'tongwé', 'seeing, with the genitive འི'], ['མོད་ལ་', 'möla', 'the very moment'], ['བླ་མ་', 'lama', 'teacher'], ['དྲན།', 'dren', 'to remember']] },
      { en: 'Thinking of his kindness, again and again, faith is born.', words: [['དྲིན་', 'drin', 'kindness'], ['བསམས་ཤིང་', 'samshing', 'thinking: past stem of སེམས, with the continuative ཤིང'], ['བསམས་ཤིང་', 'samshing', 'repeated: again and again'], ['དད་པ་', 'dépa', 'faith'], ['སྐྱེས།', 'kyé', 'arose: past stem of སྐྱེ']] },
      { en: 'His body blazes with the glory of the marks and signs,', words: [['སྐུ་', 'ku', 'body (honorific)'], ['ལ་', 'la', 'on, to'], ['མཚན་དཔེའི་', 'tsenpé', 'of the major and minor marks of a buddha'], ['དཔལ་', 'pel', 'glory'], ['འབར་ཞིང་།', 'barzhing', 'blazing, and']] },
      { en: 'his melodious speech is adorned with sixty qualities,', words: [['གསུང་དབྱངས་', 'sungyang', 'melodious speech (honorific)'], ['ཡན་ལག་', 'yenlak', 'branches, qualities'], ['དྲུག་ཅུས་', 'drukchü', 'by sixty: དྲུག་ཅུ with the agentive ས'], ['བརྒྱན།', 'gyen', 'adorned: past stem of རྒྱན']] },
      { en: 'his mind, deep and vast, is a treasury of wisdom and love.', words: [['ཐུགས་', 'tuk', 'mind, heart (honorific)'], ['ནི་', 'ni', 'topic marker: as for'], ['ཟབ་ཡངས་', 'zapyang', 'deep and vast'], ['མཁྱེན་བརྩེའི་', 'khyentsé', 'of wisdom and love'], ['གཏེར།', 'ter', 'treasure, treasury']] },
      { en: 'May the glorious teacher bring good fortune.', words: [['དཔལ་ལྡན་', 'penden', 'glorious'], ['བླ་མའི་', 'lamé', 'teacher, with the genitive འི'], ['བཀྲ་ཤིས་', 'tashi', 'good fortune, auspiciousness'], ['ཤོག །', 'shok', 'may it be so (optative)']] },
    ],
  },
  {
    id: 'heart-sutra', level: 'advanced', title: 'From the Heart Sutra', bo: 'ཤེས་རབ་སྙིང་པོ།',
    about: 'The best-known lines on form and emptiness. Watch the final particles.',
    source: { name: 'Tibetan text at Lotsawa House', url: 'https://www.lotsawahouse.org/bo/words-of-the-buddha/heart-sutra' },
    lines: [
      { en: 'Form is empty.', words: [['གཟུགས་', 'zuk', 'form'], ['སྟོང་པའོ། །', 'tongpa-o', 'is empty: སྟོང་པ with the final particle འོ']] },
      { en: 'Emptiness, too, is form.', words: [['སྟོང་པ་ཉིད་', 'tongpanyi', 'emptiness: ཉིད makes it abstract'], ['ཀྱང་', 'kyang', 'also, even'], ['གཟུགས་སོ། །', 'zukso', 'is form: the final particle echoes the ས']] },
      { en: 'Emptiness is not other than form,', words: [['གཟུགས་ལས་', 'zuklé', 'than form: ལས marks what is compared'], ['སྟོང་པ་ཉིད་', 'tongpanyi', 'emptiness'], ['གཞན་', 'zhen', 'other'], ['མ་ཡིན་ནོ། །', 'ma yinno', 'is not, with the final particle ནོ']] },
      { en: 'nor is form other than emptiness.', words: [['སྟོང་པ་ཉིད་ལས་', 'tongpanyilé', 'than emptiness'], ['ཀྱང་', 'kyang', 'also'], ['གཟུགས་', 'zuk', 'form'], ['གཞན་', 'zhen', 'other'], ['མ་ཡིན་ནོ། །', 'ma yinno', 'is not']] },
      { en: 'In the same way, feeling, perception, formations and consciousness are empty.', words: [['དེ་བཞིན་དུ་', 'dezhindu', 'likewise'], ['ཚོར་བ་', 'tsorwa', 'feeling'], ['དང་། ', 'dang', 'and'], ['འདུ་ཤེས་', 'dushé', 'perception'], ['དང་། ', 'dang', 'and'], ['འདུ་བྱེད་', 'dujé', 'formations'], ['དང་། ', 'dang', 'and'], ['རྣམ་པར་ཤེས་པ་', 'nampar shépa', 'consciousness'], ['རྣམས་', 'nam', 'plural marker'], ['སྟོང་པའོ། །', 'tongpa-o', 'are empty']] },
    ],
  },
  {
    id: 'diamond-sutra', level: 'advanced', title: 'From the Diamond Sutra', bo: 'རྡོ་རྗེ་གཅོད་པ།',
    about: 'Nine images for everything that is made and passes away.',
    source: { name: 'Tibetan text at Lotsawa House', url: 'https://www.lotsawahouse.org/bo/words-of-the-buddha/diamond-cutter-quotations' },
    lines: [
      { en: 'Like a star, blurred vision, a butter lamp,', words: [['སྐར་མ་', 'karma', 'star'], ['རབ་རིབ་', 'raprip', 'blurred vision, a disorder of the eye'], ['མར་མེ་', 'marmé', 'butter lamp'], ['དང་། །', 'dang', 'and']] },
      { en: 'an illusion, dew, a bubble,', words: [['སྒྱུ་མ་', 'gyuma', 'illusion'], ['ཟིལ་པ་', 'zilpa', 'dew'], ['ཆུ་བུར་', 'chubur', 'water bubble'], ['དང་། །', 'dang', 'and']] },
      { en: 'a dream, lightning, a cloud:', words: [['རྨི་ལམ་', 'milam', 'dream'], ['གློག་', 'lok', 'lightning'], ['དང་', 'dang', 'and'], ['སྤྲིན་', 'trin', 'cloud'], ['ལྟ་བུ། །', 'tabu', 'like, such as']] },
      { en: 'see conditioned things this way.', words: [['འདུས་བྱས་', 'düjé', 'conditioned, compounded things'], ['དེ་ལྟར་', 'détar', 'thus, in that way'], ['བལྟ་བར་', 'tawar', 'to view: future stem of ལྟ'], ['བྱ། །', 'ja', 'should be done: future stem of བྱེད']] },
    ],
  },
  {
    id: 'white-crane', level: 'intermediate', title: 'White crane', bo: 'བྱ་དེ་ཁྲུང་ཁྲུང་དཀར་མོ།',
    about: 'A song attributed to Tsangyang Gyatso, the Sixth Dalai Lama.',
    lines: [
      { en: 'White crane,', words: [['བྱ་', 'ja', 'bird'], ['དེ་', 'dé', 'that'], ['ཁྲུང་ཁྲུང་', 'trungtrung', 'crane'], ['དཀར་མོ།', 'karmo', 'white (feminine)']] },
      { en: 'lend me the power of your wings.', words: [['ང་ལ་', 'ngala', 'to me'], ['གཤོག་རྩལ་', 'shoktsel', 'strength of wing'], ['གཡར་དང་།', 'yardang', 'lend, softened into a request by དང']] },
      { en: 'I won’t go far away.', words: [['ཐག་རིང་', 'takring', 'far'], ['རྒྱང་ལ་', 'gyangla', 'to a distance'], ['མི་འགྲོ།', 'mindro', 'will not go']] },
      { en: 'I’ll circle Lithang and come back.', words: [['ལི་ཐང་', 'litang', 'Lithang, a town in Kham'], ['བསྐོར་ནས་', 'korné', 'having circled'], ['སླེབས་ཡོང་།', 'lepyong', 'will arrive, come back']] },
    ],
  },
  {
    id: 'about-me', level: 'intermediate', title: 'My name is Tenzin', bo: 'ངོ་སྤྲོད།',
    about: 'A short introduction in modern spoken style.',
    lines: [
      { en: 'My name is Tenzin.', words: [['ངའི་', 'ngé', 'my'], ['མིང་ལ་', 'mingla', 'name, with ལ'], ['བསྟན་འཛིན་', 'tenzin', 'Tenzin'], ['ཟེར།', 'zer', 'is called']] },
      { en: 'I live in New York now.', words: [['ང་', 'nga', 'I'], ['ད་ལྟ་', 'danta', 'now'], ['ནིའུ་ཡོརྐ་ལ་', 'niu yorkla', 'in New York'], ['སྡོད་ཀྱི་ཡོད།', 'dökyi yö', 'am living, staying']] },
      { en: 'I’m studying Tibetan at the university.', words: [['ངས་', 'ngé', 'I, with the agentive ས'], ['སློབ་གྲྭ་ཆེན་མོར་', 'lapdra chenmor', 'at the university'], ['བོད་སྐད་', 'böké', 'Tibetan language'], ['སྦྱོང་གི་ཡོད།', 'jonggi yö', 'am studying']] },
      { en: 'Reading Tibetan is difficult.', words: [['བོད་ཡིག་', 'böyik', 'written Tibetan'], ['ཀློག་རྒྱུ་', 'lokgyu', 'reading'], ['ཁག་པོ་', 'khakpo', 'difficult'], ['རེད།', 'ré', 'is']] },
      { en: 'But I like it.', words: [['ཡིན་ནའང་', 'yinna-ang', 'but, even so'], ['ང་', 'nga', 'I'], ['བོད་ཡིག་ལ་', 'böyikla', 'written Tibetan, with ལ'], ['དགའ་པོ་ཡོད།', 'gapo yö', 'like, am fond of']] },
    ],
  },
  {
    id: 'teahouse', level: 'intermediate', title: 'At the teahouse', bo: 'ཇ་ཁང་ལ།',
    about: 'An afternoon with a friend, told in the past tense.',
    lines: [
      { en: 'The weather is nice today.', words: [['དེ་རིང་', 'tering', 'today'], ['གནམ་གཤིས་', 'namshi', 'weather'], ['ཡག་པོ་', 'yakpo', 'good'], ['འདུག །', 'duk', 'is (seen for oneself)']] },
      { en: 'I went to the teahouse with a friend.', words: [['ང་', 'nga', 'I'], ['གྲོགས་པོ་', 'drokpo', 'friend'], ['དང་མཉམ་དུ་', 'dang nyamdu', 'together with'], ['ཇ་ཁང་ལ་', 'jakhangla', 'to the teahouse'], ['ཕྱིན་པ་ཡིན།', 'chinpa yin', 'went (on purpose)']] },
      { en: 'We drank sweet tea.', words: [['ང་ཚོས་', 'ngatsö', 'we, with the agentive ས'], ['ཇ་མངར་མོ་', 'ja ngarmo', 'sweet tea'], ['བཏུངས་པ་ཡིན།', 'tungpa yin', 'drank']] },
      { en: 'He ate a lot of momos.', words: [['ཁོས་', 'khö', 'he, with the agentive ས'], ['མོག་མོག་', 'momo', 'momos, dumplings'], ['མང་པོ་', 'mangpo', 'many'], ['བཟས་སོང་།', 'zésong', 'ate (witnessed)']] },
      { en: 'In the evening we went back home.', words: [['དགོང་དྲོ་', 'gongdro', 'evening'], ['ང་ཚོ་', 'ngatso', 'we'], ['ནང་ལ་', 'nangla', 'home'], ['ལོག་པ་ཡིན།', 'lokpa yin', 'returned']] },
    ],
  },
]
export const textById = (id: string) => TEXTS.find(t => t.id === id)
