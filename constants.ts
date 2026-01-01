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
  'Market Opportunity Size',
  'Team Strength & Experience',
  'Product/Technology Innovation',
  'Business Model Viability',
  'Scalability Potential',
  'Competitive Advantage',
  'Financial Projections Realism',
  'Go-to-Market Strategy',
  'Risk Assessment',
  'Personal Connection/Passion',
];

export const SCORING_CATEGORY_DESCRIPTIONS: Record<string, string> = {
  'Market Opportunity Size': 'Evaluate the total addressable market (TAM) and growth potential. Look for large, expanding markets with clear demand and room for significant revenue capture.',
  'Team Strength & Experience': "Assess the founders' and key team members' relevant experience, track record, complementary skills, and ability to execute. Strong teams often make the difference between success and failure.",
  'Product/Technology Innovation': 'Rate the uniqueness, technical sophistication, and defensibility of the solution. Consider whether it solves a real problem better than existing alternatives.',
  'Business Model Viability': 'Evaluate how the company plans to make money, including revenue streams, pricing strategy, unit economics, and path to profitability.',
  'Scalability Potential': "Assess the company's ability to grow rapidly without proportional increases in costs. Look for scalable technology, processes, and market reach.",
  'Competitive Advantage': 'Identify sustainable moats like network effects, proprietary technology, brand strength, or regulatory barriers that protect against competition.',
  'Financial Projections Realism': 'Review whether revenue forecasts, expense projections, and growth assumptions are realistic and well-supported by market data and business fundamentals.',
  'Go-to-Market Strategy': 'Evaluate the plan for acquiring customers, including sales channels, marketing approach, customer acquisition costs, and market penetration strategy.',
  'Risk Assessment': 'Consider potential threats including market risks, execution risks, competitive threats, regulatory challenges, and team-related risks.',
  'Personal Connection/Passion': "Assess the founders' commitment, passion for the problem, and personal connection to the mission, which often drives persistence through challenges.",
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

The Mock Pitch Day aims to help entrepreneurs refine their business models and enhance their investor readiness in a supportive, collaborative environment.

Daejeon Techno Park is a hub designed to foster science and technology-based entrepreneurship.`
  }
];
