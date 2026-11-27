// Genuine institutional information fetched directly from Chennai Institute of
// Technology's official website (https://www.citchennai.edu.in) and its CMS API.

export interface PrizeTier {
  place: string;
  rank: number;
  amount: string;
  statusLabel: "Proposed" | "Confirmed";
  benefits: string[];
}

export interface TimelinePhase {
  id: string;
  step: number;
  title: string;
  dateLabel: string;
  status: "upcoming" | "active" | "completed" | "tba";
  description: string;
  deliverable: string;
}

export interface RubricCriterion {
  id: string;
  name: string;
  weight: number; // Max points, summing to 100
  description: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface SponsorEntry {
  name: string;
  tier: string;
  status: "Proposed" | "Confirmed";
}

export const CIT_INSTITUTION_INFO = {
  name: "Chennai Institute of Technology",
  shortName: "CIT Chennai",
  motto: "Transforming Lives, Empowering Futures",
  foundedYear: 2010,
  trustName: "Parthasarathy Seeniammal Educational Trust",
  accreditations: [
    "NAAC A+ Accredited",
    "NBA Accredited Programmes",
    "AICTE Approved",
    "Affiliated to Anna University",
    "NIRF Ranked 101–150",
  ],
  campusSize: "Kundrathur Campus, Chennai",
  auditoriumName: "Shri. Parthasarathy Auditorium",
  auditoriumDetails:
    "1,500-seat centralized air-conditioned auditorium spanning 12,000 sq.ft. with acoustic engineering and AV systems (dedicated 11 September 2015).",
  addressLines: [
    "Chennai Institute of Technology",
    "Sarathy Nagar, Nandambakkam Post,",
    "Kundrathur, Chennai - 600069,",
    "Tamil Nadu, India",
  ],
  coordinates: {
    lat: 12.97141,
    lng: 80.04383,
    dms: `12° 58' 17" N, 80° 2' 38" E`,
    plusCode: "7M42X2CV+HG",
  },
  officialWebsite: "https://www.citchennai.edu.in",
  publicReceptionPhone: "+91-44-7111-9111",
  publicAdmissionsMobile: "+91 89399 17000",
  publicEmail: "info@citchennai.net",
  socialLinks: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/school/chennai-institute-of-technology",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/citchennai_engineering",
    },
    {
      label: "YouTube",
      href: "https://www.youtube.com/user/CITSenthilAdmin",
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/chennaiinstituteoftechnology",
    },
    {
      label: "X / Twitter",
      href: "https://twitter.com/citchennai",
    },
  ],
  campusMapEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=80.0385%2C12.9675%2C80.0492%2C12.9755&layer=mapnik&marker=12.97141%2C80.04383",
  googleMapsSearchUrl:
    "https://www.google.com/maps/search/?api=1&query=12.97141,80.04383",
  centresOfExcellence: [
    "Centre for Data Science & Research",
    "Centre for Biomedical Engineering and Research",
    "Centre of Perpetual Mechanics",
    "Center for Nanotechnology",
    "Center for Defense and Space Research",
    "MHRD Institution's Innovation Council (IIC)",
  ],
  featuredPrograms: [
    "CSE (AI and Machine Learning)",
    "Computer Science & Business Systems",
    "CSE (Cyber Security)",
    "ECE (Advanced Comm. Technology)",
    "B.E. Mechatronics Engineering",
  ],
};

export const DEFAULT_PRIZES: PrizeTier[] = [
  {
    place: "First Place — Grand Champion",
    rank: 1,
    amount: "₹1,00,000",
    statusLabel: "Proposed",
    benefits: [
      "Proposed winner trophy & merit certificates for all team members",
      "Mentorship review with CIT Centres of Excellence & IIC mentors",
      "Featured showcase slot at Shri. Parthasarathy Auditorium",
    ],
  },
  {
    place: "Second Place — First Runner-Up",
    rank: 2,
    amount: "₹60,000",
    statusLabel: "Proposed",
    benefits: [
      "Proposed runner-up citations & merit certificates",
      "Prototype refinement feedback from industry & faculty jury",
      "Featured placement in the official Megathon showcase archive",
    ],
  },
  {
    place: "Third Place — Second Runner-Up",
    rank: 3,
    amount: "₹40,000",
    statusLabel: "Proposed",
    benefits: [
      "Proposed third-place certificates & innovation recognition",
      "Technical jury review notes and next-step guidance",
      "Showcase profile on the Megathon Results portal",
    ],
  },
];

