import type { ToolId } from '../types';

export interface AiCategory {
  id: ToolId;
  title: string;
  description: string;
  goalLabel: string;
  detailsLabel: string;
  sampleGoal: string;
  sampleDetails: string;
}

export const AI_CATEGORIES: AiCategory[] = [
  {
    id: 'full-stack-ai',
    title: 'Full Stack AI',
    description: 'Plan AI-enabled applications from architecture through deployment.',
    goalLabel: 'Application goal',
    detailsLabel: 'Stack and requirements',
    sampleGoal: 'Build an AI customer support assistant for an e-commerce website',
    sampleDetails: 'React frontend, Node.js backend, Gemini API, document search, authentication, and cloud deployment',
  },
  {
    id: 'generative-ai',
    title: 'Generative AI',
    description: 'Create strategies, workflows, prompts, and content with generative AI.',
    goalLabel: 'Generation goal',
    detailsLabel: 'Content and constraints',
    sampleGoal: 'Create a launch campaign for a new productivity app',
    sampleDetails: 'Generate concise social posts, an email sequence, and a landing-page headline for startup professionals',
  },
  {
    id: 'data-science',
    title: 'Data Science',
    description: 'Design data science experiments, models, and evaluation plans.',
    goalLabel: 'Data science objective',
    detailsLabel: 'Dataset and requirements',
    sampleGoal: 'Predict monthly customer churn',
    sampleDetails: 'Customer transactions and support history; 100k rows; identify key churn factors and an evaluation plan',
  },
  {
    id: 'data-analytics',
    title: 'Data Analytics',
    description: 'Turn datasets and business questions into clear analysis plans.',
    goalLabel: 'Analytics question',
    detailsLabel: 'Dataset and KPIs',
    sampleGoal: 'Understand declining sales across regions',
    sampleDetails: 'Two years of monthly sales data with region, product, customer segment, and marketing spend',
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing',
    description: 'Plan campaigns, audiences, channels, and measurable marketing actions.',
    goalLabel: 'Campaign goal',
    detailsLabel: 'Audience and channels',
    sampleGoal: 'Increase qualified leads for a B2B analytics platform',
    sampleDetails: 'Mid-market operations leaders; LinkedIn, search ads, and webinars; monthly budget of 200,000 INR',
  },
  {
    id: 'business-analytics',
    title: 'Business Analytics',
    description: 'Analyze operational and financial questions for better decisions.',
    goalLabel: 'Business decision',
    detailsLabel: 'Data and decision context',
    sampleGoal: 'Decide whether to expand into a new region',
    sampleDetails: 'Market size, unit economics, operational capacity, competitor pricing, and forecasted demand',
  },
];

export const getCategoryById = (id?: string) =>
  AI_CATEGORIES.find((category) => category.id === id);
