/**
 * Initial demo dataset for SkillSwap.
 * All timestamps are generated relative to `nowMs` so slots span the next 7 days
 * and time-based cancellation/completion scenarios work out of the box.
 */

export const STARTING_CREDITS = 10;

export const SKILL_CATEGORIES = [
  'Web Development',
  'Data & AI',
  'Design & UI',
  'Core CS & DSA',
  'Communication & Career',
  'Video & Media',
];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const MIN_MS = 60 * 1000;
const HOUR_MS = 60 * MIN_MS;
const DAY_MS = 24 * HOUR_MS;

function makeSlot(id, startMs, durationMinutes, isBooked = false, bookingId = null) {
  return {
    id,
    startTime: new Date(startMs).toISOString(),
    endTime: new Date(startMs + durationMinutes * MIN_MS).toISOString(),
    isBooked,
    bookingId,
  };
}

export function createInitialData(nowMs = Date.now()) {
  const members = [
    {
      id: 'aarav',
      name: 'Aarav Sharma',
      department: 'B.Tech CSE • Year 3',
      bio: 'Full-stack builder focused on React, Git workflows, and DSA problem solving.',
      initials: 'AS',
    },
    {
      id: 'priya',
      name: 'Priya Verma',
      department: 'B.Des UI/UX • Year 3',
      bio: 'Design systems enthusiast teaching Figma auto-layout, CSS Grid, and visual storytelling.',
      initials: 'PV',
    },
    {
      id: 'rohan',
      name: 'Rohan Gupta',
      department: 'B.Tech AI & DS • Year 4',
      bio: 'Data science mentor covering Python, SQL optimization, and practical ML evaluation.',
      initials: 'RG',
    },
    {
      id: 'ananya',
      name: 'Ananya Singh',
      department: 'B.Tech IT • Year 2',
      bio: 'Backend and JavaScript learner sharing async patterns and system design fundamentals.',
      initials: 'AS',
    },
    {
      id: 'kabir',
      name: 'Kabir Mehta',
      department: 'BBA Tech & Media • Year 3',
      bio: 'Product communicator helping peers nail hackathon pitches, resumes, and demo reels.',
      initials: 'KM',
    },
  ];

  // Shared anchor timestamps so overlap scenarios and <2h vs >2h refunds are easy to test
  const in70m = nowMs + 70 * MIN_MS;
  const in75m = nowMs + 75 * MIN_MS;
  const in90m = nowMs + 90 * MIN_MS;
  const in4h = nowMs + 4 * HOUR_MS;
  const in5h = nowMs + 5 * HOUR_MS;
  const in6h = nowMs + 6 * HOUR_MS;
  const in8h = nowMs + 8 * HOUR_MS;
  const in10h = nowMs + 10 * HOUR_MS;
  const day1_4h = nowMs + 1 * DAY_MS + 4 * HOUR_MS;
  const ago2h = nowMs - 2 * HOUR_MS;
  const ago2d = nowMs - 2 * DAY_MS;
  const ago3d = nowMs - 3 * DAY_MS;
  const ago4d = nowMs - 4 * DAY_MS;
  const ago5d = nowMs - 5 * DAY_MS;

  const offers = [
    {
      id: 'offer-1',
      title: 'React Hooks & State Architecture',
      mentorId: 'aarav',
      category: 'Web Development',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      description: 'Master useEffect, custom hooks, state lifting, and clean component composition.',
      slots: [
        makeSlot('slot-1-past', ago2h, 60, true, 'SS-1001'),
        makeSlot('slot-1-a', nowMs + 1 * DAY_MS + 2 * HOUR_MS, 60),
        makeSlot('slot-1-b', nowMs + 3 * DAY_MS + 5 * HOUR_MS, 60),
        makeSlot('slot-1-c', nowMs + 5 * DAY_MS + 2 * HOUR_MS, 60),
      ],
    },
    {
      id: 'offer-2',
      title: 'Figma Component Systems & Auto-Layout',
      mentorId: 'priya',
      category: 'Design & UI',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      description: 'Build scalable UI kits, responsive frames, and design tokens in Figma.',
      slots: [
        makeSlot('slot-2-a', in70m, 60),
        makeSlot('slot-2-b', in6h, 60),
        makeSlot('slot-2-c', day1_4h, 60),
        makeSlot('slot-2-d', nowMs + 3 * DAY_MS + 3 * HOUR_MS, 60),
        makeSlot('slot-2-e', nowMs + 5 * DAY_MS + 4 * HOUR_MS, 60),
      ],
    },
    {
      id: 'offer-3',
      title: 'Python & Pandas for Data Cleaning',
      mentorId: 'rohan',
      category: 'Data & AI',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description: 'Handle missing values, merges, and fast feature transformations with Pandas.',
      slots: [
        makeSlot('slot-3-a', in4h, 30),
        makeSlot('slot-3-b', nowMs + 2 * DAY_MS + 1 * HOUR_MS, 30),
        makeSlot('slot-3-c', nowMs + 4 * DAY_MS + 3 * HOUR_MS, 30),
        makeSlot('slot-3-d', nowMs + 6 * DAY_MS + 2 * HOUR_MS, 30),
      ],
    },
    {
      id: 'offer-4',
      title: 'Dynamic Programming & Graph Patterns',
      mentorId: 'aarav',
      category: 'Core CS & DSA',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      description: 'Solve memoization, knapsack, BFS/DFS, and shortest-path interview problems.',
      slots: [
        makeSlot('slot-4-a', nowMs + 1 * DAY_MS + 6 * HOUR_MS, 60),
        makeSlot('slot-4-b', nowMs + 3 * DAY_MS + 2 * HOUR_MS, 60),
        makeSlot('slot-4-c', nowMs + 5 * DAY_MS + 6 * HOUR_MS, 60),
      ],
    },
    {
      id: 'offer-5',
      title: 'SQL Joins, Indexing & Query Tuning',
      mentorId: 'rohan',
      category: 'Data & AI',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      description: 'Write complex window functions and optimize slow queries with execution plans.',
      slots: [
        makeSlot('slot-5-a', in8h, 60),
        makeSlot('slot-5-b', nowMs + 2 * DAY_MS + 5 * HOUR_MS, 60),
        makeSlot('slot-5-c', nowMs + 5 * DAY_MS + 1 * HOUR_MS, 60),
      ],
    },
    {
      id: 'offer-6',
      title: 'Technical Resume & Mock HR Interview',
      mentorId: 'kabir',
      category: 'Communication & Career',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description: 'Sharpen project impact bullets and practice behavioral interview answers.',
      slots: [
        makeSlot('slot-6-a', in5h, 30),
        makeSlot('slot-6-b', nowMs + 1 * DAY_MS + 7 * HOUR_MS, 30),
        makeSlot('slot-6-c', nowMs + 4 * DAY_MS + 2 * HOUR_MS, 30),
      ],
    },
    {
      id: 'offer-7',
      title: 'CSS Grid, Flexbox & Responsive Layouts',
      mentorId: 'priya',
      category: 'Web Development',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      description: 'Craft mobile-first responsive grids without relying on heavy CSS frameworks.',
      slots: [
        makeSlot('slot-7-a', in90m, 30),
        makeSlot('slot-7-b', nowMs + 1 * DAY_MS + 3 * HOUR_MS, 30),
        makeSlot('slot-7-c', nowMs + 3 * DAY_MS + 4 * HOUR_MS, 30),
        makeSlot('slot-7-d', nowMs + 6 * DAY_MS + 1 * HOUR_MS, 30),
      ],
    },
    {
      id: 'offer-8',
      title: 'JavaScript Async, Promises & Fetch APIs',
      mentorId: 'ananya',
      category: 'Web Development',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      description: 'Understand the event loop, async/await error handling, and parallel requests.',
      slots: [
        makeSlot('slot-8-a', in6h, 60),
        makeSlot('slot-8-b', day1_4h, 60),
        makeSlot('slot-8-c', nowMs + 4 * DAY_MS + 5 * HOUR_MS, 60),
      ],
    },
    {
      id: 'offer-9',
      title: 'Git Branching, Rebasing & PR Workflows',
      mentorId: 'aarav',
      category: 'Web Development',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description: 'Collaborate cleanly on team repos, resolve merge conflicts, and write crisp PRs.',
      slots: [
        makeSlot('slot-9-a', in10h, 30),
        makeSlot('slot-9-b', nowMs + 2 * DAY_MS + 3 * HOUR_MS, 30),
        makeSlot('slot-9-c', nowMs + 6 * DAY_MS + 3 * HOUR_MS, 30),
      ],
    },
    {
      id: 'offer-10',
      title: 'Machine Learning Model Evaluation',
      mentorId: 'rohan',
      category: 'Data & AI',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      description: 'Avoid data leakage and evaluate precision-recall, ROC-AUC, and cross-validation.',
      slots: [
        makeSlot('slot-10-a', nowMs + 1 * DAY_MS + 8 * HOUR_MS, 60),
        makeSlot('slot-10-b', nowMs + 3 * DAY_MS + 7 * HOUR_MS, 60),
        makeSlot('slot-10-c', nowMs + 6 * DAY_MS + 4 * HOUR_MS, 60),
      ],
    },
    {
      id: 'offer-11',
      title: 'Public Speaking & Hackathon Pitching',
      mentorId: 'kabir',
      category: 'Communication & Career',
      level: 'Intermediate',
      duration: 30,
      creditCost: 3,
      description: 'Structure a crisp 3-minute product demo pitch with strong storytelling.',
      slots: [
        makeSlot('slot-11-a', in75m, 30),
        makeSlot('slot-11-b', day1_4h, 30),
        makeSlot('slot-11-c', nowMs + 3 * DAY_MS + 1 * HOUR_MS, 30),
        makeSlot('slot-11-d', nowMs + 5 * DAY_MS + 5 * HOUR_MS, 30),
      ],
    },
    {
      id: 'offer-12',
      title: 'Premiere Pro Reels & Technical Demos',
      mentorId: 'kabir',
      category: 'Video & Media',
      level: 'Beginner',
      duration: 60,
      creditCost: 4,
      description: 'Edit high-retention project walkthrough videos with clean pacing and captions.',
      slots: [
        makeSlot('slot-12-a', nowMs + 2 * DAY_MS + 2 * HOUR_MS, 60),
        makeSlot('slot-12-b', nowMs + 4 * DAY_MS + 6 * HOUR_MS, 60),
        makeSlot('slot-12-c', nowMs + 6 * DAY_MS + 5 * HOUR_MS, 60),
      ],
    },
    {
      id: 'offer-13',
      title: 'System Design Basics for Internships',
      mentorId: 'ananya',
      category: 'Core CS & DSA',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      description: 'Learn caching, load balancing, database sharding, and API rate limiting.',
      slots: [
        makeSlot('slot-13-a', nowMs + 2 * DAY_MS + 4 * HOUR_MS, 60),
        makeSlot('slot-13-b', nowMs + 5 * DAY_MS + 3 * HOUR_MS, 60),
      ],
    },
    {
      id: 'offer-14',
      title: 'Color Grading & Motion Typography',
      mentorId: 'priya',
      category: 'Video & Media',
      level: 'Intermediate',
      duration: 30,
      creditCost: 3,
      description: 'Create kinetic title sequences and cohesive LUT palettes for student films.',
      slots: [
        makeSlot('slot-14-a', nowMs + 2 * DAY_MS + 6 * HOUR_MS, 30, true, 'SS-1002'),
        makeSlot('slot-14-b', nowMs + 4 * DAY_MS + 4 * HOUR_MS, 30, true, 'SS-1003'),
      ],
    },
  ];

  const bookings = [
    // Historical completed sessions (with ratings)
    {
      id: 'SS-0991',
      offerId: 'offer-3',
      slotId: 'slot-hist-1',
      skillTitle: 'Python & Pandas for Data Cleaning',
      learnerId: 'priya',
      mentorId: 'rohan',
      startTime: new Date(ago5d).toISOString(),
      endTime: new Date(ago5d + 30 * MIN_MS).toISOString(),
      duration: 30,
      credits: 2,
      status: 'Completed',
      createdAt: new Date(ago5d - DAY_MS).toISOString(),
      completedAt: new Date(ago5d + 40 * MIN_MS).toISOString(),
    },
    {
      id: 'SS-0992',
      offerId: 'offer-2',
      slotId: 'slot-hist-2',
      skillTitle: 'Figma Component Systems & Auto-Layout',
      learnerId: 'rohan',
      mentorId: 'priya',
      startTime: new Date(ago4d).toISOString(),
      endTime: new Date(ago4d + 60 * MIN_MS).toISOString(),
      duration: 60,
      credits: 3,
      status: 'Completed',
      createdAt: new Date(ago4d - DAY_MS).toISOString(),
      completedAt: new Date(ago4d + 70 * MIN_MS).toISOString(),
    },
    {
      id: 'SS-0993',
      offerId: 'offer-8',
      slotId: 'slot-hist-3',
      skillTitle: 'JavaScript Async, Promises & Fetch APIs',
      learnerId: 'kabir',
      mentorId: 'ananya',
      startTime: new Date(ago3d).toISOString(),
      endTime: new Date(ago3d + 60 * MIN_MS).toISOString(),
      duration: 60,
      credits: 3,
      status: 'Completed',
      createdAt: new Date(ago3d - DAY_MS).toISOString(),
      completedAt: new Date(ago3d + 75 * MIN_MS).toISOString(),
    },
    {
      id: 'SS-0994',
      offerId: 'offer-6',
      slotId: 'slot-hist-4',
      skillTitle: 'Technical Resume & Mock HR Interview',
      learnerId: 'ananya',
      mentorId: 'kabir',
      startTime: new Date(ago2d).toISOString(),
      endTime: new Date(ago2d + 30 * MIN_MS).toISOString(),
      duration: 30,
      credits: 2,
      status: 'Completed',
      createdAt: new Date(ago2d - DAY_MS).toISOString(),
      completedAt: new Date(ago2d + 40 * MIN_MS).toISOString(),
    },
    // Active session started 2 hours ago — ready to be marked Completed on Aarav's Mentor Desk
    {
      id: 'SS-1001',
      offerId: 'offer-1',
      slotId: 'slot-1-past',
      skillTitle: 'React Hooks & State Architecture',
      learnerId: 'ananya',
      mentorId: 'aarav',
      startTime: new Date(ago2h).toISOString(),
      endTime: new Date(ago2h + 60 * MIN_MS).toISOString(),
      duration: 60,
      credits: 3,
      status: 'Booked',
      createdAt: new Date(ago2h - 6 * HOUR_MS).toISOString(),
      completedAt: null,
    },
    // Active future bookings that make offer-14 "Fully Booked"
    {
      id: 'SS-1002',
      offerId: 'offer-14',
      slotId: 'slot-14-a',
      skillTitle: 'Color Grading & Motion Typography',
      learnerId: 'rohan',
      mentorId: 'priya',
      startTime: new Date(nowMs + 2 * DAY_MS + 6 * HOUR_MS).toISOString(),
      endTime: new Date(nowMs + 2 * DAY_MS + 6 * HOUR_MS + 30 * MIN_MS).toISOString(),
      duration: 30,
      credits: 3,
      status: 'Booked',
      createdAt: new Date(nowMs - 4 * HOUR_MS).toISOString(),
      completedAt: null,
    },
    {
      id: 'SS-1003',
      offerId: 'offer-14',
      slotId: 'slot-14-b',
      skillTitle: 'Color Grading & Motion Typography',
      learnerId: 'kabir',
      mentorId: 'priya',
      startTime: new Date(nowMs + 4 * DAY_MS + 4 * HOUR_MS).toISOString(),
      endTime: new Date(nowMs + 4 * DAY_MS + 4 * HOUR_MS + 30 * MIN_MS).toISOString(),
      duration: 30,
      credits: 3,
      status: 'Booked',
      createdAt: new Date(nowMs - 2 * HOUR_MS).toISOString(),
      completedAt: null,
    },
  ];

  // Ledger entries strictly balance to each member's wallet balance:
  // balance === STARTING_CREDITS (10) + sum(member transactions.amount)
  const transactions = [
    // Priya: 10 - 2 + 3 = 11
    {
      id: 'tx-1',
      memberId: 'priya',
      type: 'Booking',
      amount: -2,
      balanceAfter: 8,
      relatedSessionId: 'SS-0991',
      description: 'Python & Pandas for Data Cleaning',
      createdAt: new Date(ago5d - DAY_MS).toISOString(),
    },
    {
      id: 'tx-2',
      memberId: 'rohan',
      type: 'Earning',
      amount: 2,
      balanceAfter: 12,
      relatedSessionId: 'SS-0991',
      description: 'Completed mentoring: Python & Pandas for Data Cleaning',
      createdAt: new Date(ago5d + 40 * MIN_MS).toISOString(),
    },
    {
      id: 'tx-3',
      memberId: 'rohan',
      type: 'Booking',
      amount: -3,
      balanceAfter: 9,
      relatedSessionId: 'SS-0992',
      description: 'Figma Component Systems & Auto-Layout',
      createdAt: new Date(ago4d - DAY_MS).toISOString(),
    },
    {
      id: 'tx-4',
      memberId: 'priya',
      type: 'Earning',
      amount: 3,
      balanceAfter: 11,
      relatedSessionId: 'SS-0992',
      description: 'Completed mentoring: Figma Component Systems & Auto-Layout',
      createdAt: new Date(ago4d + 70 * MIN_MS).toISOString(),
    },
    {
      id: 'tx-5',
      memberId: 'kabir',
      type: 'Booking',
      amount: -3,
      balanceAfter: 7,
      relatedSessionId: 'SS-0993',
      description: 'JavaScript Async, Promises & Fetch APIs',
      createdAt: new Date(ago3d - DAY_MS).toISOString(),
    },
    {
      id: 'tx-6',
      memberId: 'ananya',
      type: 'Earning',
      amount: 3,
      balanceAfter: 13,
      relatedSessionId: 'SS-0993',
      description: 'Completed mentoring: JavaScript Async, Promises & Fetch APIs',
      createdAt: new Date(ago3d + 75 * MIN_MS).toISOString(),
    },
    {
      id: 'tx-7',
      memberId: 'ananya',
      type: 'Booking',
      amount: -2,
      balanceAfter: 11,
      relatedSessionId: 'SS-0994',
      description: 'Technical Resume & Mock HR Interview',
      createdAt: new Date(ago2d - DAY_MS).toISOString(),
    },
    {
      id: 'tx-8',
      memberId: 'kabir',
      type: 'Earning',
      amount: 2,
      balanceAfter: 9,
      relatedSessionId: 'SS-0994',
      description: 'Completed mentoring: Technical Resume & Mock HR Interview',
      createdAt: new Date(ago2d + 40 * MIN_MS).toISOString(),
    },
    {
      id: 'tx-9',
      memberId: 'ananya',
      type: 'Booking',
      amount: -3,
      balanceAfter: 8,
      relatedSessionId: 'SS-1001',
      description: 'React Hooks & State Architecture',
      createdAt: new Date(ago2h - 6 * HOUR_MS).toISOString(),
    },
    {
      id: 'tx-10',
      memberId: 'rohan',
      type: 'Booking',
      amount: -3,
      balanceAfter: 6,
      relatedSessionId: 'SS-1002',
      description: 'Color Grading & Motion Typography',
      createdAt: new Date(nowMs - 4 * HOUR_MS).toISOString(),
    },
    {
      id: 'tx-11',
      memberId: 'kabir',
      type: 'Booking',
      amount: -3,
      balanceAfter: 6,
      relatedSessionId: 'SS-1003',
      description: 'Color Grading & Motion Typography',
      createdAt: new Date(nowMs - 2 * HOUR_MS).toISOString(),
    },
  ];

  const ratings = [
    {
      id: 'rat-1',
      bookingId: 'SS-0991',
      offerId: 'offer-3',
      learnerId: 'priya',
      mentorId: 'rohan',
      score: 5,
      comment: 'Super clear walkthrough on Pandas indexing!',
      createdAt: new Date(ago5d + 50 * MIN_MS).toISOString(),
    },
    {
      id: 'rat-2',
      bookingId: 'SS-0992',
      offerId: 'offer-2',
      learnerId: 'rohan',
      mentorId: 'priya',
      score: 5,
      comment: 'Auto-layout finally clicked for me.',
      createdAt: new Date(ago4d + 90 * MIN_MS).toISOString(),
    },
    {
      id: 'rat-3',
      bookingId: 'SS-0993',
      offerId: 'offer-8',
      learnerId: 'kabir',
      mentorId: 'ananya',
      score: 4,
      comment: 'Great examples of Promise.all and error handling.',
      createdAt: new Date(ago3d + 95 * MIN_MS).toISOString(),
    },
    {
      id: 'rat-4',
      bookingId: 'SS-0994',
      offerId: 'offer-6',
      learnerId: 'ananya',
      mentorId: 'kabir',
      score: 5,
      comment: 'Actionable resume tips I applied right away.',
      createdAt: new Date(ago2d + 55 * MIN_MS).toISOString(),
    },
  ];

  return {
    members,
    offers,
    bookings,
    transactions,
    ratings,
    currentMemberId: 'aarav',
    nextBookingSeq: 1004,
  };
}