export const DEFAULT_TIMELINE: TimelinePhase[] = [
  {
    id: "registration",
    step: 1,
    title: "Registration & Team Formation",
    dateLabel: "27 Nov – 12 Dec 2026",
    status: "active",
    description:
      "Students sign up, verify student & college details, form teams using 8-character invite codes, and lock in a problem statement.",
    deliverable: "Confirmed registration ID & team roster (2–4 members)",
  },
  {
    id: "idea-submission",
    step: 2,
    title: "Idea & Architecture Proposal",
    dateLabel: "13 Dec – 15 Dec 2026",
    status: "upcoming",
    description:
      "Teams submit a concise concept note, system architecture sketch, and initial repository setup for their selected track.",
    deliverable: "Draft proposal & solution approach summary",
  },
  {
    id: "shortlisting",
    step: 3,
    title: "Screening & Shortlisting",
    dateLabel: "16 Dec 2026",
    status: "upcoming",
    description:
      "Reviewers screen submissions for problem fit, feasibility, and technical clarity to advance shortlisted teams.",
    deliverable: "Shortlist badge visible on Participant Dashboard",
  },
  {
    id: "development",
    step: 4,
    title: "Development & Build Sprint",
    dateLabel: "17 Dec – 19 Dec 2026",
    status: "upcoming",
    description:
      "Teams build working software or hardware prototypes, log commits, deploy demos, and upload their presentation deck before cutoff.",
    deliverable: "Repository URL, live demo URL & presentation upload",
  },
  {
    id: "final-presentations",
    step: 5,
    title: "Final Jury Presentations",
    dateLabel: "20 Dec 2026 · Shri. Parthasarathy Auditorium",
    status: "upcoming",
    description:
      "Finalist teams present live prototypes and Q&A on stage at Shri. Parthasarathy Auditorium using standardized rubric weights.",
    deliverable: "Live 7-minute demo + 3-minute jury Q&A",
  },
  {
    id: "results",
    step: 6,
    title: "Results & Project Showcase",
    dateLabel: "20 Dec 2026 · Evening",
    status: "upcoming",
    description:
      "Organizers finalize aggregated rubric rankings and publish official winners and featured projects on the Results page.",
    deliverable: "Published rankings, scores & showcase links",
  },
];

export const DEFAULT_RUBRIC: RubricCriterion[] = [
  {
    id: "innovation",
    name: "Problem Fit & Originality",
    weight: 25,
    description:
      "Clarity of problem understanding, novelty of approach, and relevance to the chosen track.",
  },
  {
    id: "execution",
    name: "Technical Execution & Craft",
    weight: 30,
    description:
      "Code quality, system architecture, reliability of the live demo, and sound engineering choices.",
  },
  {
    id: "impact",
    name: "Real-World Impact & Scalability",
    weight: 25,
    description:
      "Measurable value for end-users, campus/community applicability, and thoughtful deployment readiness.",
  },
  {
    id: "presentation",
    name: "UX, Clarity & Presentation",
    weight: 20,
    description:
      "Usability of the interface, accessibility, documentation, and coherence of the pitch deck.",
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: "faq-eligibility",
    category: "Eligibility",
    question: "Who is eligible to participate in Megathon?",
    answer:
      "Undergraduate and postgraduate engineering and technology students from Chennai Institute of Technology and invited partner institutions with valid student identification.",
  },
  {
    id: "faq-venue",
    category: "Venue",
    question: "Where is the final showcase hosted?",
    answer:
      "Final presentations and demos take place at Shri. Parthasarathy Auditorium (1,500-seat, 12,000 sq.ft. centralized AC auditorium) inside the Chennai Institute of Technology campus, Sarathy Nagar, Kundrathur, Chennai - 600069.",
  },
  {
    id: "faq-team-size",
    category: "Teams",
    question: "What is the allowed team size and how do invite codes work?",
    answer:
      "Teams can have 2 to 4 members (configurable by organizers). One teammate registers and creates a team to generate an 8-character invite code, then shares that code with teammates so they can join from their Participant Dashboard.",
  },
  {
    id: "faq-submissions",
    category: "Submissions",
    question: "What must be included in the final project submission?",
    answer:
      "Teams submit a project title, detailed description, selected problem statement, technology stack tags, an HTTPS source repository URL, an optional live demo URL, and a presentation deck (.pdf, .ppt, or .pptx up to 4 MB). Drafts can be saved before final lock.",
  },
  {
    id: "faq-judging",
    category: "Judging",
    question: "How are projects evaluated?",
    answer:
      "Assigned judges review submissions through a role-restricted Judging Dashboard using a 100-point rubric across Problem Fit & Originality (25), Technical Execution & Craft (30), Real-World Impact & Scalability (25), and UX & Presentation (20).",
  },
  {
    id: "faq-ip",
    category: "Rules",
    question: "Can we use open-source libraries or pre-trained models?",
    answer:
      "Yes, standard open-source frameworks, libraries, and public models are allowed provided you disclose third-party assets and build your project's core logic and integration during the hackathon sprint.",
  },
];

