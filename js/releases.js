// Release notes, newest first. Every release that ships adds an entry at the top
// and sets VERSION in sw.js to "v" + the version. Fixes bump the last digit,
// new features the middle one.
//   date: the release day in Malaysia (UTC+8); at: the moment it went live, in UTC.
export const RELEASES = [
  { v: "1.4.1", date: "2026-12-11", notes: {
    zh: ["修正：在 iPhone 上选了 PDF 之后，书有时没有加进书库。现在如果导入失败，也会告诉你原因。"],
    en: ["Fix: on iPhone, a PDF you picked sometimes didn't show up in your library. If an import fails, the app now tells you why."]
  } },
  { v: "1.4.0", date: "2026-12-11", notes: {
    zh: ["新增「我的生词本」：在书库打开 PDF，点一下不懂的单词，就能连同例句一起加入生词本，并自动进入复习计划。也可以在「单词」页自己输入单词。登录后生词本会跟着进度一起同步。"],
    en: ["New: My words. In a PDF from your library, tap a word you don't know to save it with its sentence; it goes straight into your review plan. You can also type words in on the Vocabulary page. When you're signed in, My words syncs with your progress."]
  } },
  { v: "1.3.2", date: "2026-12-11", notes: {
    zh: ["修正：更新时总是下载最新的文件。之前如果两次更新隔得太近，有时会装到旧文件，例如「设定」按钮没有换成你的头像。"],
    en: ["Fix: updates now always download the newest files. Before, two updates close together could install old copies, so the Settings button might not show your picture."]
  } },
  { v: "1.3.1", date: "2026-12-11", notes: {
    zh: ["登录后，底部的「设定」按钮会显示你的 Google 头像。"],
    en: ["When you're signed in, the Settings button at the bottom shows your Google picture."]
  } },
  { v: "1.3.0", date: "2026-12-11", notes: {
    zh: ["新增 Google 登录：在设定里用 Google 账户登录后，学习进度会自动同步，换手机或在电脑上也能接着学。不登录也能照常使用。"],
    en: ["Sign in with Google: sign in from Settings and your progress syncs, so you can carry on from another phone or a computer. Signing in is optional."]
  } },
  { v: "1.2.5", date: "2026-12-09", at: "2026-12-09T15:44:00Z", notes: {
    zh: ["整个应用的默认颜色改成蓝色，和图标一致（「经典」「午夜」「纯黑 OLED」主题）。喜欢暖色的话，可以在设定里选「纸张」。"],
    en: ["The default colour is now blue across the app, to match the icon (Classic, Midnight and OLED Black). For warm colours, pick Paper in Settings."]
  } },
  { v: "1.2.4", date: "2026-12-09", at: "2026-12-09T13:27:00Z", notes: {
    zh: ["欢迎页换成深蓝色配黄色按钮，和新图标搭配。"],
    en: ["The welcome screen is now deep blue with a yellow button, to match the new icon."]
  } },
  { v: "1.2.3", date: "2026-12-09", at: "2026-12-09T13:10:00Z", notes: {
    zh: ["应用图标改为蓝色。"],
    en: ["The app icon is now blue."]
  } },
  { v: "1.2.2", date: "2026-12-09", at: "2026-12-09T13:09:00Z", notes: {
    zh: ["图标换成更活泼的青绿色，在主屏幕上也放大到和「圣经」App 一样大。"],
    en: ["Brighter teal app icon, now the same size as the Bible app's on the home screen."]
  } },
  { v: "1.2.1", date: "2026-12-09", at: "2026-12-09T02:51:00Z", notes: {
    zh: ["新的应用图标：和「圣经」App 同一风格的书本图标。"],
    en: ["New app icon: a book in the same style as the Bible app."]
  } },
  { v: "1.2.0", date: "2026-12-09", at: "2026-12-09T02:45:00Z", notes: {
    zh: [
      "全新界面：版面、颜色和设定页与「圣经」App 一致。",
      "新增 8 种外观：浅色（经典、纸张、薄荷、薰衣草）和深色（午夜、纯黑 OLED、石板、葡萄），可跟随手机自动切换。",
      "新增字体大小调整，带预览。",
      "语法和词汇页面加入搜索栏和分类筛选。",
      "新增「分享此应用」：二维码、WhatsApp 分享和复制链接。",
      "每次更新后会显示「更新了什么」；有新版本时会先询问再更新。"
    ],
    en: [
      "New look: the layout, colours and settings now match the Bible app.",
      "8 appearance themes: light (Classic, Paper, Mint, Lavender) and dark (Midnight, OLED Black, Slate, Grape), with automatic switching that follows your phone.",
      "Text size setting with a live preview.",
      "Search bar and category filter on the Grammar and Vocabulary pages.",
      "Share this app: QR code, WhatsApp and copy link.",
      "After each update the app shows what changed, and asks before installing a new version."
    ]
  } },
  { v: "1.1.0", date: "2026-12-09", notes: {
    zh: ["图标换成统一的线条风格。", "App 图标改为「English」。"],
    en: ["Icons now use one consistent line style.", "The app icon now says “English”."]
  } },
  { v: "1.0.0", date: "2026-12-09", notes: {
    zh: ["第一版：31 个语法单元、19 个词汇主题、闪卡复习、错题本、水平测试、听写和 PDF 书架。"],
    en: ["First release: 31 grammar units, 19 vocabulary topics, flashcard review, mistake log, placement test, dictation and a PDF library."]
  } }
];
export const APP_VERSION = RELEASES[0].v;
