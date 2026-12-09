import a from "./grammar-a.js";
import b from "./grammar-b.js";

export const CATEGORIES = [
  { id: "present-past", en: "Present and past", zh: "现在与过去" },
  { id: "present-perfect", en: "Perfect tenses", zh: "完成时" },
  { id: "future", en: "Future", zh: "将来时" },
  { id: "modals", en: "Modal verbs", zh: "情态动词" },
  { id: "conditionals", en: "Conditionals and wish", zh: "条件句与 wish" },
  { id: "passive", en: "Passive", zh: "被动语态" },
  { id: "reported", en: "Reported speech", zh: "间接引语" },
  { id: "questions", en: "Questions", zh: "疑问句" },
  { id: "ing-to", en: "-ing and to …", zh: "动名词与不定式" },
  { id: "nouns", en: "Nouns and articles", zh: "名词与冠词" },
  { id: "determiners", en: "Determiners", zh: "限定词" },
  { id: "relative", en: "Relative clauses", zh: "定语从句" },
  { id: "adjectives", en: "Adjectives and adverbs", zh: "形容词与副词" },
  { id: "conjunctions", en: "Conjunctions", zh: "连词" },
  { id: "prepositions", en: "Prepositions", zh: "介词" }
];

export const GRAMMAR = [...a, ...b];
