# EduPath Finder

## AI school guide

The `/assistant` page calls the same-origin `/api/ai` route. Vite proxies it to the local agent at `http://127.0.0.1:8001` during development; the production TanStack Start server proxies it to the server-only `AI_AGENT_BASE_URL`. The browser keeps each session token in memory and sends it with follow-up messages. Start the agent separately using the instructions in [`../ai-agent/README.md`](../ai-agent/README.md).

Build a modern, polished web application called "Kenya School Finder".

The goal is to help Kenyan students and parents find secondary schools based on the new senior-school pathway system.

IMPORTANT:

Do not make this look like a generic school directory. The application should feel like a modern education platform, with a clean, professional, slightly futuristic UI while still being appropriate for Kenyan schools.

TECH STACK:

- React

- Modern responsive CSS

- Component-based architecture

- Use reusable components

- Keep styling modular and organized

- Do not put all CSS into one huge file

- Use separate styles for major components/pages

- Make the application responsive for desktop, tablet and mobile

MAIN USER FLOW:

Pathway → Track → Subject Combination → School Results

The user should NOT manually select individual subjects.

1. PATHWAY SELECTION

Display the available pathways as attractive cards:

- STEM

- Social Sciences

- Arts & Sports Science

Each pathway should have:

- Icon

- Short description

- Number of available tracks

- Hover animation

- Selected state

2. TRACK SELECTION

After selecting a pathway, display the tracks belonging to that pathway.

Make the transition between pathway and track feel smooth.

Each track should be presented as a card with:

- Track name

- Description

- Icon

- Number of combinations

3. SUBJECT COMBINATION

After selecting a track, display the available subject combinations.

Each combination should have:

- Combination name/code

- Subjects

- Pathway

- Track

- Clear "Select" button

The selected combination should be visually highlighted.

4. SCHOOL SEARCH / FILTERS

After selecting a combination, allow the user to find schools offering it.

Provide filters for:

- County

- Sub-county

- Gender

- Accommodation

- Cluster

- Institution type

Filters should be easy to use and should not overwhelm the page.

5. SCHOOL RESULTS

Display schools in a responsive card grid.

Each school card should show:

- School name

- County

- Sub-county

- Cluster

- Gender

- Accommodation

- Institution type

- Recommendation score

- Number of matching combinations

- Selected subject combination if applicable

Each card should have:

- View School button

- Compare button

- Favorite button

Make the cards visually attractive and consistent in height.

6. SCHOOL DETAILS PAGE

When the user clicks "View School", show a detailed school page.

Include:

- School name

- Location

- County

- Sub-county

- Cluster

- Gender

- Accommodation

- Institution type

- KNEC code if available

Also show statistics:

- STEM combinations

- Social Sciences combinations

- Arts & Sports combinations

- Total combinations

Then display all available subject combinations.

Include a search box for filtering combinations.

7. FAVORITES

Allow users to favorite schools.

Persist favorites using localStorage.

8. SCHOOL COMPARISON

Allow users to select multiple schools for comparison.

Provide a floating comparison bar when schools are selected.

The comparison page should compare:

- County

- Sub-county

- Cluster

- Gender

- Accommodation

- Institution type

- KNEC code

- Total combinations

- STEM combinations

- Social Sciences combinations

- Arts & Sports combinations

- Recommendation score

Use a clean comparison table.

Highlight the strongest value where appropriate.

Allow users to remove schools from comparison.

9. RECOMMENDATION SYSTEM

Schools returned from search should have a recommendation score.

Make this visually obvious but not overwhelming.

Use:

- Score badges

- Progress indicators

- Clear ranking

The highest-scoring school can optionally be shown as:

"Recommended School"

with a visually distinct recommendation card.

10. ABOUT PAGE

Create an About page explaining:

- What Kenya School Finder does

- Why it exists

- How pathway/track/combination selection works

- How students can use it

11. CONTACT PAGE

Create a simple contact page with a clean form.

12. 404 PAGE

Create a polished 404 page with a button back to the homepage.

DESIGN:

Use a modern education/technology aesthetic.

Primary color:

- Blue

Supporting colors:

- White

- Slate/dark blue

- Light blue backgrounds

