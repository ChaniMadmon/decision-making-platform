# Decisio

A collaborative decision-making platform that helps teams and groups make better decisions together through structured options, pros/cons analysis, weighted voting, and clear outcome summaries.

## Features

- **Decision Creation** - Create decisions with titles and descriptions, manage open/closed status
- **Options Management** - Add multiple options to each decision with descriptions
- **Pros & Cons Analysis** - Team members can add considerations (pros/cons) to any option
- **Weighted Voting** - Cast votes from 1-5 on options, with duplicate vote prevention
- **Automatic Summary** - View leading option, total votes, weighted scores, and key considerations
- **Dashboard** - Overview of all decisions with status indicators and quick stats
- **Authentication** - Secure email/password authentication with Supabase Auth

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: PostgreSQL via Supabase
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project

### Environment Variables

Create a `.env.local` file with the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Database Setup

Run the migration script in your Supabase SQL editor to create the required tables:

- `profiles` - User profiles linked to auth.users
- `decisions` - Decision records with title, description, status
- `options` - Options for each decision
- `considerations` - Pros and cons for each option
- `votes` - Weighted votes (1-5) per user per option

All tables have Row Level Security (RLS) policies enabled.

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

```
app/
├── page.tsx                          # Landing page
├── auth/
│   ├── login/page.tsx               # Login page
│   ├── sign-up/page.tsx             # Sign up page
│   ├── sign-up-success/page.tsx     # Sign up confirmation
│   └── error/page.tsx               # Auth error page
├── (dashboard)/
│   ├── layout.tsx                   # Dashboard layout with nav
│   ├── dashboard/page.tsx           # Main dashboard
│   ├── decisions/
│   │   ├── new/page.tsx             # Create new decision
│   │   └── [id]/page.tsx            # Decision detail with tabs
│   └── profile/page.tsx             # User profile
components/
├── dashboard-nav.tsx                # Navigation component
├── decision/
│   ├── decision-header.tsx          # Decision title and actions
│   ├── options-tab.tsx              # Options management
│   ├── considerations-tab.tsx       # Pros/cons management
│   ├── voting-tab.tsx               # Voting interface
│   └── summary-tab.tsx              # Results summary
lib/
├── supabase/
│   ├── client.ts                    # Browser Supabase client
│   ├── server.ts                    # Server Supabase client
│   └── proxy.ts                     # Middleware helper
├── actions.ts                       # Server Actions
├── types.ts                         # TypeScript types
└── utils.ts                         # Utility functions
```

## Key Features Explained

### Server Actions

All mutations are handled through Server Actions in `lib/actions.ts`:

- `createDecision` - Create a new decision
- `updateDecisionStatus` - Toggle open/closed status
- `deleteDecision` - Remove a decision
- `createOption` / `deleteOption` - Manage options
- `createConsideration` / `deleteConsideration` - Manage pros/cons
- `castVote` / `removeVote` - Handle voting

### Row Level Security

All tables have RLS policies ensuring:

- Users can only modify their own data
- Decisions, options, and considerations are readable by all authenticated users
- Votes are unique per user per option

## Deployment

Deploy to Vercel:

1. Push your code to GitHub
2. Import the repository in Vercel
3. Add your Supabase environment variables
4. Deploy

## License

MIT
