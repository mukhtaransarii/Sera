<div align="center">

# Sera

**Your personal AI assistant, with a liquid metal interface**

Chat, learn, code and write with the BBS models. Free to try, no account needed.

[![Live Demo](https://img.shields.io/badge/Live-sera--blue.vercel.app-black?style=flat-square)](https://sera-blue.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-mukhtaransarii-333?style=flat-square&logo=github)](https://github.com/mukhtaransarii/Sera)
![Next.js](https://img.shields.io/badge/Next.js_16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-blue?style=flat-square&logo=typescript&logoColor=white)

</div>

---

## What makes Sera different

| | Feature | Why it is special |
|---|---|---|
| 1 | **The terminal becomes the chat** | The first page is a terminal made of liquid metal. Press Enter: it shrinks into a small drop, slides across the screen, draws the input box, and becomes the send button |
| 2 | **Real-time liquid metal** | A WebGL shader written for this project, with no extra library. It works like a normal `div`, so it fits any size and shape |
| 3 | **A button that thinks** | While Sera writes, the send button turns into fast moving metal, then calms down when the answer is ready |
| 4 | **Bookmark any part of an answer** | Save one paragraph, list item or code block, and jump back to it later. Not only the whole chat |
| 5 | **Search inside every message** | Finds words in titles, your messages and the answers, then opens the chat at that exact message |
| 6 | **Chats in folders** | Color tags work like folders in a code editor: open, close, and move many chats at once |
| 7 | **Smooth streaming** | The page glides with the answer. It stops when you scroll up, and follows again when you come back down |

---

## All features

**Chat**
- Live streaming answers, with a stop button
- Try again for a new answer. If it fails, the old answer comes back
- Choose between BBS models, and set a default model for new chats
- Automatic chat titles
- Markdown, tables, and code blocks with colors and copy
- New chat screen with a greeting and example questions
- Your own system prompt, with ready-made ideas to start from

**Organize**
- Pin, rename and delete chats
- Tags with colors, shown as folders
- Hold a chat to select many, then pin, move or delete them together
- Bookmarks inside a chat
- Search in all chats and messages

**Account and data**
- Guest mode: start without an account, chats stay in your browser
- Sign up to save chats in the database and open them on any device
- Export all chats as a JSON file, or delete them all
- Use your own API keys: save many, name them, and switch any time. They are saved only in your browser
- When the free limit is used up, a popup helps you add your own key

**Design**
- Light, dark and system theme
- Glass interface, works on mobile and desktop
- Loading skeletons and soft animations
- Respects the "reduce motion" and "reduce transparency" system settings

---

## Tech Stack

**Frontend:** `Next.js 16` `React 19` `TypeScript` `Tailwind CSS 4` `Zustand` `WebGL`

**Backend:** `Next.js Route Handlers` `MongoDB` `Mongoose` `Zod` `JWT`

---

## Project Structure

```
Sera/
├── app/                         # routes
│   ├── (frontend)/              # browser pages — the name in brackets is not in the URL
│   │   ├── layout.tsx           # metadata + AppShell
│   │   ├── page.tsx             # / — first visit, shows the terminal
│   │   ├── home/                # /home — resets first visit, goes to /
│   │   ├── login/  signup/
│   │   └── chat/                # /chat and /chat/:id — both show ChatScreen from layout.tsx
│   └── api/                     # backend URLs — every route.ts is one API
│       ├── auth/                # signup, login, logout, me
│       ├── chat/                # createNewChat, genAiResponse, [chatId]/messages|save|rename|pin|bookmarks|delete
│       ├── chats/               # fetchAllChats (chats + tags), searchChats, exportChats, moveChats, pinChats, deleteChats, deleteAllChats
│       ├── tag/                 # createTag, [tagId]/update|delete
│       └── validate-key/
│
├── components/
│   ├── ui/                      # LiquidMetal (div with moving metal background), MetalButton
│   ├── home/                    # Terminal (landing page, turns into the chat send button)
│   ├── layout/                  # AppShell (login check + sidebar), SideBar, HoverMenu, ProfileMenu, Logo, ThemeToggle
│   ├── sidebar/                 # ChatList, ChatGroup, ChatRow, SelectBar, SearchResults, SidebarSkeleton, ConfirmButton
│   ├── chat/                    # ChatScreen, InputBox, NewChat (greeting + examples), MessageBubble, ChatTools, BookmarkMenu, UsageBar
│   ├── auth/                    # AuthForm (login + signup), GuestButton, LoginPopup
│   └── dialogs/                 # Dialog, Backdrop, SystemPromptDialog, ApiKeyDialog, SettingsDialog, TagDialog, LimitDialog
│
├── lib/                         # frontend helpers
│   ├── api/                     # API calls — all use request.ts
│   ├── store/                   # zustand stores — useChat, useAuth, useTheme, useModel, useIntro
│   ├── constants/  hooks/  types/
│   ├── storage.ts               # getSettings — model, API key, system prompt from localStorage
│   ├── search.ts                # search in chats
│   ├── scroll.ts                # scroll to a message or bookmark
│   ├── introAnimation.ts        # terminal → send button animation
│   ├── sound.ts                 # terminal sounds, made by the browser
│   ├── seo.ts                   # title, description, link preview tags
│   └── index.css
│
├── server/                      # backend code
│   ├── ai/                      # streamAI
│   ├── config/                  # MongoDB connection
│   ├── middleware/              # authMiddleware, optionalAuth, auth cookie
│   ├── models/                  # mongoose models
│   └── validation/              # zod schemas
│
├── public/                      # fonts, logo, thumbnail
│   └── seo/                     # robots.txt, sitemap.xml, google verification (served at / by next.config.ts)
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js LTS
- MongoDB connection string
- API key for the models → [Get one free](https://console.groq.com/keys)

```bash
npm install
```

Create `.env.local`:

```env
MONGO_URI=your_mongodb_uri
JWT_SECRET=a_long_random_text
GROQ_API_KEY=your_api_key
SYSTEM_PROMPT=your_system_prompt_in_base64
```

```bash
npm run dev
# opens at http://localhost:3000
```

`SYSTEM_PROMPT` tells Sera who it is and how to talk. Write it in a text file and turn it into base64 with `base64 < prompt.txt | tr -d '\n'`.

---

## Deployment

Frontend and backend deploy together as one Next.js app on Vercel. Set the root directory to the repo root and add the env variables above.

---

## License

No license currently assigned. Contact maintainer before reuse.

---

<div align="center">

Designed and built by [Mukhtar Ansari](https://github.com/mukhtaransarii)

</div>
