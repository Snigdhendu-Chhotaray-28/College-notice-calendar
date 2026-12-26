# CampusSync — Smart College Notice & Task Calendar

A responsive React (Vite + TypeScript + Tailwind CSS) application that converts unstructured college notices and WhatsApp circulars into a personalized, roll-number-filtered interactive task calendar.

## Features

- **Personalized Roll Number Filtering**
  - Enter any student roll number in the top navigation bar (persisted in `localStorage` under `campussync_roll_number`).
  - Quick test presets (`#17` and `#28`) let you immediately verify audience-range filtering.
  - Shows `ALL` tasks to everyone and `RANGE` tasks only when `rollStart <= rollNumber <= rollEnd`.

- **Quick-Filter Summary Pills**
  - Horizontally scrollable horizon tabs on mobile with hidden scrollbars: **All Upcoming**, **Tomorrow**, **Next 2 Days**, **This Week** (Mon–Sun), and **Next Week** (Mon–Sun).
  - Live count badges update dynamically based on the active roll number and category filter.

- **Inline Quick Add Message to Calendar**
  - Paste or type any notice and click **Auto-Add** (or press `Ctrl+Enter` / `Cmd+Enter`) to parse and schedule it immediately.
  - **Smart date detection:**
    - If a **month is mentioned** (e.g., `15 Jan`, `15th January 2027`, `Feb 10`, or `DD/MM`), the notice is added to that specified month and date.
    - If **no month is mentioned** (e.g., `on 28th`, `on 12`, `due by 30`), the notice is automatically added to the **current month** on that date.
    - Also supports relative keywords: `today`, `tomorrow`, `day after tomorrow`, `next monday`–`sunday`, and `this monday`–`sunday`.
  - Automatically jumps the calendar to the newly added notice's month and date, persists custom tasks in `localStorage` (`campussync_custom_tasks`), and includes an inline **Undo** option.

- **Post Notice Modal (`+ Post Notice`)**
  - Paste raw college circulars, click **Load Demo Scenario** to test quickly, and run **Analyze Notice** to preview and edit extracted tasks (title, category, target date, time, audience type, and roll range) before publishing to the calendar.
  - Splits notices containing both general instructions (e.g., *"All should come to class"*) and roll-range-specific instructions (e.g., *"from roll number 25 - 39"*) into separate `TaskItem` entries.

- **Interactive Monthly Calendar & Task Panel**
  - Responsive split-screen workspace on desktop (`8` cols calendar / `4` cols task panel) and stacked layout on mobile.
  - 7-column (`Mon`–`Sun`) grid with `< Prev`, `Today`, and `Next >` navigation.
  - Highlights `Today`, the selected date, and dates inside the active quick-filter horizon (while dimming dates outside it).
  - Shows task count pills (`2 Tasks`) on desktop and compact numeric badges (`2`) on mobile.
  - Task cards display time, category (`CLASS`, `SUBMISSION`, `EXAM`, `EVENT`), audience tag, title, description, and a collapsible **View Original Notice** section.

- **Category Filtering & Search**
  - Filter tasks by category (`ALL`, `CLASS`, `SUBMISSION`, `EXAM`, `EVENT`) or search across titles, descriptions, and raw notice text.

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** `lucide-react`
- **Date Utilities:** `date-fns`
- **Linting:** `oxlint`

## Project Structure

```text
src/
├── components/
│   ├── FilterPills.tsx        # Quick-filter horizon tabs with live counts
│   ├── Navbar.tsx             # Responsive header, roll number input, + Post Notice trigger
│   ├── NoticeCalendar.tsx     # 7-column interactive monthly calendar
│   ├── PostNoticeModal.tsx    # Modal for analyzing, editing, and publishing notices
│   ├── QuickMessageInput.tsx  # Inline message input for instant auto-add to calendar
│   └── TaskPanel.tsx          # Task cards panel with collapsible raw notice view
├── data/
│   └── mockTasks.ts           # Dynamic mock dataset including mandatory demo scenario
├── services/
│   └── noticeParser.ts        # Client-side notice parser (swappable for backend LLM API)
├── types/
│   └── task.ts                # TaskItem, TaskCategory, TimeRangeFilter interfaces
├── utils/
│   └── taskFilters.ts         # Roll number, time range, category, and search filters
├── App.tsx                    # Main state, localStorage persistence, and layout
├── index.css                  # Tailwind import and utility classes
└── main.tsx                   # App entry point
```

## Getting Started

### Prerequisites

- Node.js (v20+ recommended; Node 22.6+/24+ supports running TypeScript files directly with `--experimental-strip-types`)
- npm

### Installation & Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## Mandatory Test Scenario

The dataset includes two tasks generated from the same raw notice scheduled for **Tomorrow at 09:30 AM**:

> *"Tomorrow 9.30 am. All should come to class. Group 5 and 4 come prepared with soft copy of report and ppt. Also I will check program folder. (from roll number 25 - 39)"*

- **Task A — Regular Class Attendance** (`audienceType: 'ALL'`)
- **Task B — Report, PPT & Program Folder Check** (`audienceType: 'RANGE'`, `rollStart: 25`, `rollEnd: 39`, `groups: [4, 5]`)

| Active Roll | Tomorrow Badge | Visible Tasks |
| :--- | :--- | :--- |
| **Roll #17** | `1 Task` | Task A only (Task B is hidden) |
| **Roll #28** | `2 Tasks` | Task A and Task B |
