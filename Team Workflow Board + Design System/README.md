# Team Workflow Board & Custom Design System

A React + TypeScript application for managing team task flows, featuring a custom, accessible design system component library. The app supports bidirectionally bound URL query parameters for filtering/sorting, drag-and-drop column updates, and automated local storage schema migrations.

---

## 🚀 How to Run the Project

Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 1. Install Dependencies
Navigate to the project folder and run:
```bash
npm install
```

### 2. Start Development Server
Launch the Vite development server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Run Automated Test Suite
To run the Vitest test suites (covering task creation, board displays, filtering, search, and database migrations):
```bash
npm run test
```

### 4. Build for Production
To bundle the static client-side single page app:
```bash
npm run build
```

---

## 🎨 Component Library & Features

Located in `src/components/ui/`:
- **Button**: Custom sized (`sm`, `md`, `lg`) and themed (`primary`, `secondary`, `destructive`) controls.
- **TextInput & TextArea**: Validation-styled textboxes with screen-reader descriptions and label linking.
- **Select**: Dropdowns supporting status and sorting actions.
- **Tag**: Badges indicating priority levels and status categories.
- **Card**: Compound styling (`Card.Header`, `Card.Body`, `Card.Footer`) representing structured data.
- **Modal**: Accessible modal dialog featuring dynamic focus-trapping (keeps tabbed selections inside) and Escape key bindings.
- **Toast**: An interactive toast engine (triggered globally via `useToast`) showing status summaries.

---

## ⚡ Technical Highlights

- **Data Schema Migration**: The app simulates local database version updates. Click the **Seed V1** button in the header to mock Version 1 legacy data (numeric priorities, flat comma-string tags). The app will write this to storage, reload, detect the V1 data structure, migrate it to Version 2 array properties, and trigger an info Toast notifying you of the upgrade.
- **URL Synchronization**: Shareable search and filter settings. Modifying search queries, priority tags, status columns, or sorting dropdowns updates the address bar immediately. Sharing or refreshing the URL will restore the dashboard's view state exactly.
- **HTML5 Drag-and-Drop**: Lightweight, native column sorting that works alongside accessible modal select inputs.
- **Dark Mode**: Supports theme toggling using custom CSS color properties (variables).

---

## ⚙️ Project Architecture & Decisions

Refer to the detailed [ARCHITECTURE.md](file:///d:/Backend/EveryQuint/Team%20Workflow%20Board%20+%20Design%20System/ARCHITECTURE.md) for diagrams, folder layouts, and key design decisions.

### Known Trade-offs & Limitations
1. **Drag-and-Drop on Mobile**: Native HTML5 Drag and Drop has limited pointer-input support on older mobile webviews. To address this, editing a task card allows changing its column status via a dropdown, which is 100% responsive and accessible.
2. **Local Storage Limits**: Standard browsers cap localStorage size at ~5MB. For an enterprise board, a migrate to IndexedDB or a remote REST API is ideal, but localStorage serves as a solid persistence model for this SPA demo.

### AI Assistance Documentation
- **AI Tooling Used**: Gemini 3.5 Flash was utilized as a pair programmer to structure the initial folder design, generate standard CSS variable palettes, and review edge cases in the Modal focus trap listeners.
- **Modifications from AI Suggestions**: Refactored the initial drag-and-drop mechanism from an external library dependency (`@hello-pangea/dnd`) to native browser HTML5 draggable events to reduce size, and added the custom "Seed V1" migration button to provide a clear, testable demonstration of the data layer upgrade.
