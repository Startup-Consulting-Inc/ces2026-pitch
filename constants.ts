// Organization list
export const ORGANIZATIONS: string[] = ['Daejeon Metropolitan City', 'Gangwon Technopark', 'KIST(Korea Institute of Science and Technology)', 'Jeollabuk-Do'];

// Companies organized by organization
export const COMPANIES_BY_ORGANIZATION: Record<string, string[]> = {
  'Daejeon Metropolitan City': [
    'Cool Micro',
    'Linsol',
    'Quantum Eye',
    'MyLink',
    'Wi-Power-One',
    'QuantumCat',
    'Korea Nano Oat',
    'CT',
    'Lumen Lab',
    'LiBEST',
    'Dalo Aerospace',
    'Stone Lab',
    'GeneOn Biotech',
    'Uniplatech',
    'Everyshim'
  ],
  'Gangwon Technopark': [
    'Real Time Medi Check',
    'the Little Cat',
    'Mezoo',
    'VISIT',
    'Scent of Sound',
    'SIMSTECH',
    'Solum Advanced Materials',
    'Smart E&C',
    'FDTECH',
    'AIDOT',
    'Undermilli',
    'AIMneXt',
    'Audiso',
    'Y-TECH',
    'Woodang Network',
    'Ustation',
    'Tricomtek',
    'Team Elysium',
    'Pawzmedi',
  ],
  'KIST(Korea Institute of Science and Technology)': [
    '(AI)²',
    'Meta-CPS SmartEnergy',
    'oOoBOT',
    'FluxiHeal',
    'AHRxD',
    'AI for Earth System',
    'Lithium Niobate Quantum Photonic Chi. CTScan',
    'Hynova™',
    'Nano-gap Biosensor for Alzheimer’s',
    'NPI-Finder.Nanotube Fibers & Textiles',
    'Bedivere',
    'Full-Cycle AI Rehabilitation 4DEY',
    'PhytoWorks Nitro',
  ],
  'Jeollabuk-Do': [
    'DeepSales',
    'AirLab',
    'Crosshub',
  ],
};

export const SCORING_CATEGORIES: string[] = [
  'Problem and Solution',
  'Market Opportunity',
  'Team',
  'Business Model & Traction',
  'Competitive Advantage',
  'Presentation & Storytelling'
];

export const SCORING_CATEGORY_DESCRIPTIONS: Record<string, string> = {
  'Problem and Solution': 'How clearly and compellingly is the problem defined? Is it a significant pain point for a large enough target audience? How innovative, effective, and unique is the proposed solution? Does it offer a clear value proposition that differentiates it from existing alternatives?',
  'Market Opportunity': 'What is the size and growth potential of the target market? Is there a clear customer need and demand for the product/service? How well does the team understand the market dynamics and trends?',
  'Team': 'Does the founding team possess the necessary skills, experience, and expertise to execute the business plan? Is there a strong, complementary team with a clear division of responsibilities? Do they demonstrate passion, commitment, and the ability to adapt?',
  'Business Model & Traction': 'How will the startup generate revenue and achieve profitability? Is the revenue model clear, sustainable, and scalable? What traction has the startup already achieved (e.g., customers, users, sales, partnerships, product development milestones)?',
  'Competitive Advantage': 'Who are the competitors, and how does the startup differentiate itself? What are the sustainable competitive advantages (e.g., proprietary technology, unique intellectual property, strong brand, network effects, cost advantage)?',
  'Presentation & Storytelling': 'Is the pitch clear, concise, and engaging? Does it tell a compelling story? Are the visuals professional and easy to understand? Does the presenter exude confidence, enthusiasm, and credibility? Can they effectively answer questions and address concerns?',
};

export const PREDEFINED_RATIONALE_TAGS: string[] = [
  'Founder Quality',
  'Market Size',
  'High Returns',
  'Disruptive Tech',
  'Social Impact',
  'Personal Interest',
  'Strategic Fit',
];

export const MAX_INVESTMENT_AMOUNT: number = 1000000;
export const MIN_RATING: number = 0;
export const MAX_RATING: number = 10;

export const PROJECTS = [
  {
    id: 1001,
    name: 'CES 2026 Korea Pavilion Pitch Day',
    description: ''
  }
];
