// classify.js
// Lightweight keyword-driven classifier that stands in for an AI model.
// It reads a free-text description and returns a structured analysis:
// category, department, priority and a suggested action - the same shape
// an LLM-backed classifier would return, so this file is a clean drop-in
// point for a real model call later (see classifyWithAI below).

// Each keyword carries its own weight so a strong, unambiguous signal word
// (e.g. "pothole", "streetlight") always outranks a weaker, more generic
// one (e.g. "bus stop", "wall") that could plausibly show up in several
// categories.
const CATEGORIES = [
  {
    id: "road",
    label: "Roads & Potholes",
    department: "Roads & Traffic Dept.",
    keywords: {
      pothole: 5, potholes: 5, "road damage": 4, asphalt: 3, tar: 2,
      "speed breaker": 3, footpath: 3, pavement: 3, crack: 2, road: 2,
    },
    action: "Inspect the road surface and schedule a patch/repair crew.",
    baseSeverity: 2,
  },
  {
    id: "streetlight",
    label: "Streetlight / Electrical",
    department: "Electrical Dept.",
    keywords: {
      streetlight: 6, "street light": 6, "street lamp": 5, lamppost: 5,
      bulb: 3, "light pole": 4, dark: 1,
    },
    action: "Send an electrician to inspect the fixture and restore power.",
    baseSeverity: 2,
  },
  {
    id: "garbage",
    label: "Garbage & Sanitation",
    department: "Sanitation Dept.",
    keywords: {
      garbage: 5, trash: 4, "dumped waste": 5, dump: 3, litter: 3,
      rubbish: 4, smell: 2, stink: 2, "waste pile": 4,
    },
    action: "Dispatch a sanitation crew for cleanup and schedule regular pickup.",
    baseSeverity: 1,
  },
  {
    id: "water",
    label: "Water Leakage",
    department: "Municipal Water Dept.",
    keywords: {
      "water leak": 6, leaking: 4, leakage: 5, pipeline: 4, pipe: 3,
      burst: 4, "water supply": 3, sewage: 4, manhole: 4,
    },
    action: "Send a plumbing crew to inspect and seal the leak.",
    baseSeverity: 2,
  },
  {
    id: "drainage",
    label: "Drainage / Flooding",
    department: "Municipal Water Dept.",
    keywords: {
      drain: 4, drainage: 5, flood: 5, flooding: 5, waterlogging: 5,
      "water logging": 5, stagnant: 3,
    },
    action: "Clear blocked drains and monitor for flooding risk.",
    baseSeverity: 3,
  },
  {
    id: "traffic",
    label: "Traffic / Signage",
    department: "Roads & Traffic Dept.",
    keywords: {
      "traffic signal": 6, signal: 3, "road sign": 5, signage: 4,
      junction: 3, "zebra crossing": 5, divider: 3,
    },
    action: "Inspect signal/signage and repair or replace as needed.",
    baseSeverity: 2,
  },
  {
    id: "trees",
    label: "Fallen Trees / Greenery",
    department: "Parks & Horticulture Dept.",
    keywords: {
      "fallen tree": 6, tree: 4, branch: 3, "tree branch": 5, garden: 2,
    },
    action: "Send a crew to clear debris and assess the tree's condition.",
    baseSeverity: 2,
  },
  {
    id: "animals",
    label: "Stray Animal Concern",
    department: "Animal Control Dept.",
    keywords: {
      "stray dogs": 6, "street dog": 5, "animal bite": 6, cattle: 4,
      monkey: 4, stray: 2,
    },
    action: "Alert animal control for assessment and safe handling.",
    baseSeverity: 1,
  },
  {
    id: "electrical",
    label: "Public Electrical Infra",
    department: "Electrical Dept.",
    keywords: {
      "exposed wire": 6, "live wire": 6, shock: 4, "short circuit": 6,
      "meter box": 4, substation: 4, spark: 3, sparking: 4,
    },
    action: "Prioritize inspection due to potential electrical hazard.",
    baseSeverity: 3,
  },
  {
    id: "infrastructure",
    label: "Public Infrastructure",
    department: "General Works Dept.",
    keywords: {
      bench: 3, "bus stop": 3, "bus shelter": 4, wall: 2, "public building": 4,
      bridge: 4, footbridge: 5, railing: 3,
    },
    action: "Inspect the structure and schedule maintenance.",
    baseSeverity: 1,
  },
];

const URGENCY_WORDS = [
  "danger", "dangerous", "hazard", "accident", "urgent", "severe", "huge", "major",
  "children", "school", "hospital", "collapsed", "collapsing", "overflowing",
  "unsafe", "every day", "weeks", "months", "multiple", "several vehicles",
];

function scoreCategory(text, category) {
  let score = 0;
  for (const [kw, weight] of Object.entries(category.keywords)) {
    if (text.includes(kw)) score += weight;
  }
  return score;
}

function priorityFromScore(baseSeverity, urgencyHits) {
  const total = baseSeverity + urgencyHits;
  if (total >= 4) return "HIGH";
  if (total >= 2) return "MEDIUM";
  return "LOW";
}

export function classifyIssue(description, titleHint = "") {
  const text = `${titleHint} ${description}`.toLowerCase();

  let best = null;
  let bestScore = 0;
  for (const cat of CATEGORIES) {
    const s = scoreCategory(text, cat);
    if (s > bestScore) {
      bestScore = s;
      best = cat;
    }
  }

  if (!best) {
    best = {
      id: "other",
      label: "Other Civic Issue",
      department: "General Works Dept.",
      action: "Route to the general works desk for triage.",
      baseSeverity: 1,
    };
  }

  const urgencyHits = URGENCY_WORDS.filter((w) => text.includes(w)).length;
  const priority = priorityFromScore(best.baseSeverity, urgencyHits);

  // Simple auto-title if none supplied
  const autoTitle =
    titleHint && titleHint.trim().length > 0
      ? titleHint.trim()
      : `${best.label} reported`;

  return {
    title: autoTitle,
    category: best.label,
    categoryId: best.id,
    department: best.department,
    priority,
    suggestedAction: best.action,
  };
}

// Placeholder for swapping in a real model call.
// If ANTHROPIC_API_KEY / OPENAI_API_KEY is set in env, wire it up here and
// call this instead of classifyIssue() from server.js.
export async function classifyWithAI(description, titleHint) {
  return classifyIssue(description, titleHint);
}