export const DEFAULT_RULES_TEXT = `1. Original Work: All core application code, hardware integration, and design assets submitted must be built by the registered team during the official Megathon build window. Open-source libraries, APIs, and public datasets are permitted with clear attribution.
2. Team Limits: Teams must adhere to the configured minimum and maximum member limits. A student may belong to only one team at a time.
3. Single Submission Per Team: Each team submits one unified project tied to a selected Megathon problem statement. Only the Team Leader can lock the final submission, though all members can view status updates.
4. Verification & Accuracy: Participants must register with accurate student, college, and department details. Misrepresentation or multiple accounts may result in disqualification.
5. Compliance: All projects must respect data privacy, intellectual property, and campus IT safety guidelines at CIT Kundrathur. Never upload secrets, private credentials, or harmful payloads.`;

export const DEFAULT_CODE_OF_CONDUCT_TEXT = `Megathon is committed to an inclusive, respectful, and intellectually honest engineering environment for every student, mentor, judge, and organizer.
• Treat all participants, teammates, mentors, and staff with dignity and professionalism regardless of branch, year, background, or experience level.
• Harassment, discrimination, intimidation, plagiarism, or sabotaging another team's work or infrastructure is strictly prohibited.
• Keep demos and pitch decks constructive, safe for public showcase at Shri. Parthasarathy Auditorium, and free of unauthorized personal data.
• Report any conduct or safety concern immediately to the organizer contact or CIT campus faculty coordinators.`;

