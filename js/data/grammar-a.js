// Original grammar content written for this app (not taken from any textbook).
// Question types: mc (multiple choice), fill (type the answer), order (put words in order),
// error (find the wrong part). See docs/content-pack.md.

export default [
  {
    id: "present-simple-continuous",
    cat: "present-past",
    title: "Present simple and present continuous",
    hint: "I work / I am working",
    zh: "一般现在时表示习惯、事实和长期状态；现在进行时表示此刻或这段时间正在进行、暂时的动作。状态动词（know, like, want, need, believe 等）通常不用进行时。",
    points: [
      { h: "Present simple: habits and facts", p: "Use it for things that are true in general or happen regularly.", ex: ["Water boils at 100 degrees.", "Mia walks to school every day."] },
      { h: "Present continuous: now and temporary", p: "Use am/is/are + -ing for actions in progress now, or for a temporary period around now.", ex: ["Be quiet — the baby is sleeping.", "I'm staying with my aunt until I find a flat."] },
      { h: "State verbs", p: "Verbs for thoughts, feelings and possession (know, like, want, own, mean, seem) are not normally used in the continuous.", ex: ["I know the answer. (not I'm knowing)", "This bag belongs to Tom."] },
      { h: "Changing situations", p: "Use the continuous with get, change, become, increase for things that are developing.", ex: ["The climate is getting warmer.", "Your English is improving fast."] }
    ],
    ex: [
      { t: "mc", q: "Look! It ___ again.", o: ["snows", "is snowing", "snow"], a: 1, e: "'Look!' shows the action is happening now → present continuous." },
      { t: "mc", q: "My brother ___ in a bank. He's worked there for years.", o: ["works", "is working", "work"], a: 0, e: "A permanent situation → present simple." },
      { t: "mc", q: "I ___ what you mean.", o: ["am understanding", "understand", "understands"], a: 1, e: "'Understand' is a state verb, so the simple form is used." },
      { t: "fill", q: "She usually ___ (drink) tea, but today she's having coffee.", a: ["drinks"], e: "'Usually' signals a habit → present simple, 3rd person -s." },
      { t: "fill", q: "Prices ___ (go) up all the time these days.", a: ["are going", "'re going"], e: "A changing situation → present continuous." },
      { t: "order", words: "what are you doing at the moment", e: "Question form of the present continuous: what + are + you + doing." },
      { t: "error", parts: ["I am", "needing", "some help", "with this."], a: 1, fix: "need", e: "'Need' is a state verb: I need some help." },
      { t: "mc", q: "How often ___ to the gym?", o: ["are you going", "do you go", "you go"], a: 1, e: "'How often' asks about a habit → do you go." }
    ]
  },
  {
    id: "past-simple-continuous",
    cat: "present-past",
    title: "Past simple and past continuous",
    hint: "I did / I was doing",
    zh: "一般过去时表示过去某时完成的动作；过去进行时表示过去某一时刻正在进行的动作，常与 when/while 连用：长动作用进行时，打断它的短动作用一般过去时。",
    points: [
      { h: "Past simple: finished actions", p: "Use it for completed actions at a known time in the past. Regular verbs add -ed; many common verbs are irregular.", ex: ["We moved to Leeds in 2019.", "She lost her keys yesterday."] },
      { h: "Past continuous: in the middle of something", p: "Use was/were + -ing for an action in progress at a past moment.", ex: ["At 8 o'clock I was having dinner.", "They were waiting for the bus."] },
      { h: "Interrupted actions", p: "The longer action is continuous; the shorter action that interrupts it is simple.", ex: ["I was cooking when the phone rang.", "While we were walking, it started to rain."] },
      { h: "A sequence of actions", p: "For one action after another, use the past simple for all of them.", ex: ["He opened the door, turned on the light and sat down."] }
    ],
    ex: [
      { t: "mc", q: "When I arrived, they ___ dinner, so I joined them.", o: ["had", "were having", "have"], a: 1, e: "Dinner was in progress when I arrived." },
      { t: "mc", q: "I ___ my wallet on the train last week.", o: ["was leaving", "left", "leave"], a: 1, e: "A finished action at a finished time." },
      { t: "fill", q: "While she ___ (drive) home, she saw an accident.", a: ["was driving"], e: "The longer background action → past continuous." },
      { t: "fill", q: "We ___ (buy) a new car last month.", a: ["bought"], e: "'Buy' is irregular: buy – bought – bought." },
      { t: "order", words: "what were you doing when I called", e: "Past continuous question + 'when' + past simple." },
      { t: "error", parts: ["He was", "falling", "off his bike", "and broke his arm."], a: 1, fix: "fell", e: "A sequence of short completed actions → past simple: he fell … and broke." },
      { t: "mc", q: "Did you ___ the match last night?", o: ["watched", "watch", "watching"], a: 1, e: "After 'did', use the base form." }
    ]
  },
  {
    id: "present-perfect-past",
    cat: "present-perfect",
    title: "Present perfect and past simple",
    hint: "I have done / I did",
    zh: "现在完成时把过去和现在联系起来（经历、结果、尚未结束的时间段）；一般过去时用于已经结束的、明确的过去时间（yesterday, in 2010, last week, ago）。",
    points: [
      { h: "Present perfect: past with a present result", p: "have/has + past participle. The time is not stated or not finished.", ex: ["I've lost my phone. (I don't have it now.)", "Have you ever been to Japan?"] },
      { h: "Past simple: a finished time", p: "If you say or ask when, use the past simple.", ex: ["I lost my phone yesterday.", "When did you go to Japan?"] },
      { h: "just, already, yet", p: "These are common with the present perfect. 'Yet' goes in questions and negatives, usually at the end.", ex: ["She's just left.", "Have you finished yet?", "I haven't decided yet."] },
      { h: "Unfinished time periods", p: "today, this week, this year — use the present perfect if the period is not over.", ex: ["I've drunk three coffees this morning. (It's still morning.)"] }
    ],
    ex: [
      { t: "mc", q: "I ___ that film. Shall we watch something else?", o: ["saw", "have seen", "see"], a: 1, e: "Experience with a present consequence; no time given." },
      { t: "mc", q: "We ___ to Paris two years ago.", o: ["have been", "went", "have gone"], a: 1, e: "'Two years ago' is a finished time → past simple." },
      { t: "fill", q: "___ you ever ___ (eat) sushi?", a: ["have / eaten", "have/eaten", "have eaten"], e: "Life experience: Have you ever eaten …?" },
      { t: "mc", q: "She ___ her homework yet.", o: ["didn't finish", "hasn't finished", "not finished"], a: 1, e: "'Yet' + negative → present perfect." },
      { t: "error", parts: ["I have", "met", "your sister", "last Saturday."], a: 0, fix: "I", e: "'Last Saturday' is a finished time: I met your sister last Saturday." },
      { t: "order", words: "has the train left yet", e: "Present perfect question with 'yet' at the end." },
      { t: "mc", q: "'Where's Ana?' 'She ___ to the shop. She'll be back soon.'", o: ["has been", "has gone", "went to"], a: 1, e: "'Has gone' = she is there now; 'has been' = she went and came back." }
    ]
  },
  {
    id: "present-perfect-continuous",
    cat: "present-perfect",
    title: "Present perfect continuous; for and since",
    hint: "I have been doing",
    zh: "现在完成进行时 (have been + -ing) 强调从过去持续到现在、可能仍在继续的动作。for + 一段时间；since + 起始时间点。",
    points: [
      { h: "Form and use", p: "have/has been + -ing for an activity that started in the past and is still going on, or has just stopped with a visible result.", ex: ["I've been learning Spanish for six months.", "Your eyes are red. Have you been crying?"] },
      { h: "for and since", p: "for + a period (for two hours, for ages); since + a starting point (since Monday, since 2015, since I was a child).", ex: ["They've lived here for ten years.", "They've lived here since 2015."] },
      { h: "Simple or continuous?", p: "Use the simple for how many / how much (a completed result); the continuous for how long (the activity).", ex: ["I've written four emails.", "I've been writing emails all morning."] },
      { h: "State verbs", p: "State verbs use the simple form even for duration.", ex: ["I've known Sam since school. (not I've been knowing)"] }
    ],
    ex: [
      { t: "mc", q: "I've been waiting here ___ 10 o'clock.", o: ["for", "since", "from"], a: 1, e: "10 o'clock is a starting point → since." },
      { t: "mc", q: "She has worked here ___ three years.", o: ["since", "for", "during"], a: 1, e: "Three years is a period → for." },
      { t: "fill", q: "How long ___ you ___ (study) English?", a: ["have / been studying", "have/been studying", "have been studying"], e: "How long + present perfect continuous." },
      { t: "mc", q: "I ___ three chapters of the book so far.", o: ["have been reading", "have read", "read"], a: 1, e: "A number of things completed → present perfect simple." },
      { t: "error", parts: ["We have been", "knowing", "each other", "since 2012."], a: 1, fix: "known", e: "'Know' is a state verb: We have known each other since 2012." },
      { t: "order", words: "it has been raining all day", e: "has + been + -ing for an activity over a period." }
    ]
  },
  {
    id: "past-perfect",
    cat: "present-perfect",
    title: "Past perfect",
    hint: "I had done",
    zh: "过去完成时 (had + 过去分词) 表示「过去的过去」：在过去某一时间点之前已经发生的事。",
    points: [
      { h: "Earlier past", p: "Use had + past participle when you are talking about the past and want to go back to an earlier time.", ex: ["When we got to the station, the train had left.", "I didn't recognise him — he had grown a beard."] },
      { h: "Compare with past simple", p: "Past simple for actions in sequence; past perfect when one action was already complete.", ex: ["When Ella arrived, we started dinner. (she arrived, then we started)", "When Ella arrived, we had started dinner. (we started before she arrived)"] },
      { h: "Past perfect continuous", p: "had been + -ing for an activity that continued up to a past moment.", ex: ["He was tired because he had been running."] }
    ],
    ex: [
      { t: "mc", q: "By the time we arrived, the film ___.", o: ["already started", "had already started", "has already started"], a: 1, e: "The film started before our arrival → past perfect." },
      { t: "fill", q: "I couldn't get in because I ___ (forget) my keys.", a: ["had forgotten", "'d forgotten"], e: "Forgetting happened before 'couldn't get in'." },
      { t: "mc", q: "She was out of breath. She ___.", o: ["had been running", "has been running", "ran"], a: 0, e: "A continuing activity before a past moment → past perfect continuous." },
      { t: "error", parts: ["When I", "had got home,", "I", "made some tea."], a: 1, fix: "got home,", e: "A simple sequence → past simple: When I got home, I made some tea." },
      { t: "order", words: "I had never seen snow before that trip", e: "had + never + past participle." }
    ]
  },
  {
    id: "used-to",
    cat: "present-perfect",
    title: "used to, be used to, get used to",
    hint: "I used to do / I'm used to doing",
    zh: "used to + 动词原形：过去的习惯或状态（现在不再）。be used to + -ing/名词：习惯于……；get used to + -ing：逐渐习惯。",
    points: [
      { h: "used to + infinitive", p: "Something that was true or happened regularly in the past but not now.", ex: ["I used to play the piano.", "There used to be a cinema here."] },
      { h: "Questions and negatives", p: "Use did + use to (no -d).", ex: ["Did you use to live in Rome?", "We didn't use to have a car."] },
      { h: "be used to + -ing", p: "Means 'be familiar with something, so it's not strange'. The 'to' is a preposition.", ex: ["I'm used to getting up early.", "She isn't used to the cold."] },
      { h: "get used to + -ing", p: "The process of becoming familiar.", ex: ["It took me a while to get used to driving on the left."] }
    ],
    ex: [
      { t: "mc", q: "I ___ smoke, but I stopped five years ago.", o: ["was used to", "used to", "use to"], a: 1, e: "A past habit that has stopped → used to + infinitive." },
      { t: "mc", q: "Don't worry about me. I'm used to ___ alone.", o: ["live", "living", "lived"], a: 1, e: "be used to + -ing." },
      { t: "fill", q: "Did you ___ go swimming as a child?", a: ["use to"], e: "In questions with 'did': use to (no -d)." },
      { t: "mc", q: "It's hard at first, but you'll soon get used to ___ the new system.", o: ["use", "using", "used"], a: 1, e: "get used to + -ing." },
      { t: "error", parts: ["When I was young", "I was used to", "climb", "trees."], a: 1, fix: "I used to", e: "Past habit → I used to climb trees." }
    ]
  },
  {
    id: "future-forms",
    cat: "future",
    title: "will, going to and present continuous for the future",
    hint: "I'll do / I'm going to do / I'm doing",
    zh: "will：说话时临时决定、预测、承诺、提议；be going to：已有的打算、根据现在迹象的预测；现在进行时：已安排好的计划（有时间、地点、与他人约定）。时刻表用一般现在时。",
    points: [
      { h: "will: instant decisions, offers, promises", p: "Decided at the moment of speaking.", ex: ["'The phone's ringing.' 'I'll get it.'", "I'll help you with your bags."] },
      { h: "going to: intentions", p: "Something you have already decided to do.", ex: ["I'm going to start a new course in May."] },
      { h: "going to: predictions with evidence", p: "When something in the present shows what will happen.", ex: ["Look at those clouds. It's going to rain."] },
      { h: "Present continuous: arrangements", p: "Fixed plans, often with a time and other people involved.", ex: ["I'm meeting Lucy at 6 tomorrow."] },
      { h: "Present simple: timetables", p: "For schedules and timetables.", ex: ["The train leaves at 7.45."] }
    ],
    ex: [
      { t: "mc", q: "'I'm cold.' 'I ___ close the window.'", o: ["'m going to", "'ll", "'m closing"], a: 1, e: "A decision made now → will." },
      { t: "mc", q: "We've bought the paint. We ___ the kitchen this weekend.", o: ["'ll paint", "'re going to paint", "paint"], a: 1, e: "An intention decided earlier → going to." },
      { t: "mc", q: "Be careful! You ___ fall!", o: ["will", "are going to", "fall"], a: 1, e: "Present evidence → going to." },
      { t: "fill", q: "I ___ (have) lunch with my boss tomorrow at 1. It's in my diary.", a: ["'m having", "am having"], e: "A fixed arrangement → present continuous." },
      { t: "mc", q: "The concert ___ at 8 pm, according to the programme.", o: ["starts", "is going to start", "will be starting"], a: 0, e: "A timetable → present simple." },
      { t: "order", words: "what are you going to do after the exam", e: "Question with be going to." }
    ]
  },
  {
    id: "future-continuous-perfect",
    cat: "future",
    title: "Future continuous and future perfect",
    hint: "will be doing / will have done",
    zh: "将来进行时 (will be + -ing)：将来某时刻正在进行的动作。将来完成时 (will have + 过去分词)：到将来某时间点之前已经完成的动作，常与 by 连用。",
    points: [
      { h: "will be doing", p: "An action that will be in progress at a future time.", ex: ["This time tomorrow I'll be lying on a beach."] },
      { h: "will have done", p: "An action that will be complete before a future time.", ex: ["By June I'll have finished my degree."] },
      { h: "by", p: "by + time = not later than.", ex: ["Will you have finished by Friday?"] }
    ],
    ex: [
      { t: "mc", q: "Don't call at 9 — we ___ dinner then.", o: ["will have", "will be having", "have had"], a: 1, e: "In progress at 9 → future continuous." },
      { t: "mc", q: "By the end of this year, I ___ here for a decade.", o: ["will work", "will have worked", "will be work"], a: 1, e: "Complete by a future time → future perfect." },
      { t: "fill", q: "In an hour the plane ___ (land) and we'll be home.", a: ["will have landed", "'ll have landed"], e: "Completed before 'in an hour'." },
      { t: "order", words: "I will be working late tonight", e: "will + be + -ing." }
    ]
  },
  {
    id: "time-clauses",
    cat: "future",
    title: "when, if, as soon as + present for the future",
    hint: "when I get home …",
    zh: "在 when, if, as soon as, before, after, until 等引导的时间/条件从句中，用一般现在时（或现在完成时）表示将来，不用 will。",
    points: [
      { h: "No 'will' after time words", p: "After when/as soon as/before/after/until, use a present tense with future meaning.", ex: ["I'll call you when I get home. (not when I will get)", "Wait here until I come back."] },
      { h: "Present perfect for completion", p: "Use the present perfect to stress that one thing is finished first.", ex: ["You can go out when you've finished your homework."] },
      { h: "if or when?", p: "'When' = sure to happen; 'if' = maybe.", ex: ["When I see Kate, I'll tell her. (I'll see her.)", "If I see Kate, I'll tell her. (I may see her.)"] }
    ],
    ex: [
      { t: "mc", q: "I'll text you as soon as the results ___.", o: ["will come", "come", "came"], a: 1, e: "Present simple after 'as soon as'." },
      { t: "error", parts: ["Before you", "will leave,", "please", "turn off the lights."], a: 1, fix: "leave,", e: "No 'will' after 'before'." },
      { t: "fill", q: "We'll start the meeting when everyone ___ (arrive).", a: ["arrives", "has arrived"], e: "Present (or present perfect) after 'when'." },
      { t: "mc", q: "___ it rains tomorrow, we'll stay inside.", o: ["When", "If", "Until"], a: 1, e: "Rain is only possible → if." }
    ]
  },
  {
    id: "ability",
    cat: "modals",
    title: "can, could and be able to",
    hint: "ability and possibility",
    zh: "can/could 表示能力；be able to 用于 can 没有的形式（将来、完成时、不定式）。过去某一次「成功做到」用 was able to / managed to，而不是 could。",
    points: [
      { h: "can / can't", p: "Present ability or possibility.", ex: ["She can speak four languages."] },
      { h: "be able to", p: "Use where 'can' is impossible: will be able to, have been able to, to be able to.", ex: ["I haven't been able to sleep.", "You'll be able to see it from the window."] },
      { h: "could vs was able to", p: "'Could' for general past ability; 'was able to / managed to' for success on one occasion. 'Couldn't' works for both.", ex: ["My grandfather could swim very well.", "The fire spread fast, but everyone was able to escape."] }
    ],
    ex: [
      { t: "mc", q: "I'd love to ___ play the guitar.", o: ["can", "be able to", "could"], a: 1, e: "After 'to', use 'be able to'." },
      { t: "mc", q: "The door was locked, but we ___ get in through a window.", o: ["could", "were able to", "can"], a: 1, e: "Success on one occasion → were able to." },
      { t: "fill", q: "When I was five, I ___ (ability) read already.", a: ["could"], e: "General ability in the past → could." },
      { t: "error", parts: ["I", "will can", "help you", "tomorrow."], a: 1, fix: "will be able to", e: "'Can' has no future form: will be able to." }
    ]
  },
  {
    id: "deduction",
    cat: "modals",
    title: "must, can't, might: certainty",
    hint: "It must be / It can't be / It might be",
    zh: "表示推测：must（肯定是）、can't（不可能是）、may/might/could（可能是）。推测过去：must/can't/might + have + 过去分词。",
    points: [
      { h: "Present deduction", p: "must = I'm sure it's true; can't = I'm sure it's not true; may/might/could = possibly true.", ex: ["You've been travelling all day. You must be tired.", "That can't be Ben — he's in Spain.", "Take an umbrella. It might rain."] },
      { h: "Past deduction", p: "modal + have + past participle.", ex: ["The ground is wet. It must have rained.", "She can't have seen us — she didn't wave."] },
      { h: "mightn't / may not", p: "For negative possibility use might not / may not (not 'can't').", ex: ["He might not know the address."] }
    ],
    ex: [
      { t: "mc", q: "He's got three cars and a boat. He ___ be rich.", o: ["can't", "must", "might not"], a: 1, e: "Logical certainty → must." },
      { t: "mc", q: "That ___ be the right answer — it's far too high.", o: ["must", "can't", "may"], a: 1, e: "Certain it's not true → can't." },
      { t: "fill", q: "I can't find my phone. I ___ (might) left it on the bus.", a: ["might have", "may have", "could have"], e: "Past possibility → might have + past participle." },
      { t: "mc", q: "The lights are off. They ___ gone to bed.", o: ["must have", "can't have", "must"], a: 0, e: "Certain deduction about the past." },
      { t: "order", words: "she might not be at home", e: "might not + base verb." }
    ]
  },
  {
    id: "obligation",
    cat: "modals",
    title: "must, have to, mustn't, don't have to",
    hint: "obligation and necessity",
    zh: "must/have to：必须；mustn't：禁止（不可以）；don't have to / needn't：不必（没有必要）。过去式只有 had to。",
    points: [
      { h: "must and have to", p: "Both mean it is necessary. 'Must' often shows the speaker's feeling; 'have to' often shows an outside rule.", ex: ["I must call my mum tonight.", "In this job I have to wear a uniform."] },
      { h: "mustn't vs don't have to", p: "mustn't = it is not allowed. don't have to = it is not necessary.", ex: ["You mustn't park here.", "You don't have to come if you're busy."] },
      { h: "Past and future", p: "Use had to / will have to.", ex: ["We had to wait an hour.", "You'll have to show your passport."] }
    ],
    ex: [
      { t: "mc", q: "You ___ tell anyone. It's a secret!", o: ["don't have to", "mustn't", "needn't"], a: 1, e: "Not allowed → mustn't." },
      { t: "mc", q: "It's Sunday, so I ___ get up early.", o: ["mustn't", "don't have to", "can't"], a: 1, e: "Not necessary → don't have to." },
      { t: "fill", q: "Yesterday I ___ (necessary) work until 10 pm.", a: ["had to"], e: "Past of must/have to → had to." },
      { t: "error", parts: ["Did you", "must", "pay", "for the tickets?"], a: 1, fix: "have to", e: "No past/question form of must here: Did you have to pay?" },
      { t: "mc", q: "Passengers ___ fasten their seat belts.", o: ["must", "needn't", "don't have to"], a: 0, e: "A strong rule → must." }
    ]
  },
  {
    id: "advice",
    cat: "modals",
    title: "should, ought to, had better",
    hint: "advice and opinion",
    zh: "should / ought to：建议、应该；had better (’d better) + 动词原形：最好……（否则会有不好的后果），用于具体情况。should have + 过去分词：本应该（但没有）。",
    points: [
      { h: "should / ought to", p: "Giving advice or saying what is right.", ex: ["You should see a doctor.", "We ought to leave soon."] },
      { h: "had better", p: "Stronger, for a specific situation; there could be a problem if you don't. Negative: had better not.", ex: ["You'd better hurry or you'll miss the bus.", "We'd better not be late."] },
      { h: "should have done", p: "Criticism or regret about the past.", ex: ["I should have listened to you."] }
    ],
    ex: [
      { t: "mc", q: "You look exhausted. You ___ go to bed earlier.", o: ["should", "had", "must to"], a: 0, e: "Advice → should + base verb." },
      { t: "mc", q: "It's late. We'd better ___ a taxi.", o: ["to take", "take", "taking"], a: 1, e: "had better + base verb (no 'to')." },
      { t: "fill", q: "I failed the test. I ___ (should) studied harder.", a: ["should have"], e: "Regret about the past → should have + past participle." },
      { t: "error", parts: ["You", "had better", "not to", "forget your passport."], a: 2, fix: "not", e: "had better not + base verb." }
    ]
  },
  {
    id: "conditionals-1-2",
    cat: "conditionals",
    title: "First and second conditional",
    hint: "if I do … / if I did …",
    zh: "第一条件句（真实可能）：If + 一般现在时, will + 动词原形。第二条件句（与现在事实相反或不太可能）：If + 一般过去时, would + 动词原形。if I were 常用于给建议。",
    points: [
      { h: "First conditional: real possibility", p: "if + present simple, will + verb.", ex: ["If it rains, we'll stay at home.", "If you don't hurry, you'll be late."] },
      { h: "Second conditional: imaginary or unlikely", p: "if + past simple, would + verb. The past form does not mean past time.", ex: ["If I had more money, I'd buy a house.", "What would you do if you lost your job?"] },
      { h: "if I were", p: "'were' is common for all persons, especially 'If I were you' for advice.", ex: ["If I were you, I'd apologise."] },
      { h: "unless", p: "unless = if … not.", ex: ["You won't pass unless you study."] }
    ],
    ex: [
      { t: "mc", q: "If you heat ice, it ___.", o: ["melts", "would melt", "melted"], a: 0, e: "Always true → zero conditional: if + present, present." },
      { t: "mc", q: "If I ___ the answer, I'd tell you. But I don't.", o: ["know", "knew", "will know"], a: 1, e: "Unreal present → second conditional." },
      { t: "fill", q: "If she ___ (miss) the bus, she'll take a taxi.", a: ["misses"], e: "First conditional: if + present simple." },
      { t: "mc", q: "If I ___ you, I'd take the job.", o: ["am", "were", "would be"], a: 1, e: "Advice: If I were you…" },
      { t: "error", parts: ["If I", "will see", "him,", "I'll give him your message."], a: 1, fix: "see", e: "No 'will' in the if-clause." },
      { t: "order", words: "what would you do if you won the lottery", e: "Second conditional question." }
    ]
  },
  {
    id: "conditionals-3-wish",
    cat: "conditionals",
    title: "Third conditional and wish",
    hint: "if I had known … / I wish …",
    zh: "第三条件句（与过去事实相反）：If + had + 过去分词, would have + 过去分词。wish + 过去式：希望现在不同；wish + had done：后悔过去；wish + would：希望别人改变行为。",
    points: [
      { h: "Third conditional", p: "if + had done, would have done — an imaginary past.", ex: ["If I had known, I would have helped.", "If we'd left earlier, we wouldn't have missed the train."] },
      { h: "wish + past", p: "Wanting the present to be different.", ex: ["I wish I lived near the sea.", "I wish I could drive."] },
      { h: "wish + past perfect", p: "Regret about the past.", ex: ["I wish I hadn't said that."] },
      { h: "wish + would", p: "Complaining about someone's behaviour.", ex: ["I wish you would stop interrupting."] }
    ],
    ex: [
      { t: "mc", q: "If you had told me, I ___ you at the airport.", o: ["would meet", "would have met", "had met"], a: 1, e: "Third conditional: would have + past participle." },
      { t: "fill", q: "If she ___ (study) harder, she would have passed.", a: ["had studied", "'d studied"], e: "if + past perfect." },
      { t: "mc", q: "I wish I ___ taller.", o: ["am", "were", "will be"], a: 1, e: "wish + past for the present." },
      { t: "mc", q: "I wish I ___ so much last night. I feel terrible.", o: ["didn't eat", "hadn't eaten", "wouldn't eat"], a: 1, e: "Regret about the past → wish + past perfect." },
      { t: "error", parts: ["If it", "didn't rain", "yesterday, we", "would have gone out."], a: 1, fix: "hadn't rained", e: "Past situation → if + past perfect." }
    ]
  }
];
