import { mcq, coding, McqSeed, CodingSeed } from "./types";

const D = "web-development";

export const webDevMcqs: McqSeed[] = [
  mcq("WEB-001", D, "HTML & Semantics", "BEGINNER", "Which HTML5 element is semantically best for the primary navigation links of a site?", ["<div>", "<nav>", "<section>", "<aside>"], 1, "<nav> semantically marks major navigation blocks for browsers and assistive technologies."),
  mcq("WEB-002", D, "HTML & Semantics", "BEGINNER", "What attribute provides alternative text for an <img> when it fails to load or for screen readers?", ["title", "alt", "caption", "label"], 1, "The alt attribute supplies accessible text descriptions for images."),
  mcq("WEB-003", D, "HTML & Semantics", "BEGINNER", "Which HTML element defines the main unique content of a document?", ["<main>", "<header>", "<article>", "<footer>"], 0, "<main> represents the dominant unique content of the <body>."),
  mcq("WEB-004", D, "HTML & Semantics", "INTERMEDIATE", "What is the purpose of the 'defer' attribute on a <script> tag?", ["Blocks HTML parsing immediately", "Downloads in parallel and executes after HTML parsing finishes, in order", "Runs only on user click", "Executes before CSS loads"], 1, "defer downloads scripts without blocking parsing and executes them in document order after parsing completes."),
  mcq("WEB-005", D, "HTML & Semantics", "INTERMEDIATE", "Which input type triggers built-in email format validation in HTML5 forms?", ["text", "mail", "email", "address"], 2, "type='email' provides browser validation and email-friendly mobile keyboards."),
  mcq("WEB-006", D, "HTML & Semantics", "INTERMEDIATE", "What does aria-label do?", ["Changes font styling", "Provides an accessible name for an interactive element without visible text", "Translates text automatically", "Hides elements from everyone"], 1, "aria-label supplies an accessible name read by screen readers, useful for icon-only buttons."),
  mcq("WEB-007", D, "HTML & Semantics", "ADVANCED", "Which attribute prevents a newly opened tab via target='_blank' from accessing window.opener?", ["rel='noopener noreferrer'", "sandbox='strict'", "crossorigin='anonymous'", "referrer='none'"], 0, "rel='noopener' (now defaulted by modern browsers) prevents reverse tabnabbing attacks via window.opener."),
  mcq("WEB-008", D, "CSS & Layout", "BEGINNER", "Which CSS property controls the inner space between content and border?", ["margin", "padding", "gap", "outline"], 1, "padding adds space inside the border; margin adds space outside."),
  mcq("WEB-009", D, "CSS & Layout", "BEGINNER", "What does box-sizing: border-box do?", ["Adds double borders", "Includes padding and border inside the declared width and height", "Disables flex layout", "Makes boxes circular"], 1, "border-box keeps total element dimensions predictable by absorbing padding and borders."),
  mcq("WEB-010", D, "CSS & Layout", "BEGINNER", "Which Flexbox property aligns items along the main axis?", ["align-items", "justify-content", "place-self", "flex-wrap"], 1, "justify-content distributes items along the main axis; align-items aligns along the cross axis."),
  mcq("WEB-011", D, "CSS & Layout", "INTERMEDIATE", "In CSS Grid, what does grid-template-columns: repeat(3, 1fr) create?", ["Three 1px columns", "Three equal-width flexible columns sharing available space", "Three rows", "A masonry grid"], 1, "The fr unit represents a fraction of remaining free space in the grid container."),
  mcq("WEB-012", D, "CSS & Layout", "INTERMEDIATE", "Which CSS selector has the highest specificity?", ["div p", ".card .title", "#header", "button:hover"], 2, "An ID selector (#header) has higher specificity than class selectors, pseudo-classes, and element selectors."),
  mcq("WEB-013", D, "CSS & Layout", "INTERMEDIATE", "What is the behavior of position: sticky?", ["Always fixed to viewport", "Toggles between relative and fixed positioning based on scroll offset", "Removes element from layout permanently", "Aligns only inside tables"], 1, "sticky elements flow normally until scrolling crosses their threshold offset, then stick within their containing block."),
  mcq("WEB-014", D, "CSS & Layout", "ADVANCED", "What creates a new CSS stacking context?", ["Setting display: block", "Setting position: relative with z-index other than auto (or opacity < 1)", "Changing font-weight", "Setting text-align: center"], 1, "Properties like opacity < 1, transform, filter, and positioned elements with non-auto z-index create stacking contexts."),
  mcq("WEB-015", D, "JavaScript & Async", "BEGINNER", "Which keyword declares a block-scoped variable that cannot be reassigned?", ["var", "let", "const", "static"], 2, "const declares a block-scoped binding that cannot be reassigned (though object properties remain mutable)."),
  mcq("WEB-016", D, "JavaScript & Async", "BEGINNER", "What does '===' check in JavaScript?", ["Value equality with type coercion", "Strict equality (value and type without coercion)", "Object deep equality", "Reference cloning"], 1, "'===' compares both type and value with no implicit type conversion."),
  mcq("WEB-017", D, "JavaScript & Async", "INTERMEDIATE", "What is a closure in JavaScript?", ["A syntax error at EOF", "A function bundled together with references to its lexical environment", "A Promise rejection", "A CSS rule"], 1, "Closures allow inner functions to remember and access variables from an outer function even after it returns."),
  mcq("WEB-018", D, "JavaScript & Async", "INTERMEDIATE", "In the JavaScript event loop, which queue has higher priority after the call stack empties?", ["Macrotask queue (setTimeout)", "Microtask queue (Promise.then)", "Render queue", "Idle callback queue"], 1, "Microtasks (like Promise callbacks) always drain completely before the next macrotask runs."),
  mcq("WEB-019", D, "JavaScript & Async", "INTERMEDIATE", "What does Promise.all([p1, p2, p3]) do if p2 rejects?", ["Waits and returns successful ones", "Immediately rejects with p2's rejection reason", "Retries p2 automatically", "Returns null"], 1, "Promise.all fails fast and rejects as soon as any input promise rejects. Use Promise.allSettled for partial results."),
  mcq("WEB-020", D, "JavaScript & Async", "INTERMEDIATE", "What is the value of typeof null in JavaScript?", ["'null'", "'undefined'", "'object'", "'boolean'"], 2, "Due to a historic quirk in JS, typeof null evaluates to 'object'."),
  mcq("WEB-021", D, "JavaScript & Async", "ADVANCED", "What is the Temporal Dead Zone (TDZ)?", ["Server timeout window", "Period between entering scope and declaring let/const where access throws ReferenceError", "Memory leak from timers", "Async/await error boundary"], 1, "let and const are hoisted but uninitialized until their declaration line; accessing them earlier throws ReferenceError."),
  mcq("WEB-022", D, "JavaScript & Async", "INTERMEDIATE", "What does Array.prototype.map() return?", ["A mutated original array", "A new array containing transformed elements of the same length", "A single accumulated value", "undefined"], 1, "map() creates a new array by applying the callback to every element without mutating the source array."),
  mcq("WEB-023", D, "JavaScript & Async", "ADVANCED", "How does event delegation improve web app performance?", ["Duplicates listeners on every child", "Attaches a single listener to a parent relying on event bubbling", "Disables clicks on dynamic items", "Runs handlers in a Web Worker"], 1, "Delegation uses bubbling so one parent listener handles existing and dynamically added children efficiently."),
  mcq("WEB-024", D, "React & State", "BEGINNER", "Why must React list items include a stable 'key' prop?", ["For CSS styling", "So React can accurately reconcile which items changed, added, or removed", "To encrypt props", "To satisfy TypeScript only"], 1, "Keys give elements stable identity across renders, preventing buggy state reuse and unnecessary DOM mutations."),
  mcq("WEB-025", D, "React & State", "BEGINNER", "Which React hook stores local component state?", ["useRef", "useState", "useMemo", "useCallback"], 1, "useState returns the current state value and a setter that triggers a re-render."),
  mcq("WEB-026", D, "React & State", "INTERMEDIATE", "When does useEffect(() => { ... }, []) execute?", ["On every re-render", "Once after the initial mount", "Before HTML parses", "Only on unmount"], 1, "An empty dependency array tells React the effect has no reactive dependencies, so it runs once after mount."),
  mcq("WEB-027", D, "React & State", "INTERMEDIATE", "What happens when you mutate a state array directly via items.push(x) and call setItems(items)?", ["Re-renders immediately", "React may skip re-rendering because the object reference didn't change", "Throws a build error", "Sorts the array"], 1, "React compares state references with Object.is; always return a new array like [...items, x]."),
  mcq("WEB-028", D, "React & State", "INTERMEDIATE", "What is the purpose of returning a cleanup function from useEffect?", ["To trigger an extra render", "To cancel subscriptions, timers, or abort fetches on unmount or re-run", "To clear browser cookies", "To persist state to localStorage"], 1, "Cleanup functions prevent memory leaks and stale async updates when components unmount or dependencies change."),
  mcq("WEB-029", D, "React & State", "INTERMEDIATE", "What is the difference between Server Components and Client Components in Next.js App Router?", ["Server Components run only on the server and send zero component JS to the client", "Client Components cannot render JSX", "Server Components support useState directly", "There is no difference"], 0, "Server Components execute server-side for data fetching and smaller bundles; Client Components ('use client') handle interactivity and hooks."),
  mcq("WEB-030", D, "React & State", "ADVANCED", "What is prop drilling and how is it commonly solved?", ["Passing props deeply through intermediate components; solved via Context, composition, or state stores", "Fetching inside loops", "Calling hooks conditionally", "Using inline styles"], 0, "Composition (children), React Context, or dedicated stores avoid threading props through unrelated layers."),
  mcq("WEB-031", D, "React & State", "ADVANCED", "What does useRef preserve across renders without triggering a re-render when updated?", ["Component props", "A mutable object whose .current property persists for the component's lifetime", "Route params", "CSS classes"], 1, "Updating ref.current does not schedule a re-render, ideal for DOM refs, timer IDs, and mutable caches."),
  mcq("WEB-032", D, "APIs & HTTP", "BEGINNER", "Which HTTP status code indicates a resource was successfully created?", ["200 OK", "201 Created", "204 No Content", "301 Moved"], 1, "201 Created is standard for successful POST requests that create a new resource."),
  mcq("WEB-033", D, "APIs & HTTP", "BEGINNER", "Which HTTP status code indicates the client must authenticate first?", ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"], 1, "401 Unauthorized means missing or invalid authentication credentials; 403 means authenticated but forbidden."),
  mcq("WEB-034", D, "APIs & HTTP", "INTERMEDIATE", "What does idempotency mean for HTTP methods like PUT and DELETE?", ["They are always encrypted", "Repeating the same request produces the same server state as making it once", "They cannot return JSON", "They are cached forever"], 1, "GET, PUT, and DELETE are idempotent; POST is generally non-idempotent."),
  mcq("WEB-035", D, "APIs & HTTP", "INTERMEDIATE", "What is CORS in web browsers?", ["CSS Object Rendering System", "A browser security policy controlling cross-origin HTTP requests via server headers", "A database join type", "A TLS certificate format"], 1, "Cross-Origin Resource Sharing lets servers explicitly declare which external origins may read responses."),
  mcq("WEB-036", D, "APIs & HTTP", "INTERMEDIATE", "Why are HttpOnly cookies safer than localStorage for storing session tokens?", ["They are larger", "JavaScript cannot read HttpOnly cookies, reducing XSS token theft risk", "They ignore HTTPS", "They never expire"], 1, "HttpOnly prevents client-side scripts from accessing the cookie via document.cookie."),
  mcq("WEB-037", D, "APIs & HTTP", "ADVANCED", "What is a preflight request in CORS?", ["An HTTP OPTIONS request sent before certain cross-origin requests to check permissions", "A DNS TXT query", "A WebSocket upgrade", "A TCP FIN packet"], 0, "Browsers send an OPTIONS preflight when a request uses non-simple methods or custom headers."),
  mcq("WEB-038", D, "APIs & HTTP", "INTERMEDIATE", "Which HTTP header specifies the media type of the request body sent to an API?", ["Accept-Language", "Content-Type", "Cache-Control", "Origin"], 1, "Content-Type: application/json tells the server the body is JSON."),
  mcq("WEB-039", D, "APIs & HTTP", "ADVANCED", "What is the main advantage of cursor-based pagination over offset pagination?", ["Works without an index", "Avoids skipped/duplicate rows on concurrent inserts and scales better for deep pages", "Returns fewer fields", "Uses GET instead of POST"], 1, "Cursor pagination uses an indexed marker (e.g., createdAt + id), avoiding slow large OFFSET scans."),
  mcq("WEB-040", D, "Web Performance", "BEGINNER", "What does lazy loading images accomplish?", ["Converts PNG to JPEG", "Defers downloading off-screen images until the user scrolls near them", "Compresses HTML", "Caches CSS permanently"], 1, "loading='lazy' reduces initial payload and speeds up Largest Contentful Paint."),
  mcq("WEB-041", D, "Web Performance", "INTERMEDIATE", "Which Core Web Vital measures visual layout stability?", ["LCP", "INP", "CLS", "TTFB"], 2, "Cumulative Layout Shift (CLS) quantifies unexpected layout shifts during page load."),
  mcq("WEB-042", D, "Web Performance", "INTERMEDIATE", "What is debouncing commonly used for in web UIs?", ["Hashing passwords", "Delaying a function call until a burst of rapid events (like typing) stops for a set time", "Caching images", "Compressing WebSockets"], 1, "Debouncing prevents firing an API request on every single keystroke."),
  mcq("WEB-043", D, "Web Performance", "INTERMEDIATE", "What is tree-shaking during a JavaScript production build?", ["Removing unused exported code from bundles", "Reordering CSS rules", "Converting SQL to JSON", "Splitting routes by country"], 0, "Bundlers analyze ES module imports/exports statically to eliminate dead code."),
  mcq("WEB-044", D, "Web Performance", "ADVANCED", "What does ETag enable in HTTP caching?", ["Client-side encryption", "Conditional requests allowing servers to respond with 304 Not Modified when unchanged", "Automatic retries", "Compression ratios"], 1, "Browsers send If-None-Match with the ETag; if content is unchanged, the server returns 304 with no body."),
  mcq("WEB-045", D, "JavaScript & Async", "INTERMEDIATE", "What does the nullish coalescing operator (??) do in JS?", ["Returns right operand only if left is falsy", "Returns right operand only if left is null or undefined", "Checks strict equality", "Short-circuits bitwise OR"], 1, "Unlike ||, ?? preserves valid falsy values like 0, false, and empty string ''."),
  mcq("WEB-046", D, "React & State", "INTERMEDIATE", "What is hydration in SSR frameworks like Next.js?", ["Fetching database rows", "Attaching React event listeners and state to server-rendered HTML on the client", "Compressing images", "Deleting stale cookies"], 1, "Hydration makes the fast server-rendered HTML interactive on the client."),
  mcq("WEB-047", D, "APIs & HTTP", "BEGINNER", "Which HTTP status code means the user is authenticated but lacks permission?", ["401", "403", "404", "422"], 1, "403 Forbidden indicates valid identity with insufficient authorization."),
  mcq("WEB-048", D, "CSS & Layout", "BEGINNER", "Which unit is relative to the root (<html>) element's font size?", ["em", "rem", "vh", "px"], 1, "rem scales consistently relative to the root html font size."),
  mcq("WEB-049", D, "Web Performance", "INTERMEDIATE", "What is the purpose of a CDN (Content Delivery Network)?", ["Replaces the database", "Caches and serves static assets from edge locations close to users", "Compiles TypeScript", "Manages Git branches"], 1, "CDNs lower latency and offload bandwidth from origin servers."),
  mcq("WEB-050", D, "HTML & Semantics", "INTERMEDIATE", "Why should API errors and secrets never be placed inside NEXT_PUBLIC_* env vars?", ["They slow down builds", "NEXT_PUBLIC_* values are inlined into client JavaScript bundles visible to everyone", "Node cannot read them", "They break CSS"], 1, "Only non-sensitive browser configuration should ever use the NEXT_PUBLIC_ prefix."),
];

export const webDevCodings: CodingSeed[] = [
  coding(
    "WEB-C01", D, "JavaScript & Async", "BEGINNER", "Slugify a Page Title",
    "Convert an article title into a URL-friendly slug: lowercase, trim whitespace, remove non-alphanumeric characters except spaces/hyphens, and replace spaces/repeated hyphens with a single hyphen.",
    "A single line containing the title string.",
    "The generated URL slug.",
    "1 <= length <= 500",
    "Lowercase, strip disallowed punctuation, replace whitespace and multi-hyphens with '-', trim leading/trailing hyphens.",
    [
      { input: "Hello World!", expectedOutput: "hello-world", description: "Basic title with punctuation" },
      { input: "  Next.js 15 & React Guide  ", expectedOutput: "nextjs-15-react-guide", description: "Spaces and symbols" },
      { input: "API---Design  Best Practices", expectedOutput: "api-design-best-practices", isHidden: true, description: "Repeated hyphens" },
    ]
  ),
  coding(
    "WEB-C02", D, "APIs & HTTP", "INTERMEDIATE", "Parse Query String Keys",
    "Given a URL query string like 'page=2&sort=asc&tag=react', print the number of unique keys followed by the sorted keys separated by spaces.",
    "A single line representing a query string (may start with '?').",
    "First line: integer count. Second line: sorted unique keys separated by spaces.",
    "0 <= params <= 100",
    "Strip leading '?', split by '&', extract key before '=', deduplicate with a Set, and sort lexicographically.",
    [
      { input: "?page=2&sort=asc&tag=react", expectedOutput: "3\npage sort tag", description: "Standard query string" },
      { input: "a=1&b=2&a=3", expectedOutput: "2\na b", description: "Duplicate key" },
      { input: "search=skillbridge", expectedOutput: "1\nsearch", isHidden: true, description: "Single param" },
    ]
  ),
  coding(
    "WEB-C03", D, "JavaScript & Async", "INTERMEDIATE", "Validate Balanced HTML-like Tags",
    "Given a space-separated sequence of tokens like '<div> <p> </p> </div>', print VALID if tags open and close in proper LIFO order, otherwise INVALID.",
    "A single line of space-separated tags.",
    "VALID or INVALID.",
    "1 <= tokens <= 1000",
    "Use a stack: push opening tag names, pop and match on closing tags, verify stack is empty at end.",
    [
      { input: "<div> <p> </p> </div>", expectedOutput: "VALID", description: "Properly nested" },
      { input: "<div> <p> </div> </p>", expectedOutput: "INVALID", description: "Misnested tags" },
      { input: "<span>", expectedOutput: "INVALID", isHidden: true, description: "Unclosed tag" },
    ]
  ),
  coding(
    "WEB-C04", D, "APIs & HTTP", "BEGINNER", "Mask Email Address",
    "Given an email address local@domain.com, mask the local part keeping only its first character and replacing remaining characters with '*'. Example: alex@example.com -> a***@example.com.",
    "A single valid email string.",
    "The masked email string.",
    "local part length >= 1",
    "Split on '@', keep local[0] + '*'.repeat(local.length - 1), rejoin with '@' and domain.",
    [
      { input: "alex@example.com", expectedOutput: "a***@example.com", description: "Standard email" },
      { input: "a@domain.org", expectedOutput: "a@domain.org", description: "Single char local part" },
      { input: "student123@skillbridge.io", expectedOutput: "s*********@skillbridge.io", isHidden: true, description: "Long local part" },
    ]
  ),
  coding(
    "WEB-C05", D, "CSS & Layout", "INTERMEDIATE", "Hex Color to RGB",
    "Convert a 6-digit hex color (e.g., #4f46e5) into 'rgb(R, G, B)'.",
    "A single line containing a hex color starting with '#'.",
    "Formatted string rgb(R, G, B).",
    "Valid 6-digit hex string.",
    "Parse substrings [1..3], [3..5], [5..7] as base-16 integers.",
    [
      { input: "#4f46e5", expectedOutput: "rgb(79, 70, 229)", description: "Indigo hex" },
      { input: "#000000", expectedOutput: "rgb(0, 0, 0)", description: "Black" },
      { input: "#FFFFFF", expectedOutput: "rgb(255, 255, 255)", isHidden: true, description: "Uppercase white" },
    ]
  ),
  coding(
    "WEB-C06", D, "JavaScript & Async", "INTERMEDIATE", "Count Rate Limit Hits",
    "Given window size W (in seconds) on line 1, and sorted request timestamps on line 2, find the maximum number of requests arriving inside any inclusive window [t, t + W].",
    "Line 1: integer W. Line 2: space-separated sorted integer timestamps.",
    "A single integer representing max requests in any W-second window.",
    "1 <= W <= 10^4, 1 <= N <= 10^5",
    "Use a two-pointer sliding window advancing left while timestamps[right] - timestamps[left] > W.",
    [
      { input: "5\n1 2 3 10 11 12 13", expectedOutput: "4", description: "Cluster of 4 in [10,15]" },
      { input: "10\n1 20 40", expectedOutput: "1", description: "Sparse requests" },
      { input: "0\n5 5 5 6", expectedOutput: "3", isHidden: true, description: "Same timestamp burst" },
    ]
  ),
  coding(
    "WEB-C07", D, "Web Performance", "BEGINNER", "Calculate Page Load Total",
    "Given response durations in milliseconds separated by spaces, print the total time and rounded integer average separated by a space.",
    "A single line of space-separated positive integers.",
    "total average (average rounded to nearest integer).",
    "1 <= N <= 1000",
    "Sum the values and divide by count, rounding half up (Math.round / standard rounding).",
    [
      { input: "100 200 300", expectedOutput: "600 200", description: "Exact average" },
      { input: "50 150", expectedOutput: "200 100", description: "Two timings" },
      { input: "10 20 40", expectedOutput: "70 23", isHidden: true, description: "Rounded average" },
    ]
  ),
  coding(
    "WEB-C08", D, "React & State", "INTERMEDIATE", "Deep Equal Flat JSON Objects",
    "Given two comma-separated key=value maps on two lines, print EQUAL if they contain the exact same key-value pairs regardless of order, else DIFFERENT.",
    "Line 1: first map (k1=v1,k2=v2). Line 2: second map.",
    "EQUAL or DIFFERENT.",
    "1 <= keys <= 100",
    "Parse both lines into dictionaries and compare key counts and every key's value.",
    [
      { input: "a=1,b=2\nb=2,a=1", expectedOutput: "EQUAL", description: "Reordered keys" },
      { input: "a=1,b=2\na=1,b=3", expectedOutput: "DIFFERENT", description: "Different value" },
      { input: "x=hi,y=ok\nx=hi", expectedOutput: "DIFFERENT", isHidden: true, description: "Different sizes" },
    ]
  ),
  coding(
    "WEB-C09", D, "APIs & HTTP", "ADVANCED", "Group HTTP Status Codes",
    "Given space-separated HTTP status codes, print counts for 2xx, 3xx, 4xx, and 5xx formatted as '2xx:C2 3xx:C3 4xx:C4 5xx:C5'.",
    "A single line of space-separated 3-digit HTTP status codes.",
    "One summary line: 2xx:A 3xx:B 4xx:C 5xx:D",
    "1 <= N <= 10^4",
    "Bucket each status code by Math.floor(code / 100).",
    [
      { input: "200 201 404 500 200", expectedOutput: "2xx:3 3xx:0 4xx:1 5xx:1", description: "Mixed statuses" },
      { input: "301 302 403", expectedOutput: "2xx:0 3xx:2 4xx:1 5xx:0", description: "Redirects and forbidden" },
      { input: "502 503 504", expectedOutput: "2xx:0 3xx:0 4xx:0 5xx:3", isHidden: true, description: "All server errors" },
    ]
  ),
  coding(
    "WEB-C10", D, "HTML & Semantics", "INTERMEDIATE", "Extract Domain from URL",
    "Given a URL (possibly with http:// or https://, www., path, and query), print only the bare domain hostname without 'www.' or path.",
    "A single URL string.",
    "The hostname without protocol, www., port, or path.",
    "Valid URL string.",
    "Strip scheme, split on '/', take host part, strip port ':...' and leading 'www.'.",
    [
      { input: "https://www.skillbridge.io/dashboard?tab=1", expectedOutput: "skillbridge.io", description: "Full HTTPS URL" },
      { input: "http://docs.example.com:8080/api", expectedOutput: "docs.example.com", description: "With port and path" },
      { input: "github.com/user/repo", expectedOutput: "github.com", isHidden: true, description: "Without protocol" },
    ]
  ),
];
