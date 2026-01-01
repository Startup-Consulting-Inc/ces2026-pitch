export const INVESTOR_NAMES: string[] = ['1', '2', '3', '4', '5'];
export const COMPANY_NAMES: string[] = [
  'AI Control',
  'Blue Signal',
  'DolbomDream',
  'EMCT',
  'INNATURE',
  'Lasker',
  'WiPowerOne',
  'Zeta Mobility',
];

export const SCORING_CATEGORIES: string[] = [
  'Team & Execution Ability',
  'Problem & Product Solution',
  'Market Opportunity',
  'Business Model & Scalability',
  'Go-to-Market & Traction',
];

export const SCORING_CATEGORY_DESCRIPTIONS: Record<string, string> = {
  'Team & Execution Ability': 'Does the founding team have the relevant experience, complementary skills, and unwavering passion to navigate the challenges ahead? Assess their expertise, track record, and ability to execute their vision.',
  'Problem & Product Solution': 'How well is the core problem defined, and how effective is the solution? Assess the product\'s uniqueness, defensibility (moat), and whether it is demonstrably better, faster, or cheaper than existing alternatives.',
  'Market Opportunity': 'Is the market large, growing, and ready for this solution? Assess the size of the Total Addressable Market (TAM) and whether the team\'s understanding of it is grounded in realistic assumptions.',
  'Business Model & Scalability': 'Is there a clear and viable path to generating revenue and growing efficiently? Assess the revenue streams, pricing, unit economics, and the company\'s inherent ability to scale without a proportional increase in costs.',
  'Go-to-Market & Traction': 'Is there a credible plan to acquire customers and what progress has been made so far? Assess the clarity of the customer acquisition strategy, sales channels, and any early evidence (traction) that mitigates execution risk.',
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
export const MIN_RATING: number = 1;
export const MAX_RATING: number = 10;

export const PROJECTS = [
  {
    id: 1001,
    name: 'Daejeon Techno Park Startups Mock Pitch',
    description: `An interactive event where emerging startups present their innovative business ideas to a panel of investors, industry experts, and mentors.

The event offers founders the opportunity to practice their pitches, receive constructive feedback, and connect with potential partners and investors.

The Mock Pitch Day aims to help entrepreneurs refine their business models and enhance their investor readiness in a supportive, collaborative environment.`
  }
];
