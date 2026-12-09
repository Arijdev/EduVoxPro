export interface DownloadableResource {
  title: string;
  filename: string;
  description: string;
  mimeType: string;
  content: string;
}

export interface CodingExercise {
  title: string;
  instructions: string;
  starterCode: string;
  checklist: string[];
}

export interface ModulePracticeExtras {
  videoUrl?: string;
  videoTitle?: string;
  resources: DownloadableResource[];
  codingExercise: CodingExercise;
  assignmentPrompt?: string;
}

export const FRONTEND_MODULE_EXTRAS: Record<string, ModulePracticeExtras> = {
  "mod-track-complete-frontend-1": {
    videoTitle: "How the Web Works & Browser DevTools Walkthrough",
    resources: [
      {
        title: "Web Request Lifecycle & DevTools Cheat Sheet",
        filename: "module-1-web-devtools-cheatsheet.md",
        description: "Quick reference for DNS, HTTP status codes, DOM/CSSOM, and Chrome DevTools shortcuts.",
        mimeType: "text/markdown",
        content: `# Module 1: Web Architecture & DevTools Cheat Sheet

## HTTP Status Codes
- 200 OK: Request succeeded
- 201 Created: New resource created
- 301/302: Redirect
- 400 Bad Request: Invalid client payload
- 401 Unauthorized: Authentication required
- 403 Forbidden: Authenticated, but lacking permission
- 404 Not Found: Resource does not exist
- 429 Too Many Requests: Rate limit triggered
- 500 Internal Server Error: Server failure

## Essential DevTools Shortcuts
- Open DevTools: F12 or Ctrl+Shift+I (Cmd+Opt+I on Mac)
- Inspect Element: Ctrl+Shift+C
- Toggle Mobile Device Toolbar: Ctrl+Shift+M
`,
      },
    ],
    codingExercise: {
      title: "Exercise 1: Inspect & Debug a Starter HTML Page",
      instructions:
        "Create an index.html file with a <main> landmark, an <h1> heading, and a deferred <script> tag. Open DevTools -> Network tab and verify status 200.",
      starterCode: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>My First Web Lab</title>
</head>
<body>
  <main>
    <h1>Hello Web</h1>
  </main>
</body>
</html>`,
      checklist: [
        "Includes <!DOCTYPE html> and lang='en'",
        "Includes responsive viewport meta tag",
        "Inspectable in DevTools Elements and Network tabs",
      ],
    },
  },
  "mod-track-complete-frontend-2": {
    resources: [
      {
        title: "Accessible HTML5 Form & Landmark Starter",
        filename: "module-2-semantic-form-starter.html",
        description: "Complete accessible HTML5 template with landmarks, labeled form controls, and data table.",
        mimeType: "text/html",
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Accessible Form Starter</title>
</head>
<body>
  <main>
    <h1>Contact Form</h1>
    <form>
      <label for="name">Name</label>
      <input id="name" type="text" required minlength="2" />
      <label for="email">Email</label>
      <input id="email" type="email" required />
      <button type="submit">Send</button>
    </form>
  </main>
</body>
</html>`,
      },
    ],
    codingExercise: {
      title: "Exercise 2: Build an Accessible Multi-Field Registration Form",
      instructions:
        "Build a semantic registration form using <form>, explicit <label for='...'> pairs, required/email validation, and a native <button type='submit'>.",
      starterCode: `<form>
  <label for="fullName">Full Name</label>
  <input id="fullName" name="fullName" type="text" required />
  <button type="submit">Register</button>
</form>`,
      checklist: [
        "Every input has a matching <label for='...'>",
        "Uses native <button type='submit'> instead of clickable <div>",
        "Includes semantic <main> and <h1> landmarks",
      ],
    },
  },
  "mod-track-complete-frontend-3": {
    resources: [
      {
        title: "CSS3 Flexbox & Responsive Grid Starter",
        filename: "module-3-responsive-grid.css",
        description: "Mobile-first CSS starter with border-box reset, custom properties, Flexbox navbar, and CSS Grid.",
        mimeType: "text/css",
        content: `*, *::before, *::after { box-sizing: border-box; }
:root { --accent: #1d4ed8; --border: #e2e8f0; }
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 1.25rem;
}`,
      },
    ],
    codingExercise: {
      title: "Exercise 3: Responsive 3-Column Card Grid",
      instructions:
        "Write CSS using CSS Grid (`repeat(auto-fit, minmax(min(100%, 260px), 1fr))`) so cards stack cleanly on 360px mobile and expand to 3 columns on desktop.",
      starterCode: `.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 1.5rem;
}`,
      checklist: [
        "Global box-sizing: border-box applied",
        "Zero horizontal overflow at 375px viewport width",
        "Smooth GPU-accelerated hover transition using transform",
      ],
    },
  },
  "mod-track-complete-frontend-4": {
    resources: [
      {
        title: "JavaScript ES6+ & Async Fetch Reference",
        filename: "module-4-js-async-cheatsheet.js",
        description: "Production patterns for closures, array methods, event delegation, and fetch error handling.",
        mimeType: "text/javascript",
        content: `export async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}`,
      },
    ],
    codingExercise: {
      title: "Exercise 4: Safe Async Data Loader with Error Handling",
      instructions:
        "Write an async function that fetches JSON data, checks `response.ok`, renders items safely using `textContent`, and catches errors cleanly.",
      starterCode: `async function loadItems(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Request failed");
    const data = await res.json();
    console.log(data);
  } catch (err) {
    console.error(err);
  }
}`,
      checklist: [
        "Checks if (!res.ok) before calling res.json()",
        "Uses textContent instead of innerHTML",
        "Wraps async logic in try/catch",
      ],
    },
  },
  "mod-track-complete-frontend-5": {
    resources: [
      {
        title: "Frontend Performance, SEO & Storage Checklist",
        filename: "module-5-perf-seo-checklist.md",
        description: "Checklist covering Core Web Vitals (LCP, INP, CLS), safe localStorage, and technical SEO.",
        mimeType: "text/markdown",
        content: `# Performance & SEO Checklist
- Set explicit width/height or aspect-ratio on images (CLS)
- Debounce search inputs (INP)
- Preload critical fonts / hero assets (LCP)
- Wrap JSON.parse & localStorage in try/catch
- Include unique title, meta description, canonical URL, and sitemap.xml
`,
      },
    ],
    codingExercise: {
      title: "Exercise 5: Debounced Search & Safe Storage Wrapper",
      instructions:
        "Implement a `debounce(fn, 300)` utility and persist recent search queries safely in `localStorage`.",
      starterCode: `function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}`,
      checklist: [
        "Clears previous timeout on rapid calls",
        "Wraps localStorage + JSON.parse in try/catch",
        "Validates input before triggering API requests",
      ],
    },
  },
  "mod-track-complete-frontend-6": {
    resources: [
      {
        title: "React Hooks & Context Starter Template",
        filename: "module-6-react-context-starter.tsx",
        description: "Typed React Context provider + AbortController fetch hook example.",
        mimeType: "text/plain",
        content: `import React, { useEffect, useState } from "react";

export function useFetchJson<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [url]);
  return { data, loading };
}`,
      },
    ],
    codingExercise: {
      title: "Exercise 6: Build a Filterable React List with AbortController",
      instructions:
        "Create a React component that fetches a list on mount with AbortController cleanup, filters items with `useMemo`, and renders with stable `id` keys.",
      starterCode: `function FilterableList({ items }: { items: { id: string; name: string }[] }) {
  const [q, setQ] = React.useState("");
  const visible = items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." />
      <ul>{visible.map((i) => <li key={i.id}>{i.name}</li>)}</ul>
    </div>
  );
}`,
      checklist: [
        "Uses unique `item.id` as key (not array index)",
        "Cleans up fetch with AbortController",
        "Handles loading, empty, and error states",
      ],
    },
  },
  "mod-track-complete-frontend-7": {
    resources: [
      {
        title: "Production Pre-Deployment Verification Checklist",
        filename: "module-7-deployment-checklist.md",
        description: "Git branching, TypeScript/Lint/Build gates, and Vercel/Netlify environment variable guide.",
        mimeType: "text/markdown",
        content: `# Pre-Deployment Verification Checklist
1. Run \`npx tsc --noEmit\` (0 errors)
2. Run \`npm run lint\` (0 warnings/errors)
3. Run \`npm run build\` (clean production bundle)
4. Verify no private secrets use NEXT_PUBLIC_ or VITE_ prefix
5. Test Preview Deployment URL on mobile (375px) and desktop
`,
      },
    ],
    codingExercise: {
      title: "Exercise 7: Configure Production Build & Git Branch Workflow",
      instructions:
        "Create a feature branch, audit your environment variables for public vs private separation, and verify `tsc --noEmit && npm run build` passes.",
      starterCode: `git checkout -b feat/production-setup
npx tsc --noEmit
npm run build`,
      checklist: [
        "No secrets exposed with NEXT_PUBLIC_ prefix",
        "Clean build with zero TypeScript errors",
        "Deployed preview URL tested before merging to main",
      ],
    },
  },
  "mod-track-complete-frontend-8": {
    resources: [
      {
        title: "6 Real-World Frontend Project Specs",
        filename: "module-8-six-project-specs.md",
        description: "Acceptance criteria for Portfolio, Landing Page, Weather App, Task Manager, E-commerce Frontend, and Complete React App.",
        mimeType: "text/markdown",
        content: `# 6 Real-World Projects Specification
1. Personal Portfolio Website (Semantic HTML + Responsive Grid + Contact Form)
2. Responsive Landing Page (Mobile-first + Custom Properties + Lighthouse 95+)
3. Weather Application (Live REST API + Debounced Search + localStorage History)
4. Task Management Application (CRUD + Filters + Persistence)
5. E-commerce Frontend (Product Catalog + Context/Reducer Cart + Checkout Summary)
6. Complete React.js Application (Routing + Auth/Context + Deployed on Vercel/Netlify)
`,
      },
    ],
    codingExercise: {
      title: "Exercise 8: Implement Cart Reducer & Live Weather Fetch",
      instructions:
        "Build at least one stateful real-world project (Task Manager, Weather App, or E-commerce Cart) and submit your GitHub/Live URL below.",
      starterCode: `// Submit your deployed project URL in the Assignment Submission panel below!`,
      checklist: [
        "Responsive layout verified on mobile and desktop",
        "All 4 UI states handled (loading, empty, error, populated)",
        "Deployed live on Vercel or Netlify with GitHub README",
      ],
    },
    assignmentPrompt:
      "Submit the GitHub repository or live Vercel/Netlify URL for one of your Module 8 Real-World Projects (Portfolio, Weather App, Task Manager, or E-commerce Frontend).",
  },
  "mod-track-complete-frontend-9": {
    resources: [
      {
        title: "Frontend Interview Questions & Capstone Rubric",
        filename: "module-9-interview-prep-guide.md",
        description: "Top HTML, CSS, JavaScript, React, Security, and Performance interview questions with model answers.",
        mimeType: "text/markdown",
        content: `# Frontend Developer Interview Preparation Guide
- How the Browser Renders a Page (DOM, CSSOM, Render Tree, Layout, Paint)
- CSS Box Model, Specificity, Flexbox vs Grid, CLS optimization
- JS Closures, Event Loop (Microtasks vs Macrotasks), Fetch error handling
- React Keys, useEffect Cleanup, Context API, Controlled vs Uncontrolled Inputs
- Security: XSS prevention, server-side validation, rate limiting
`,
      },
    ],
    codingExercise: {
      title: "Capstone Challenge: Complete Production React Application",
      instructions:
        "Submit your Final Capstone Project URL and pass the Module 9 Final Assessment (≥80%) to unlock your verifiable EduVoxPro certificate.",
      starterCode: `// Implement myDebounce + Promise.allSettled dashboard loader, then submit your Capstone URL!`,
      checklist: [
        "Semantic HTML5 & WCAG AA accessibility",
        "Responsive mobile-first CSS3 with zero overflow",
        "Clean React architecture + live deployed URL",
      ],
    },
    assignmentPrompt:
      "Submit your Final Capstone Project URL (GitHub + live Vercel/Netlify link) along with a brief summary of your architecture.",
  },
};