export const SAMPLE_CHALLENGES = [
  {
    id: "ch-smart-campus",
    code: "MEG-AI-01",
    theme: "AI & Smart Campus",
    title: "Autonomous Campus Energy & Lab Utilization Copilot",
    summary:
      "Design an intelligent telemetry and scheduling assistant that helps engineering campuses optimize HVAC, lab equipment uptime, and classroom energy consumption.",
    problemStatement:
      "Engineering campuses run dozens of high-load computer labs, Centres of Excellence, and lecture halls every day. Build a decision-support tool that ingests occupancy and power telemetry, forecasts peak loads, detects idle hardware, and recommends actionable schedules for facility managers.",
    requirements: [
      "Telemetry ingestion dashboard with anomaly alerts",
      "Forecasting or rule-based optimization model explaining energy savings",
      "Accessible operator interface with clear audit logs and exportable reports",
    ],
    deliverables: [
      "Working full-stack prototype deployed or runnable via reproducible setup",
      "Public HTTPS Git repository with architecture README",
      "PDF/PPTX pitch deck covering model logic and campus impact",
    ],
    evaluationCriteria: [
      "Forecasting / optimization accuracy & explainability (30%)",
      "System architecture & telemetry UX clarity (30%)",
      "Practical feasibility for a campus like CIT Kundrathur (25%)",
      "Live demo quality & documentation (15%)",
    ],
    difficulty: "Intermediate",
    isSample: false,
    sortOrder: 1,
  },
  {
    id: "ch-assistive-learning",
    code: "MEG-ED-02",
    theme: "Inclusive EdTech & Accessibility",
    title: "Multilingual STEM Lab Companion for Engineering Freshers",
    summary:
      "Build an accessible learning workspace that translates complex circuit, CAD, and algorithm concepts across Tamil and English with interactive visual explanations.",
    problemStatement:
      "First-year engineering students transitioning from regional-medium schooling often struggle with dense technical terminology in core labs. Create an interactive web or mobile companion that pairs step-by-step lab simulations, voice/caption accessibility, and bilingual concept glossaries.",
    requirements: [
      "Interactive concept walkthroughs for at least two engineering modules",
      "Bilingual terminology support (e.g., English + Tamil) with clean typography",
      "WCAG AA contrast, keyboard navigation, and mobile-first ergonomics",
    ],
    deliverables: [
      "Interactive demo URL or recorded walkthrough",
      "Open repository with modular content schema",
      "Presentation summarizing usability testing",
    ],
    evaluationCriteria: [
      "Pedagogical clarity & bilingual accuracy (30%)",
      "Accessibility & responsive UX craft (30%)",
      "Interactive simulation depth (25%)",
      "Pitch clarity (15%)",
    ],
    difficulty: "Beginner-Friendly",
    isSample: false,
    sortOrder: 2,
  },
  {
    id: "ch-urban-mobility",
    code: "MEG-CL-03",
    theme: "Climate & Urban Mobility",
    title: "Last-Mile Campus & Suburban Transit Optimizer",
    summary:
      "Create a dynamic shuttle pooling, route reliability tracker, and carbon-savings planner tailored for suburban student commuters around Kundrathur and Chennai.",
    problemStatement:
      "Suburban campuses rely heavily on coordinated bus fleets, suburban rail connections, and last-mile shuttles. Build a privacy-preserving transit companion that models route delays, matches safe carpool/shuttle capacity, and quantifies commuter emissions avoided.",
    requirements: [
      "Route scheduling or live ETA simulation using commuter schedules",
      "Safety-first verification flow for peer shuttle/ride coordination",
      "CO2e reduction metrics dashboard for campus transport coordinators",
    ],
    deliverables: [
      "Working commuter + coordinator web application",
      "Source repository with schedule dataset",
      "Architecture & safety presentation deck",
    ],
    evaluationCriteria: [
      "Routing & demand-matching soundness (30%)",
      "Commuter safety & privacy safeguards (25%)",
      "Measurable sustainability impact (25%)",
      "Presentation & UI polish (20%)",
    ],
    difficulty: "Intermediate",
    isSample: false,
    sortOrder: 3,
  },
  {
    id: "ch-industrial-iot",
    code: "MEG-IN-04",
    theme: "Industry 5.0 & Predictive Ops",
    title: "Predictive Maintenance Twin for Manufacturing & CoE Cells",
    summary:
      "Engineer a lightweight digital twin that detects early motor vibration or thermal drift in workshop CNC/robotic cells before unplanned downtime occurs.",
    problemStatement:
      "Manufacturing units as well as university robotics Centres of Excellence suffer costly downtime when spindle bearings or actuators fail unexpectedly. Build a streaming anomaly detection pipeline and technician maintenance triage interface.",
    requirements: [
      "Streaming sensor simulator (vibration, temperature, current draw)",
      "Threshold + ML/statistical anomaly scoring with false-positive controls",
      "Technician work-order workflow with root-cause checklists",
    ],
    deliverables: [
      "Live dashboard + sensor stream simulator script",
      "Git repository with clear setup instructions",
      "Technical deck explaining signal processing & ROI",
    ],
    evaluationCriteria: [
      "Signal reliability & anomaly detection logic (35%)",
      "Operator triage workflow & latency (25%)",
      "Engineering robustness (25%)",
      "Presentation & clarity (15%)",
    ],
    difficulty: "Advanced",
    isSample: false,
    sortOrder: 4,
  },
  {
    id: "ch-open-civic",
    code: "MEG-OP-05",
    theme: "Open Innovation & Civic Tech",
    title: "Open Track: Resilient Community & Campus Micro-Infrastructure",
    summary:
      "Bring your boldest original software or hardware-backed idea tackling water conservation, campus healthcare access, or verified student credentials.",
    problemStatement:
      "Have a high-impact idea that spans domains? Use the Open Innovation track to frame a well-evidenced campus or civic bottleneck in Tamil Nadu and deliver a working, testable solution with measurable outcomes.",
    requirements: [
      "Clear problem definition backed by verifiable constraints",
      "Functional end-to-end user workflow with persistent data",
      "Security, privacy, and error-handling rigor",
    ],
    deliverables: [
      "Deployed or runnable prototype + repo link",
      "Problem-validation & architecture deck",
      "Live or recorded product walkthrough",
    ],
    evaluationCriteria: [
      "Originality & depth of problem framing (25%)",
      "Technical execution & completeness (30%)",
      "Community impact potential (25%)",
      "Presentation & UX craft (20%)",
    ],
    difficulty: "All Levels",
    isSample: false,
    sortOrder: 5,
  },
];
