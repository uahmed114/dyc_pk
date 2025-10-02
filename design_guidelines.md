# Design Guidelines: Legal Services Marketplace Platform

## Design Approach

**Selected Approach:** Professional Legal Services Design System with Material Design influences

**Justification:** This is a utility-focused legal services platform requiring trust, professionalism, and efficient information management. The design should prioritize clarity, security perception, and streamlined workflows for both clients and lawyers managing sensitive legal matters.

**Key Design Principles:**
- Professional credibility through clean, structured layouts
- Trust-building through consistent, predictable patterns
- Information hierarchy emphasizing critical legal details
- Efficient task completion for both user roles

---

## Core Design Elements

### A. Color Palette

**Primary Colors:**
- **Primary Green:** 142 100% 20% (existing #006600) - professional, trustworthy
- **Primary Hover:** 142 100% 16%
- **Primary Muted:** 142 50% 85%

**Dark Mode:**
- **Background:** 0 0% 7%
- **Card/Surface:** 0 0% 12%
- **Border:** 0 0% 20%
- **Text Primary:** 0 0% 95%
- **Text Secondary:** 0 0% 70%

**Light Mode:**
- **Background:** 0 0% 98%
- **Card/Surface:** 0 0% 100%
- **Border:** 0 0% 90%
- **Text Primary:** 0 0% 10%
- **Text Secondary:** 0 0% 40%

**Semantic Colors:**
- **Success:** 142 70% 40% (case approved/paid)
- **Warning:** 38 90% 50% (pending actions)
- **Destructive:** 0 70% 50% (urgent/cancelled)
- **Info:** 210 80% 50% (new messages/notifications)

**Accent:** Minimal use - reserve for critical CTAs only in payment flows

### B. Typography

**Font Families:**
- **Primary:** Inter (Google Fonts) - clean, professional, excellent readability
- **Headings:** Inter Semibold/Bold
- **Monospace:** JetBrains Mono (for case IDs, reference numbers)

**Type Scale:**
- **H1:** text-4xl font-bold (Dashboard titles)
- **H2:** text-3xl font-semibold (Section headers)
- **H3:** text-2xl font-semibold (Card titles, Case names)
- **H4:** text-xl font-medium (Subsections)
- **Body Large:** text-base (Main content)
- **Body:** text-sm (Secondary content, descriptions)
- **Caption:** text-xs (Metadata, timestamps)

### C. Layout System

**Spacing Primitives:** Use Tailwind units 2, 4, 6, 8, 12, 16
- Component padding: p-4 to p-6
- Section spacing: space-y-6 to space-y-8
- Card gaps: gap-4
- Dashboard margins: m-6 to m-8

**Grid Systems:**
- **Lawyer Directory:** grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- **Dashboard Layout:** Two-column sidebar (240px) + main content
- **Case Details:** Single column max-w-4xl for readability
- **Message Interface:** Split view (conversation list + chat panel)

**Container Widths:**
- **Full-width sections:** w-full with inner max-w-7xl
- **Content areas:** max-w-4xl for forms and reading
- **Cards:** Full width within grid constraints

### D. Component Library

**Navigation:**
- **Header:** Fixed top navigation with logo, search bar, user menu
- **Sidebar:** Persistent side navigation for dashboard (dark surface, 240px width)
- **Tabs:** Shadcn Tabs for lawyer/client role switching, case status filters
- **Breadcrumbs:** Show hierarchical position in case management

**Cards & Containers:**
- **Lawyer Profile Cards:** Image, name, specialization, rating (stars), price, location with shadow-sm border rounded-lg
- **Case Cards:** Case title, status badge, client/lawyer info, deadline, action buttons
- **Dashboard Stats Cards:** Metric + value + trend indicator
- **Message Bubbles:** Differentiate sent/received with bg-primary vs bg-muted

**Forms & Inputs:**
- **Search Bar:** Prominent location-based search with filters dropdown
- **Input Fields:** Shadcn Input with clear labels, helper text, validation states
- **Select Menus:** Practice area, location, price range filters
- **Textareas:** Message composition, case notes (auto-expanding)
- **File Upload:** Drag-and-drop area for legal document uploads

**Data Display:**
- **Tables:** Shadcn Table for case lists, payment history (sticky headers)
- **Status Badges:** Pill-shaped badges with semantic colors (Active, Pending, Closed)
- **Ratings:** Star rating system for lawyer reviews
- **Timeline:** Vertical timeline for case progress tracking
- **Avatars:** Circular lawyer/client profile images with fallback initials

**Actions & Feedback:**
- **Primary Buttons:** bg-primary text-white for main actions (Hire Lawyer, Send Message, Create Case)
- **Secondary Buttons:** variant="outline" for cancel/dismiss actions
- **Icon Buttons:** Ghost variant for quick actions (edit, delete, share)
- **Toast Notifications:** Bottom-right position for success/error feedback
- **Loading States:** Shadcn Skeleton for data fetching, Spinner for actions

**Overlays:**
- **Modals:** Payment confirmation, case creation form, lawyer profile details
- **Dialogs:** Delete confirmations, session timeout warnings
- **Popovers:** Filter options, notification previews
- **Tooltips:** Icon explanations, truncated text expansion

### E. Animations

**Use Sparingly:** Legal context requires stability over flair
- **Allowed:** Subtle hover states (opacity 0.8), smooth transitions (200ms)
- **Page Transitions:** Simple fade-in for route changes
- **Avoid:** Flashy effects, bouncing, complex keyframe animations

---

## Images

**Hero Section (Client Landing):**
- Large hero image (60vh) showing professional lawyer-client consultation scene
- Overlay: Semi-transparent dark gradient (bottom to top) for text readability
- Content: Search bar + headline "Find Your Legal Expert" centered over image
- Image style: Professional photography, warm tones, confident but approachable

**Lawyer Profile Images:**
- Professional headshots (square aspect ratio, 200px × 200px on profile page)
- Placeholder: Initials on colored background if no image
- Grid thumbnails: 120px × 120px circular cropped

**Dashboard Placeholders:**
- Empty states: Use simple illustrations (not photos) for "No cases yet" states
- Icons: Heroicons or Lucide React throughout for consistency

**Document Thumbnails:**
- PDF/DOC icons for uploaded legal documents
- Preview generation not required

---

## Portal-Specific Design

**Client Portal:**
- Brighter, more welcoming color temperatures
- Larger imagery, more white space
- Simplified navigation (Search, My Cases, Messages, Payments)
- Focus on trust-building elements (lawyer ratings, verified badges)

**Lawyer Portal:**
- Denser information layout for efficiency
- More data tables and lists
- Advanced filtering and sorting controls
- Quick action buttons for common tasks (Accept Case, Schedule Call)
- Calendar integration for appointments

**Shared Messaging Interface:**
- WhatsApp-inspired chat layout (proven pattern)
- Real-time message indicators (delivered, read receipts)
- File attachment support with preview
- Typing indicators for active conversations

---

## Accessibility & Best Practices

- Maintain WCAG AA contrast ratios (4.5:1 for text)
- Dark mode toggle in user settings (persist preference)
- Keyboard navigation support for all interactive elements
- Focus visible states on all focusable elements
- Screen reader friendly labels for icons and actions
- Form validation with clear error messages