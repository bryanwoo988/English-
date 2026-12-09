// Original grammar content written for this app (not taken from any textbook).

export default [
  {
    id: "passive",
    cat: "passive",
    title: "The passive",
    hint: "it is done / it was done",
    zh: "被动语态：be + 过去分词。当动作的执行者不重要、未知或显而易见时使用。用 by 引出执行者。各时态都通过变化 be 来构成。",
    points: [
      { h: "Form", p: "be (in the right tense) + past participle.", ex: ["English is spoken here.", "The bridge was built in 1890.", "The room is being cleaned.", "The tickets have been sold."] },
      { h: "When to use it", p: "When the action matters more than who does it.", ex: ["My bike was stolen last night.", "Cars are made in this factory."] },
      { h: "by + agent", p: "Use 'by' only when it is important to say who did it.", ex: ["This song was written by a 15-year-old."] },
      { h: "After modals", p: "modal + be + past participle.", ex: ["The work must be finished today.", "It can't be done."] }
    ],
    ex: [
      { t: "mc", q: "This castle ___ in the 13th century.", o: ["built", "was built", "is building"], a: 1, e: "Past passive: was + past participle." },
      { t: "mc", q: "Your car ___ at the moment. It'll be ready at 5.", o: ["is repaired", "is being repaired", "repairs"], a: 1, e: "Present continuous passive: is being + past participle." },
      { t: "fill", q: "Rice ___ (grow) in many Asian countries.", a: ["is grown"], e: "Present simple passive." },
      { t: "fill", q: "The match has ___ (cancel) because of the rain.", a: ["been cancelled", "been canceled"], e: "Present perfect passive: has been + past participle." },
      { t: "error", parts: ["The letter", "was send", "to the wrong", "address."], a: 1, fix: "was sent", e: "Use the past participle: sent." },
      { t: "order", words: "the results will be announced tomorrow", e: "Future passive: will be + past participle." },
      { t: "mc", q: "These forms must ___ in black ink.", o: ["complete", "be completed", "completed"], a: 1, e: "modal + be + past participle." }
    ]
  },
  {
    id: "have-something-done",
    cat: "passive",
    title: "have something done",
    hint: "I had my hair cut",
    zh: "have/get + 宾语 + 过去分词：请别人为自己做某事（或某事发生在自己身上，通常是不好的事）。",
    points: [
      { h: "Arranging a service", p: "Someone else does the job for you.", ex: ["I'm having my car serviced tomorrow.", "We had the house painted last year."] },
      { h: "get something done", p: "'Get' is more informal.", ex: ["You should get your eyes tested."] },
      { h: "Something bad happened", p: "have + object + past participle can describe an unpleasant experience.", ex: ["She had her bag stolen on holiday."] }
    ],
    ex: [
      { t: "mc", q: "I don't cut my own hair. I ___ every month.", o: ["have it cut", "have cut it", "cut it"], a: 0, e: "have + object + past participle." },
      { t: "order", words: "we are having a new kitchen fitted", e: "be having + object + past participle." },
      { t: "fill", q: "He had his phone ___ (steal) on the train.", a: ["stolen"], e: "Past participle of steal → stolen." },
      { t: "error", parts: ["I need to", "have", "repaired", "my watch."], a: 2, fix: "my watch repaired", e: "Word order: have + object + past participle → have my watch repaired." }
    ]
  },
  {
    id: "reported-speech",
    cat: "reported",
    title: "Reported speech",
    hint: "she said that … / he asked if …",
    zh: "转述别人的话时，时态通常后退一步（am → was, will → would, have done → had done），代词、时间、地点也要相应改变。转述疑问句用陈述语序，一般疑问句用 if/whether。",
    points: [
      { h: "Tense changes", p: "After a past reporting verb, tenses usually move back.", ex: ["'I'm tired.' → She said (that) she was tired.", "'I'll call you.' → He said he would call me."] },
      { h: "say and tell", p: "tell + person; say (to someone).", ex: ["She told me she was leaving.", "She said she was leaving."] },
      { h: "Reported questions", p: "Use statement word order. Yes/no questions use if/whether.", ex: ["'Where do you live?' → He asked me where I lived.", "'Are you OK?' → She asked if I was OK."] },
      { h: "Commands and requests", p: "tell/ask + person + (not) to + verb.", ex: ["'Don't move!' → He told us not to move."] }
    ],
    ex: [
      { t: "mc", q: "'I love this song.' → She said she ___ that song.", o: ["loves", "loved", "had love"], a: 1, e: "Present simple → past simple." },
      { t: "mc", q: "He ___ me that he was busy.", o: ["said", "told", "spoke"], a: 1, e: "tell + person." },
      { t: "mc", q: "'Where is the station?' → She asked me where the station ___.", o: ["is it", "was", "was it"], a: 1, e: "Statement word order in reported questions." },
      { t: "fill", q: "'Do you like jazz?' → He asked me ___ I liked jazz.", a: ["if", "whether"], e: "Yes/no question → if/whether." },
      { t: "fill", q: "'Please close the door.' → She asked me ___ the door.", a: ["to close"], e: "ask + person + to-infinitive." },
      { t: "error", parts: ["She asked me", "what time", "did the film start", "."], a: 2, fix: "the film started", e: "No 'did' and statement order: what time the film started." }
    ]
  },
  {
    id: "questions-tags",
    cat: "questions",
    title: "Indirect questions and question tags",
    hint: "Do you know where …? / …, isn't it?",
    zh: "间接疑问句（Do you know…? Could you tell me…?）后面用陈述语序。反意疑问句：前肯后否、前否后肯，助动词与主句一致。",
    points: [
      { h: "Indirect questions", p: "More polite. After the opening phrase, use statement word order and no do/does/did.", ex: ["Where is the bank? → Could you tell me where the bank is?", "What time does it open? → Do you know what time it opens?"] },
      { h: "Question tags", p: "Positive sentence + negative tag; negative sentence + positive tag. Use the same auxiliary.", ex: ["It's cold, isn't it?", "You don't eat meat, do you?", "She finished early, didn't she?"] },
      { h: "Special tags", p: "I'm … → aren't I? Let's … → shall we? Imperative → will you?", ex: ["I'm late, aren't I?", "Let's go, shall we?"] }
    ],
    ex: [
      { t: "mc", q: "Do you know where ___?", o: ["does she live", "she lives", "lives she"], a: 1, e: "Indirect question → statement order." },
      { t: "mc", q: "You've met Tom, ___?", o: ["haven't you", "didn't you", "have you"], a: 0, e: "Positive + negative tag with the same auxiliary (have)." },
      { t: "fill", q: "She can't swim, ___ she?", a: ["can"], e: "Negative sentence → positive tag." },
      { t: "fill", q: "Let's have a break, ___ we?", a: ["shall"], e: "Let's … → shall we?" },
      { t: "order", words: "could you tell me how much this costs", e: "Indirect question: statement order (this costs)." },
      { t: "error", parts: ["I wonder", "what time", "does the shop", "close."], a: 2, fix: "the shop", e: "Indirect question: I wonder what time the shop closes." }
    ]
  },
  {
    id: "gerund-infinitive",
    cat: "ing-to",
    title: "Verb + -ing or to + infinitive",
    hint: "enjoy doing / decide to do",
    zh: "有些动词后接 -ing（enjoy, mind, avoid, finish, suggest, keep），有些接 to do（want, decide, hope, plan, agree, refuse）。介词后总是用 -ing。",
    points: [
      { h: "Verb + -ing", p: "enjoy, mind, avoid, finish, suggest, keep, consider, imagine, practise, give up.", ex: ["I enjoy cooking.", "Would you mind waiting?"] },
      { h: "Verb + to …", p: "want, decide, hope, plan, agree, refuse, promise, manage, offer, learn, seem.", ex: ["We decided to stay.", "She refused to answer."] },
      { h: "Verb + object + to …", p: "want/ask/tell/advise/allow someone to do.", ex: ["I want you to listen.", "They advised us to book early."] },
      { h: "Preposition + -ing", p: "After in, of, about, at, without, before, after …", ex: ["She's good at drawing.", "He left without saying goodbye."] }
    ],
    ex: [
      { t: "mc", q: "I've finished ___ the report.", o: ["to write", "writing", "write"], a: 1, e: "finish + -ing." },
      { t: "mc", q: "They agreed ___ us.", o: ["helping", "to help", "help"], a: 1, e: "agree + to-infinitive." },
      { t: "fill", q: "Would you mind ___ (open) the window?", a: ["opening"], e: "mind + -ing." },
      { t: "fill", q: "I'm thinking of ___ (change) my job.", a: ["changing"], e: "Preposition + -ing." },
      { t: "error", parts: ["My parents", "want", "that I study", "medicine."], a: 2, fix: "me to study", e: "want + object + to-infinitive: want me to study." },
      { t: "mc", q: "She suggested ___ a taxi.", o: ["to get", "getting", "get"], a: 1, e: "suggest + -ing." }
    ]
  },
  {
    id: "gerund-infinitive-meaning",
    cat: "ing-to",
    title: "remember, stop, try: -ing or to?",
    hint: "a change in meaning",
    zh: "remember/forget doing：记得/忘记做过的事；remember/forget to do：记得/忘记要去做的事。stop doing：停止正在做的事；stop to do：停下来去做另一件事。try doing：试试看（作为方法）；try to do：努力去做。",
    points: [
      { h: "remember / forget", p: "+ to do = something you need to do; + -ing = a memory of something done.", ex: ["Remember to lock the door.", "I remember locking the door. (I have the memory.)"] },
      { h: "stop", p: "stop doing = no longer do; stop to do = stop in order to do.", ex: ["He stopped smoking.", "We stopped to buy some water."] },
      { h: "try", p: "try to do = make an effort; try doing = do it as an experiment.", ex: ["I tried to lift the box, but it was too heavy.", "If you can't sleep, try drinking warm milk."] },
      { h: "like / love / hate", p: "Can take -ing or to with little difference. But would like/love/prefer + to.", ex: ["I'd like to go home."] }
    ],
    ex: [
      { t: "mc", q: "Don't forget ___ the milk on your way home.", o: ["buying", "to buy", "buy"], a: 1, e: "A future task → forget to do." },
      { t: "mc", q: "I'll never forget ___ the Pyramids for the first time.", o: ["seeing", "to see", "see"], a: 0, e: "A memory → forget doing." },
      { t: "mc", q: "We were tired, so we stopped ___ a rest.", o: ["having", "to have", "have"], a: 1, e: "Stopped in order to rest → stop to do." },
      { t: "fill", q: "The screen is frozen. Try ___ (restart) the computer.", a: ["restarting"], e: "An experiment → try doing." },
      { t: "fill", q: "I'd like ___ (visit) Canada one day.", a: ["to visit"], e: "would like + to." }
    ]
  },
  {
    id: "countable-uncountable",
    cat: "nouns",
    title: "Countable and uncountable nouns",
    hint: "a job / work, a suggestion / advice",
    zh: "可数名词有单复数，单数前要用 a/an；不可数名词没有复数，不能直接用 a/an（advice, information, news, furniture, luggage, work, bread 等），可以说 a piece of …。",
    points: [
      { h: "Countable", p: "Can be singular or plural; a/an before singular.", ex: ["a chair, two chairs", "I've got an idea."] },
      { h: "Uncountable", p: "No plural, no a/an: advice, information, news, furniture, luggage, equipment, money, traffic, weather, bread, work.", ex: ["Can I give you some advice?", "The news is good."] },
      { h: "Counting uncountables", p: "a piece of advice, a slice of bread, a bottle of water, an item of news.", ex: ["She gave me a useful piece of information."] },
      { h: "Different meanings", p: "Some nouns are both: a coffee (a cup) / coffee (the drink); a paper (newspaper) / paper (material); a room / room (space).", ex: ["Is there room for one more?"] }
    ],
    ex: [
      { t: "mc", q: "Can you give me some ___ about hotels?", o: ["informations", "information", "an information"], a: 1, e: "'Information' is uncountable." },
      { t: "mc", q: "We had ___ weather on holiday.", o: ["a lovely", "lovely", "lovelies"], a: 1, e: "'Weather' is uncountable: no 'a'." },
      { t: "error", parts: ["I need", "to buy", "some new", "furnitures."], a: 3, fix: "furniture.", e: "'Furniture' has no plural." },
      { t: "fill", q: "Let me give you a piece ___ advice.", a: ["of"], e: "a piece of + uncountable noun." },
      { t: "mc", q: "The news ___ very surprising.", o: ["were", "was", "are"], a: 1, e: "'News' is uncountable and takes a singular verb." }
    ]
  },
  {
    id: "articles",
    cat: "nouns",
    title: "a/an, the and no article",
    hint: "a car / the car / cars",
    zh: "a/an：第一次提到、泛指某一个；the：双方都知道所指的那个、独一无二的事物；泛指一类事物用复数或不可数名词且不加冠词（Dogs are loyal. Life is short.）。",
    points: [
      { h: "a/an — one of many", p: "First mention, or when it doesn't matter which one.", ex: ["I saw a fox in the garden.", "She's a nurse."] },
      { h: "the — a specific one", p: "Second mention, or when it's clear which one.", ex: ["The fox was eating something.", "Can you close the door?", "the sun, the sea, the internet"] },
      { h: "No article — things in general", p: "Plural and uncountable nouns used generally.", ex: ["I like cats.", "Money doesn't buy happiness."] },
      { h: "Fixed expressions", p: "go to school / bed / work, at home, by bus, have breakfast (no article).", ex: ["She goes to work by train."] }
    ],
    ex: [
      { t: "mc", q: "I bought a shirt and a jacket. ___ shirt was cheap.", o: ["A", "The", "—"], a: 1, e: "Second mention → the." },
      { t: "mc", q: "___ vegetables are good for you.", o: ["The", "A", "—"], a: 2, e: "Vegetables in general → no article." },
      { t: "fill", q: "My sister is ___ engineer.", a: ["an"], e: "Jobs take a/an; 'engineer' starts with a vowel sound." },
      { t: "mc", q: "What time do you usually go to ___ bed?", o: ["the", "a", "—"], a: 2, e: "Fixed expression: go to bed." },
      { t: "error", parts: ["The life", "in a big city", "can be", "stressful."], a: 0, fix: "Life", e: "Life in general → no article." },
      { t: "fill", q: "It was ___ hour before the bus arrived.", a: ["an"], e: "'Hour' begins with a vowel sound (silent h)." }
    ]
  },
  {
    id: "quantifiers",
    cat: "determiners",
    title: "some/any, much/many, a few/a little",
    hint: "quantity words",
    zh: "some 用于肯定句和请求/提议；any 用于否定句和疑问句。many/a few 修饰可数名词；much/a little 修饰不可数名词。a few/a little = 一些（积极）；few/little = 很少（消极）。",
    points: [
      { h: "some and any", p: "some in positive sentences, offers and requests; any in negatives and most questions.", ex: ["There's some milk in the fridge.", "Would you like some cake?", "We don't have any bread."] },
      { h: "much and many", p: "many + plural countable; much + uncountable (mainly in questions and negatives). a lot of works with both.", ex: ["How many people came?", "I don't have much time.", "She has a lot of friends."] },
      { h: "a few / a little", p: "a few + countable, a little + uncountable = some, enough.", ex: ["I have a few questions.", "Add a little salt."] },
      { h: "few / little", p: "Without 'a' = not much, not enough (negative idea).", ex: ["Few people understood him.", "There's little hope."] }
    ],
    ex: [
      { t: "mc", q: "Is there ___ coffee left?", o: ["some", "any", "many"], a: 1, e: "Question → any." },
      { t: "mc", q: "How ___ money did you spend?", o: ["many", "much", "few"], a: 1, e: "Money is uncountable → much." },
      { t: "mc", q: "I speak ___ Italian — enough to order food.", o: ["a little", "a few", "little"], a: 0, e: "Uncountable + positive idea → a little." },
      { t: "mc", q: "The film was boring and ___ people stayed to the end.", o: ["a few", "few", "little"], a: 1, e: "Countable + negative idea → few." },
      { t: "error", parts: ["There aren't", "much", "chairs", "in this room."], a: 1, fix: "many", e: "Chairs are countable → many." },
      { t: "fill", q: "Can I have ___ water, please?", a: ["some"], e: "A request → some." }
    ]
  },
  {
    id: "all-both-each",
    cat: "determiners",
    title: "all, both, each, every, either, neither",
    hint: "talking about groups",
    zh: "both/either/neither 用于两者；all 用于三者及以上。each 强调个体，every 强调整体，后接单数名词。neither = 两者都不，either = 两者中任一。",
    points: [
      { h: "Two things", p: "both (the two), either (one or the other), neither (not one and not the other).", ex: ["Both restaurants are good.", "You can sit at either end.", "Neither answer is correct."] },
      { h: "all", p: "For three or more, or a whole amount.", ex: ["All the students passed.", "She ate all the cake."] },
      { h: "each and every", p: "+ singular noun. 'Each' sees things separately and can be used for two; 'every' sees them as a group.", ex: ["Each player has a number.", "I go swimming every day."] },
      { h: "of + the/these/my", p: "both of the …, each of my …, neither of them (+ singular verb in formal English).", ex: ["Neither of them knows."] }
    ],
    ex: [
      { t: "mc", q: "I have two sisters. ___ of them live abroad.", o: ["All", "Both", "Every"], a: 1, e: "Two people → both." },
      { t: "mc", q: "___ room in the hotel has a balcony.", o: ["All", "Every", "Both"], a: 1, e: "every + singular noun." },
      { t: "mc", q: "'Tea or coffee?' '___ — I'll have water.'", o: ["Either", "Neither", "Both"], a: 1, e: "Not one and not the other → neither." },
      { t: "error", parts: ["Each", "students", "has to", "bring a pen."], a: 1, fix: "student", e: "each + singular noun." },
      { t: "fill", q: "You can take ___ bus — both go to the centre.", a: ["either"], e: "One or the other of two → either." }
    ]
  },
  {
    id: "relative-clauses",
    cat: "relative",
    title: "Relative clauses",
    hint: "who / which / that / whose / where",
    zh: "限定性定语从句说明「是哪一个」，不用逗号，可用 that，宾格关系代词可省略。非限定性定语从句补充额外信息，用逗号隔开，不能用 that。",
    points: [
      { h: "who / which / that", p: "who for people, which for things, that for both (in defining clauses).", ex: ["The woman who lives next door is a pilot.", "The book that I'm reading is great."] },
      { h: "Leaving out the pronoun", p: "You can leave it out when it is the object of the clause.", ex: ["The book (that) I'm reading is great.", "Not: The woman lives next door is a pilot."] },
      { h: "whose and where", p: "whose = belonging to; where = in/at which (place).", ex: ["That's the man whose car was stolen.", "This is the café where we met."] },
      { h: "Non-defining clauses", p: "Extra information, with commas. Use who/which, not that.", ex: ["My brother, who lives in Oslo, is visiting.", "We went to Rome, which was wonderful."] }
    ],
    ex: [
      { t: "mc", q: "The man ___ fixed my car was very helpful.", o: ["which", "who", "whose"], a: 1, e: "A person as subject → who (or that)." },
      { t: "mc", q: "That's the girl ___ brother is in my class.", o: ["who", "whose", "which"], a: 1, e: "Possession → whose." },
      { t: "mc", q: "Paris, ___ is the capital of France, is beautiful.", o: ["that", "which", "where"], a: 1, e: "Non-defining clause about a thing → which (not that)." },
      { t: "fill", q: "Is this the hotel ___ you stayed last year?", a: ["where"], e: "Place → where (or 'which you stayed in')." },
      { t: "error", parts: ["The film", "what we watched", "last night", "was boring."], a: 1, fix: "that we watched", e: "'What' is not a relative pronoun here: that/which (or nothing)." },
      { t: "order", words: "the people we met on holiday were very friendly", e: "Object pronoun left out: (who) we met." }
    ]
  },
  {
    id: "ing-ed-adjectives",
    cat: "adjectives",
    title: "-ing and -ed adjectives; adjectives and adverbs",
    hint: "bored/boring, quick/quickly",
    zh: "-ed 形容词描述人的感受（I'm bored），-ing 形容词描述引起这种感受的事物（The film is boring）。形容词修饰名词或在系动词后，副词修饰动词。well 是 good 的副词；fast, hard, late 形副同形。",
    points: [
      { h: "-ed: how you feel", p: "bored, interested, tired, excited, confused, surprised.", ex: ["I was surprised by the news."] },
      { h: "-ing: what causes the feeling", p: "boring, interesting, tiring, exciting, confusing, surprising.", ex: ["The news was surprising."] },
      { h: "Adjective or adverb?", p: "Adjectives describe nouns and follow be/look/feel/seem/taste. Adverbs describe verbs.", ex: ["She's a careful driver. She drives carefully.", "You look tired. (not tiredly)"] },
      { h: "Irregular adverbs", p: "good → well; fast, hard, late, early stay the same. hardly = almost not; lately = recently.", ex: ["He plays the piano well.", "I've been working hard.", "I can hardly hear you."] }
    ],
    ex: [
      { t: "mc", q: "The lecture was so ___ that I fell asleep.", o: ["bored", "boring", "bore"], a: 1, e: "The lecture causes the feeling → boring." },
      { t: "mc", q: "I'm ___ in history.", o: ["interesting", "interested", "interest"], a: 1, e: "How I feel → interested." },
      { t: "mc", q: "She speaks English very ___.", o: ["good", "well", "goodly"], a: 1, e: "Adverb of good → well." },
      { t: "fill", q: "Please drive ___ (careful). The roads are icy.", a: ["carefully"], e: "Describes the verb 'drive' → adverb." },
      { t: "error", parts: ["This soup", "tastes", "deliciously", "."], a: 2, fix: "delicious", e: "After 'taste' (a linking verb), use an adjective." },
      { t: "mc", q: "He works very ___ — he's always the last to leave.", o: ["hardly", "hard", "harder"], a: 1, e: "'Hard' is the adverb; 'hardly' means 'almost not'." }
    ]
  },
  {
    id: "comparison",
    cat: "adjectives",
    title: "Comparatives and superlatives",
    hint: "cheaper, more expensive, the best, as … as",
    zh: "单音节形容词加 -er/-est，多音节用 more/most。不规则：good–better–best, bad–worse–worst, far–further–furthest。as … as 表示同等程度；much/far/a bit 可修饰比较级。",
    points: [
      { h: "Short adjectives", p: "-er / the -est. Double the consonant after a short vowel; y → i.", ex: ["cheap → cheaper → the cheapest", "big → bigger, happy → happier"] },
      { h: "Long adjectives", p: "more / the most.", ex: ["expensive → more expensive → the most expensive"] },
      { h: "Irregular", p: "good/better/best, bad/worse/worst, far/further/furthest.", ex: ["This is the worst day of my life."] },
      { h: "as … as and modifiers", p: "as + adjective + as for equality; much/far/a lot/a bit + comparative.", ex: ["He's as tall as his father.", "It's much colder today."] }
    ],
    ex: [
      { t: "mc", q: "This test was ___ than the last one.", o: ["more easy", "easier", "easyer"], a: 1, e: "Two-syllable adjective ending in -y → easier." },
      { t: "mc", q: "It's the ___ film I've ever seen.", o: ["worse", "worst", "baddest"], a: 1, e: "Superlative of bad → worst." },
      { t: "fill", q: "My bag isn't as heavy ___ yours.", a: ["as"], e: "as … as." },
      { t: "fill", q: "Train travel is ___ (comfortable) than flying.", a: ["more comfortable"], e: "Long adjective → more comfortable." },
      { t: "error", parts: ["She is", "more taller", "than", "her brother."], a: 1, fix: "taller", e: "Don't use 'more' with -er." },
      { t: "mc", q: "The new phone is ___ more expensive than the old one.", o: ["very", "much", "most"], a: 1, e: "Use much/far, not very, before comparatives." }
    ]
  },
  {
    id: "so-such-too-enough",
    cat: "adjectives",
    title: "so/such and too/enough",
    hint: "so good / such a good day; too small / big enough",
    zh: "so + 形容词/副词；such (a/an) + (形容词) + 名词。too + 形容词 = 太……（不好）；形容词 + enough = 足够；enough + 名词。",
    points: [
      { h: "so and such", p: "so + adjective; such + a/an + adjective + noun (or + plural/uncountable noun).", ex: ["The view was so beautiful.", "It was such a beautiful view.", "They're such nice people."] },
      { h: "too", p: "too + adjective = more than is good or possible.", ex: ["This coffee is too hot to drink."] },
      { h: "enough", p: "adjective + enough; enough + noun.", ex: ["Are you old enough to vote?", "We don't have enough chairs."] }
    ],
    ex: [
      { t: "mc", q: "It was ___ a long journey that we slept all the next day.", o: ["so", "such", "too"], a: 1, e: "such + a + adjective + noun." },
      { t: "mc", q: "I'm ___ tired to go out tonight.", o: ["enough", "so", "too"], a: 2, e: "too + adjective + to-infinitive." },
      { t: "error", parts: ["The room", "isn't", "enough big", "for us."], a: 2, fix: "big enough", e: "adjective + enough." },
      { t: "fill", q: "There isn't ___ time to finish today.", a: ["enough"], e: "enough + noun." },
      { t: "fill", q: "The music was ___ loud that I couldn't hear you.", a: ["so"], e: "so + adjective + that." }
    ]
  },
  {
    id: "linking",
    cat: "conjunctions",
    title: "although, despite, unless, in case",
    hint: "linking ideas",
    zh: "although/though + 从句；despite/in spite of + 名词或 -ing。unless = if not。in case = 以防万一（为可能发生的事预先做准备）。",
    points: [
      { h: "although vs despite", p: "although + subject + verb; despite / in spite of + noun or -ing.", ex: ["Although it was raining, we went out.", "Despite the rain, we went out.", "In spite of feeling ill, she went to work."] },
      { h: "unless", p: "= if … not.", ex: ["I won't go unless you come with me."] },
      { h: "in case", p: "Because something might happen.", ex: ["Take an umbrella in case it rains."] },
      { h: "so that / to", p: "For purpose.", ex: ["I left early so that I wouldn't be late."] }
    ],
    ex: [
      { t: "mc", q: "___ he's rich, he isn't happy.", o: ["Despite", "Although", "In spite"], a: 1, e: "Followed by a clause → although." },
      { t: "mc", q: "We enjoyed the trip ___ the bad weather.", o: ["although", "despite", "unless"], a: 1, e: "Followed by a noun → despite." },
      { t: "mc", q: "Write down my number ___ you need it.", o: ["unless", "in case", "although"], a: 1, e: "As a precaution → in case." },
      { t: "fill", q: "You can't come in ___ you have a ticket.", a: ["unless"], e: "= if you don't have a ticket." },
      { t: "error", parts: ["Despite of", "being tired,", "he kept", "working."], a: 0, fix: "Despite", e: "'Despite' has no 'of'. (In spite of / Despite.)" }
    ]
  },
  {
    id: "prepositions",
    cat: "prepositions",
    title: "at, on, in (time and place)",
    hint: "at 5 o'clock, on Monday, in July",
    zh: "时间：at + 时刻/节日（at night, at the weekend）；on + 日期/星期；in + 月份/年份/季节/上午下午。地点：at 表示一个点，on 表示表面，in 表示在内部或区域内。",
    points: [
      { h: "Time", p: "at + clock times and short points (at noon, at night, at the weekend); on + days and dates; in + months, years, seasons, parts of the day.", ex: ["at 7.30, on Friday, on 3 May, in 2024, in the evening"] },
      { h: "No preposition", p: "Not before this/next/last/every.", ex: ["I'll see you next week. (not on next week)"] },
      { h: "Place", p: "at = a point or event; on = a surface or line; in = inside an area or space.", ex: ["at the bus stop, at a party", "on the wall, on the second floor", "in the box, in London"] },
      { h: "on time / in time", p: "on time = punctual; in time = early enough.", ex: ["The train left on time.", "We got there just in time to see the start."] }
    ],
    ex: [
      { t: "mc", q: "My birthday is ___ June.", o: ["on", "in", "at"], a: 1, e: "Months → in." },
      { t: "mc", q: "The shop closes ___ 6 pm.", o: ["in", "on", "at"], a: 2, e: "Clock times → at." },
      { t: "mc", q: "There's a picture ___ the wall.", o: ["in", "on", "at"], a: 1, e: "A surface → on." },
      { t: "fill", q: "I was born ___ 12 March.", a: ["on"], e: "Dates → on." },
      { t: "error", parts: ["We're going", "to Spain", "on next", "month."], a: 2, fix: "next", e: "No preposition before next/last/this/every." },
      { t: "mc", q: "She lives ___ a small village near York.", o: ["at", "in", "on"], a: 1, e: "Inside an area → in." }
    ]
  }
];