- Green for positive/recommendation states

- Orange where appropriate for Arts/Sports

Use:

- Rounded cards

- Soft shadows

- Subtle gradients

- Clean typography

- Good whitespace

- Smooth hover animations

- Subtle page transitions

- Clear visual hierarchy

Avoid:

- Excessive gradients

- Huge amounts of text

- Clutter

- Tiny buttons

- Excessive animations

- Generic bootstrap-looking components

HOMEPAGE:

The homepage should immediately communicate:

"Find the right secondary school in Kenya."

Include a strong hero section with:

Kenya School Finder

"Find schools based on pathways, tracks and subject combinations."

Then guide the user through:

1. Choose a pathway

2. Choose a track

3. Choose a subject combination

4. Find matching schools

Make this feel like a guided process rather than a giant form.

RESPONSIVE DESIGN:

Desktop:

- Spacious layouts

- Multi-column cards

- Large comparison tables

Tablet:

- Adaptive grids

Mobile:

- Single-column cards

- Horizontally scrollable comparison tables

- Large touch-friendly buttons

- Compact navigation

ACCESSIBILITY:

- Proper semantic HTML

- Keyboard navigation

- Visible focus states

- Good color contrast

- Labels for form controls

- Accessible buttons

- Do not rely only on color to communicate state

LOADING STATES:

Use polished skeleton loading cards when school data is loading.

EMPTY STATES:

Create useful empty states for:

- No schools found

- No comparison schools

- No favorites

- No combinations

ERROR STATES:

Show friendly error messages when API requests fail.

DATA/API:

The existing backend is a FastAPI API.

Use Axios for API requests.

The current API base URL is:

https://kenya-school-finder-api1.onrender.com

Create a centralized API service rather than hardcoding requests throughout components.

Expected endpoints include things such as:

/subjects

/counties

/sub-counties

/clusters

/institution-types

/schools

/schools/{school_id}

The backend may contain additional endpoints.

IMPORTANT:

Do not invent fake backend behavior if an endpoint does not exist. Structure the frontend so API endpoints can easily be adjusted.

CODE ORGANIZATION:

Use a clean structure similar to:

src/

├── components/

│   ├── Header/

│   ├── Hero/

│   ├── SearchBar/

│   ├── PathwaySelector/

│   ├── TrackSelector/

│   ├── CombinationSelector/

│   ├── Filters/

│   ├── Results/

│   ├── SchoolCard/

│   ├── SchoolCardSkeleton/

│   └── CompareBar/

│

├── pages/

│   ├── Home/

│   ├── SchoolDetails/

│   ├── Compare/

│   ├── Favorites/

│   ├── About/

│   ├── Contact/

│   └── NotFound/

│

├── context/

│   └── SearchContext

│

├── services/

│   └── api

│

└── styles/

    └── global.css

Keep component-specific styling separate from global styling.

STATE MANAGEMENT:

Use React Context where appropriate for:

- Selected pathway

- Selected track

- Selected combination

- Search filters

- Favorites

- Compare schools

Persist useful user selections/favorites using localStorage.

IMPORTANT UX DETAIL:

The pathway → track → combination flow should feel like a guided wizard.

Show the current step at the top:

STEP 1

Pathway

↓

STEP 2

Track

↓

STEP 3

Subject Combination

↓

STEP 4

Schools

Allow users to go back to previous steps without losing their selections.

FINAL RESULT:

The finished site should feel like a real production-quality Kenyan education platform, not a school project.

Prioritize:

1. Excellent UX

2. Visual polish

3. Clear navigation

4. Mobile responsiveness

5. Clean component architecture

6. Maintainability

7. API integration

8. Accessibility

Do not remove functionality just to simplify the UI.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://eduschool-finder.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e2d70842-1e02-4a5f-b506-6c84f18f66d0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

The current frontend uses Bun and TanStack Start. Configure Supabase and the school-data server proxy in `.env` using `.env.example` as a reference; do not copy over an existing `.env`. The AI development proxy target is set in `vite.config.ts`; production uses the hosting runtime's `AI_AGENT_BASE_URL` setting.

```powershell
bun install --frozen-lockfile
bun run dev -- --host 0.0.0.0 --port 8080
```
