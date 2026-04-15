import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import DecisionSetup from './components/DecisionSetup';
import Criteria from './components/Criteria';
import Alternatives from './components/Alternatives';
import Risks from './components/Risks';
import Recommendation from './components/Recommendation';

export interface AppData {
  setup: {
    title: string;
    description: string;
    owner: string;
    team: string;
    date: string;
    methodology: string;
    considerations: string;
    scoringScale: string;
  };
  criteria: Array<{
    id: string;
    name: string;
    description: string;
    weight: number;
  }>;
  alternatives: Array<{
    id: string;
    name: string;
    description: string;
    cost: string;
    timeline: string;
  }>;
  risks: Array<{
    id: string;
    description: string;
    probability: number;
    impact: number;
    exposure: number;
  }>;
  scores: { [key: string]: string };
}

function App() {
  const [activeTab, setActiveTab] = useState('setup');
  const [enabledTabs, setEnabledTabs] = useState<string[]>(['setup']);
  const [showDropdown, setShowDropdown] = useState(false);
  const [appData, setAppData] = useState<AppData>({
    setup: {
      title: '',
      description: '',
      owner: '',
      team: '',
      date: '',
      methodology: 'Weighted Ranking',
      considerations: '',
      scoringScale: '1-5'
    },
    criteria: [],
    alternatives: [],
    risks: [],
    scores: {}
  });

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = () => {
    const saved = localStorage.getItem('darApp');
    if (saved) {
      setAppData(JSON.parse(saved));
      updateEnabledTabs(JSON.parse(saved));
    }
  };

  const saveData = (data: AppData) => {
    setAppData(data);
    localStorage.setItem('darApp', JSON.stringify(data));
    updateEnabledTabs(data);
  };

  const updateEnabledTabs = (data: AppData) => {
    const tabs = ['setup'];
    if (data.setup.title && data.setup.scoringScale) {
      tabs.push('criteria');
    }
    if (data.criteria.length > 0) {
      tabs.push('alternatives');
    }
    if (data.alternatives.length >= 2) {
      tabs.push('recommendation', 'risks');
    }
    setEnabledTabs(tabs);
  };


  const getSampleDataSets = (): { [key: string]: AppData } => ({
    'office': {
      setup: {
        title: 'Select New Office Location',
        description: 'Decision on where to establish our new headquarters considering cost, accessibility, and growth potential.',
        owner: 'Operations Committee',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Cost Effectiveness', description: 'Total cost including rent, utilities, and maintenance', weight: 30 },
        { id: '2', name: 'Accessibility', description: 'Proximity to public transport and major highways', weight: 25 },
        { id: '3', name: 'Space Availability', description: 'Current and future space requirements', weight: 20 },
        { id: '4', name: 'Talent Pool', description: 'Access to skilled workforce in the area', weight: 15 },
        { id: '5', name: 'Growth Potential', description: 'Future expansion possibilities in the location', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'Downtown District', description: 'Central business location with excellent connectivity', cost: '$15,000/month', timeline: 'Immediate' },
        { id: '2', name: 'Tech Park Area', description: 'Modern office space with tech-focused amenities', cost: '$12,000/month', timeline: '3 months' },
        { id: '3', name: 'Suburban Complex', description: 'Spacious facility with parking and expansion options', cost: '$8,000/month', timeline: '6 months' }
      ],
      risks: [
        { id: '1', description: 'Rising rental costs in downtown area', probability: 4, impact: 4, exposure: 16 },
        { id: '2', description: 'Transportation infrastructure delays', probability: 3, impact: 3, exposure: 9 },
        { id: '3', description: 'Talent shortage in suburban areas', probability: 2, impact: 4, exposure: 8 },
        { id: '4', description: 'Parking availability issues for employees', probability: 3, impact: 2, exposure: 6 },
        { id: '5', description: 'Lease negotiation complications', probability: 2, impact: 3, exposure: 6 },
        { id: '6', description: 'Building renovation delays', probability: 3, impact: 4, exposure: 12 },
        { id: '7', description: 'Zoning regulation changes', probability: 1, impact: 5, exposure: 5 },
        { id: '8', description: 'Neighborhood safety concerns', probability: 2, impact: 3, exposure: 6 },
        { id: '9', description: 'Limited expansion space in future', probability: 4, impact: 3, exposure: 12 },
        { id: '10', description: 'Proximity to competitors affecting recruitment', probability: 2, impact: 2, exposure: 4 }
      ],
      scores: {
        '1_1': '3', '1_2': '9', '1_3': '1', '1_4': '9', '1_5': '3',
        '2_1': '9', '2_2': '3', '2_3': '9', '2_4': '3', '2_5': '9',
        '3_1': '9', '3_2': '1', '3_3': '9', '3_4': '1', '3_5': '9'
      }
    },
    'software': {
      setup: {
        title: 'Select Project Management Software',
        description: 'Choosing the best PM tool for our development team to improve collaboration and productivity.',
        owner: 'IT Department',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'User Interface', description: 'Ease of use and intuitive design', weight: 30 },
        { id: '2', name: 'Integration', description: 'Compatibility with existing tools', weight: 25 },
        { id: '3', name: 'Cost', description: 'Pricing and licensing model', weight: 20 },
        { id: '4', name: 'Support', description: 'Customer service and documentation', weight: 15 },
        { id: '5', name: 'Scalability', description: 'Ability to grow with team size', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'Jira', description: 'Industry-standard agile project management', cost: '$7/user/month', timeline: '2 weeks' },
        { id: '2', name: 'Asana', description: 'User-friendly task management platform', cost: '$10/user/month', timeline: '1 week' },
        { id: '3', name: 'Monday.com', description: 'Customizable work operating system', cost: '$8/user/month', timeline: '1 week' }
      ],
      risks: [
        { id: '1', description: 'Team resistance to new tool adoption', probability: 3, impact: 4, exposure: 12 },
        { id: '2', description: 'Data migration challenges from current system', probability: 4, impact: 3, exposure: 12 },
        { id: '3', description: 'Integration issues with existing DevOps tools', probability: 2, impact: 5, exposure: 10 },
        { id: '4', description: 'Learning curve affecting productivity', probability: 4, impact: 3, exposure: 12 },
        { id: '5', description: 'Vendor lock-in concerns', probability: 3, impact: 3, exposure: 9 },
        { id: '6', description: 'API rate limiting impacting workflows', probability: 2, impact: 3, exposure: 6 },
        { id: '7', description: 'Insufficient training resources', probability: 3, impact: 2, exposure: 6 },
        { id: '8', description: 'Mobile app limitations', probability: 2, impact: 2, exposure: 4 },
        { id: '9', description: 'Customization complexity', probability: 3, impact: 3, exposure: 9 },
        { id: '10', description: 'Performance issues with large projects', probability: 2, impact: 4, exposure: 8 }
      ],
      scores: {
        '1_1': '3', '1_2': '9', '1_3': '3', '1_4': '9', '1_5': '9',
        '2_1': '9', '2_2': '3', '2_3': '1', '2_4': '9', '2_5': '3',
        '3_1': '9', '3_2': '9', '3_3': '3', '3_4': '3', '3_5': '9'
      }
    },
    'vendor': {
      setup: {
        title: 'Select Cloud Hosting Vendor',
        description: 'Evaluating cloud providers for hosting our enterprise applications with focus on reliability and cost.',
        owner: 'Infrastructure Team',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Reliability', description: 'Uptime SLA and service availability', weight: 30 },
        { id: '2', name: 'Performance', description: 'Speed and latency metrics', weight: 25 },
        { id: '3', name: 'Cost', description: 'Monthly operational expenses', weight: 20 },
        { id: '4', name: 'Security', description: 'Compliance and data protection', weight: 15 },
        { id: '5', name: 'Support', description: '24/7 technical assistance', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'AWS', description: 'Amazon Web Services - market leader', cost: '$5,000/month', timeline: '1 month' },
        { id: '2', name: 'Azure', description: 'Microsoft Azure - enterprise integration', cost: '$4,500/month', timeline: '1 month' },
        { id: '3', name: 'Google Cloud', description: 'GCP - AI/ML capabilities', cost: '$4,000/month', timeline: '6 weeks' }
      ],
      risks: [
        { id: '1', description: 'Vendor lock-in limiting future flexibility', probability: 4, impact: 4, exposure: 16 },
        { id: '2', description: 'Unexpected cost overruns from usage spikes', probability: 3, impact: 4, exposure: 12 },
        { id: '3', description: 'Service outages affecting business operations', probability: 2, impact: 5, exposure: 10 },
        { id: '4', description: 'Data sovereignty and compliance issues', probability: 3, impact: 5, exposure: 15 },
        { id: '5', description: 'Migration complexity from current infrastructure', probability: 4, impact: 4, exposure: 16 },
        { id: '6', description: 'Network latency impacting performance', probability: 2, impact: 3, exposure: 6 },
        { id: '7', description: 'Security breach or data loss', probability: 1, impact: 5, exposure: 5 },
        { id: '8', description: 'Support response time inadequate', probability: 3, impact: 3, exposure: 9 },
        { id: '9', description: 'Feature deprecation affecting workflows', probability: 2, impact: 3, exposure: 6 },
        { id: '10', description: 'Billing errors and cost tracking challenges', probability: 3, impact: 2, exposure: 6 }
      ],
      scores: {
        '1_1': '9', '1_2': '9', '1_3': '3', '1_4': '9', '1_5': '9',
        '2_1': '9', '2_2': '3', '2_3': '3', '2_4': '9', '2_5': '9',
        '3_1': '3', '3_2': '9', '3_3': '9', '3_4': '3', '3_5': '3'
      }
    },
    'hiring': {
      setup: {
        title: 'Select Recruitment Platform',
        description: 'Choosing an applicant tracking system to streamline our hiring process and improve candidate experience.',
        owner: 'HR Department',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Candidate Experience', description: 'User-friendly application process', weight: 30 },
        { id: '2', name: 'Automation', description: 'Resume screening and workflow automation', weight: 25 },
        { id: '3', name: 'Reporting', description: 'Analytics and hiring metrics', weight: 20 },
        { id: '4', name: 'Integration', description: 'HRIS and job board connectivity', weight: 15 },
        { id: '5', name: 'Cost', description: 'Subscription and per-hire fees', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'Greenhouse', description: 'Comprehensive ATS with strong analytics', cost: '$6,500/month', timeline: '2 months' },
        { id: '2', name: 'Lever', description: 'Modern recruiting platform with CRM', cost: '$5,000/month', timeline: '6 weeks' },
        { id: '3', name: 'Workable', description: 'All-in-one recruiting software', cost: '$3,500/month', timeline: '1 month' }
      ],
      risks: [
        { id: '1', description: 'Poor candidate experience damaging employer brand', probability: 3, impact: 4, exposure: 12 },
        { id: '2', description: 'Integration failures with existing HRIS', probability: 2, impact: 3, exposure: 6 },
        { id: '3', description: 'Insufficient training leading to low adoption', probability: 4, impact: 3, exposure: 12 },
        { id: '4', description: 'Data privacy compliance violations', probability: 2, impact: 5, exposure: 10 },
        { id: '5', description: 'Resume parsing accuracy issues', probability: 3, impact: 3, exposure: 9 },
        { id: '6', description: 'Mobile application bugs affecting candidates', probability: 2, impact: 3, exposure: 6 },
        { id: '7', description: 'Reporting limitations for hiring metrics', probability: 3, impact: 2, exposure: 6 },
        { id: '8', description: 'Email deliverability problems', probability: 2, impact: 3, exposure: 6 },
        { id: '9', description: 'Workflow automation failures', probability: 2, impact: 4, exposure: 8 },
        { id: '10', description: 'Vendor support quality concerns', probability: 3, impact: 3, exposure: 9 }
      ],
      scores: {
        '1_1': '9', '1_2': '9', '1_3': '9', '1_4': '9', '1_5': '3',
        '2_1': '9', '2_2': '3', '2_3': '3', '2_4': '9', '2_5': '9',
        '3_1': '3', '3_2': '9', '3_3': '3', '3_4': '3', '3_5': '9'
      }
    },
    'marketing': {
      setup: {
        title: 'Select Marketing Automation Platform',
        description: 'Evaluating marketing automation tools to improve lead generation and customer engagement.',
        owner: 'Marketing Team',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Email Capabilities', description: 'Campaign creation and personalization', weight: 30 },
        { id: '2', name: 'Lead Scoring', description: 'Automated lead qualification', weight: 25 },
        { id: '3', name: 'Analytics', description: 'ROI tracking and reporting', weight: 20 },
        { id: '4', name: 'CRM Integration', description: 'Salesforce and HubSpot connectivity', weight: 15 },
        { id: '5', name: 'Ease of Use', description: 'Learning curve and usability', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'Marketo', description: 'Enterprise marketing automation leader', cost: '$2,000/month', timeline: '3 months' },
        { id: '2', name: 'Pardot', description: 'Salesforce native B2B marketing', cost: '$1,250/month', timeline: '2 months' },
        { id: '3', name: 'ActiveCampaign', description: 'Affordable all-in-one platform', cost: '$500/month', timeline: '1 month' }
      ],
      risks: [
        { id: '1', description: 'Complex setup delaying campaign launches', probability: 3, impact: 3, exposure: 9 },
        { id: '2', description: 'Email deliverability issues affecting reach', probability: 2, impact: 4, exposure: 8 },
        { id: '3', description: 'Insufficient ROI from automation investment', probability: 3, impact: 4, exposure: 12 },
        { id: '4', description: 'Lead scoring model inaccuracy', probability: 3, impact: 3, exposure: 9 },
        { id: '5', description: 'CRM sync failures losing data', probability: 2, impact: 4, exposure: 8 },
        { id: '6', description: 'Template design limitations', probability: 2, impact: 2, exposure: 4 },
        { id: '7', description: 'Spam filter blocking campaigns', probability: 3, impact: 4, exposure: 12 },
        { id: '8', description: 'Analytics dashboard complexity', probability: 2, impact: 2, exposure: 4 },
        { id: '9', description: 'API rate limits affecting integrations', probability: 2, impact: 3, exposure: 6 },
        { id: '10', description: 'User permission management issues', probability: 2, impact: 2, exposure: 4 }
      ],
      scores: {
        '1_1': '9', '1_2': '9', '1_3': '9', '1_4': '9', '1_5': '3',
        '2_1': '9', '2_2': '9', '2_3': '3', '2_4': '9', '2_5': '3',
        '3_1': '3', '3_2': '3', '3_3': '3', '3_4': '3', '3_5': '9'
      }
    },
    'erp': {
      setup: {
        title: 'Select ERP System',
        description: 'Choosing an enterprise resource planning system to integrate finance, HR, and operations.',
        owner: 'Executive Committee',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Functionality', description: 'Breadth of modules and features', weight: 30 },
        { id: '2', name: 'Customization', description: 'Ability to tailor to business needs', weight: 25 },
        { id: '3', name: 'Implementation', description: 'Deployment timeline and complexity', weight: 20 },
        { id: '4', name: 'Total Cost', description: 'License, implementation, and maintenance', weight: 15 },
        { id: '5', name: 'Vendor Stability', description: 'Long-term viability and support', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'SAP S/4HANA', description: 'Industry-leading ERP suite', cost: '$500,000', timeline: '18 months' },
        { id: '2', name: 'Oracle NetSuite', description: 'Cloud-based ERP platform', cost: '$300,000', timeline: '12 months' },
        { id: '3', name: 'Microsoft Dynamics 365', description: 'Integrated business applications', cost: '$250,000', timeline: '9 months' }
      ],
      risks: [
        { id: '1', description: 'Implementation delays exceeding timeline', probability: 4, impact: 5, exposure: 20 },
        { id: '2', description: 'Cost overruns from scope creep', probability: 4, impact: 4, exposure: 16 },
        { id: '3', description: 'User resistance to process changes', probability: 3, impact: 4, exposure: 12 },
        { id: '4', description: 'Data migration errors and data loss', probability: 3, impact: 5, exposure: 15 },
        { id: '5', description: 'Customization complexity increasing costs', probability: 4, impact: 4, exposure: 16 },
        { id: '6', description: 'Integration failures with legacy systems', probability: 3, impact: 4, exposure: 12 },
        { id: '7', description: 'Inadequate training program', probability: 3, impact: 3, exposure: 9 },
        { id: '8', description: 'Performance issues with large datasets', probability: 2, impact: 4, exposure: 8 },
        { id: '9', description: 'Vendor stability and long-term support concerns', probability: 2, impact: 5, exposure: 10 },
        { id: '10', description: 'Change management resistance from departments', probability: 4, impact: 4, exposure: 16 }
      ],
      scores: {
        '1_1': '9', '1_2': '9', '1_3': '0', '1_4': '3', '1_5': '9',
        '2_1': '9', '2_2': '3', '2_3': '3', '2_4': '3', '2_5': '9',
        '3_1': '3', '3_2': '9', '3_3': '9', '3_4': '9', '3_5': '9'
      }
    },
    'security': {
      setup: {
        title: 'Select Cybersecurity Solution',
        description: 'Evaluating endpoint protection platforms to enhance our security posture against threats.',
        owner: 'Security Team',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Threat Detection', description: 'AI-powered threat identification', weight: 30 },
        { id: '2', name: 'Response Time', description: 'Speed of threat remediation', weight: 25 },
        { id: '3', name: 'Coverage', description: 'Endpoints, cloud, and network protection', weight: 20 },
        { id: '4', name: 'Management', description: 'Centralized console and reporting', weight: 15 },
        { id: '5', name: 'Cost', description: 'Per-endpoint licensing fees', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'CrowdStrike Falcon', description: 'Cloud-native endpoint protection', cost: '$8/endpoint/month', timeline: '1 month' },
        { id: '2', name: 'Microsoft Defender', description: 'Integrated Windows security', cost: '$5/endpoint/month', timeline: '2 weeks' },
        { id: '3', name: 'SentinelOne', description: 'Autonomous threat prevention', cost: '$7/endpoint/month', timeline: '3 weeks' }
      ],
      risks: [
        { id: '1', description: 'False positives disrupting operations', probability: 3, impact: 3, exposure: 9 },
        { id: '2', description: 'Performance impact on endpoints', probability: 2, impact: 3, exposure: 6 },
        { id: '3', description: 'Missed threats due to configuration gaps', probability: 2, impact: 5, exposure: 10 },
        { id: '4', description: 'Deployment rollout complications', probability: 3, impact: 3, exposure: 9 },
        { id: '5', description: 'Compatibility issues with existing software', probability: 2, impact: 4, exposure: 8 },
        { id: '6', description: 'Alert fatigue from excessive notifications', probability: 4, impact: 2, exposure: 8 },
        { id: '7', description: 'Insufficient threat intelligence coverage', probability: 2, impact: 4, exposure: 8 },
        { id: '8', description: 'Reporting and compliance gaps', probability: 2, impact: 3, exposure: 6 },
        { id: '9', description: 'Cloud workload protection limitations', probability: 2, impact: 3, exposure: 6 },
        { id: '10', description: 'Incident response automation failures', probability: 2, impact: 4, exposure: 8 }
      ],
      scores: {
        '1_1': '9', '1_2': '9', '1_3': '9', '1_4': '3', '1_5': '3',
        '2_1': '3', '2_2': '3', '2_3': '9', '2_4': '9', '2_5': '9',
        '3_1': '9', '3_2': '9', '3_3': '3', '3_4': '9', '3_5': '3'
      }
    },
    'crm': {
      setup: {
        title: 'Select CRM Platform',
        description: 'Choosing a customer relationship management system to improve sales pipeline and customer service.',
        owner: 'Sales Department',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Sales Features', description: 'Pipeline management and forecasting', weight: 30 },
        { id: '2', name: 'Mobile Access', description: 'iOS and Android applications', weight: 25 },
        { id: '3', name: 'Customization', description: 'Custom fields and workflows', weight: 20 },
        { id: '4', name: 'Reporting', description: 'Dashboards and analytics', weight: 15 },
        { id: '5', name: 'Price', description: 'Per-user monthly cost', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'Salesforce', description: 'Market-leading CRM platform', cost: '$150/user/month', timeline: '2 months' },
        { id: '2', name: 'HubSpot CRM', description: 'Free with paid upgrades', cost: '$50/user/month', timeline: '1 month' },
        { id: '3', name: 'Zoho CRM', description: 'Affordable feature-rich option', cost: '$40/user/month', timeline: '3 weeks' }
      ],
      risks: [
        { id: '1', description: 'Data quality issues from migration', probability: 3, impact: 4, exposure: 12 },
        { id: '2', description: 'Low user adoption affecting ROI', probability: 4, impact: 4, exposure: 16 },
        { id: '3', description: 'Customization complexity increasing costs', probability: 3, impact: 3, exposure: 9 },
        { id: '4', description: 'Integration failures with marketing tools', probability: 2, impact: 3, exposure: 6 },
        { id: '5', description: 'Mobile app performance issues', probability: 2, impact: 3, exposure: 6 },
        { id: '6', description: 'Email sync problems', probability: 3, impact: 2, exposure: 6 },
        { id: '7', description: 'Reporting limitations for sales metrics', probability: 2, impact: 3, exposure: 6 },
        { id: '8', description: 'Workflow automation bugs', probability: 2, impact: 3, exposure: 6 },
        { id: '9', description: 'Storage limits affecting attachments', probability: 2, impact: 2, exposure: 4 },
        { id: '10', description: 'API rate limiting impacting integrations', probability: 2, impact: 3, exposure: 6 }
      ],
      scores: {
        '1_1': '9', '1_2': '9', '1_3': '9', '1_4': '9', '1_5': '1',
        '2_1': '3', '2_2': '9', '2_3': '3', '2_4': '3', '2_5': '9',
        '3_1': '3', '3_2': '3', '3_3': '9', '3_4': '3', '3_5': '9'
      }
    },
    'equipment': {
      setup: {
        title: 'Select Manufacturing Equipment',
        description: 'Evaluating production machinery to increase capacity and improve quality control.',
        owner: 'Production Manager',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Production Capacity', description: 'Units per hour output', weight: 30 },
        { id: '2', name: 'Quality Control', description: 'Defect rate and precision', weight: 25 },
        { id: '3', name: 'Maintenance', description: 'Downtime and service requirements', weight: 20 },
        { id: '4', name: 'Energy Efficiency', description: 'Power consumption and sustainability', weight: 15 },
        { id: '5', name: 'Initial Cost', description: 'Purchase and installation expenses', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'Model A-500', description: 'High-speed automated system', cost: '$250,000', timeline: '6 months' },
        { id: '2', name: 'Model B-300', description: 'Balanced performance and cost', cost: '$150,000', timeline: '4 months' },
        { id: '3', name: 'Model C-200', description: 'Budget-friendly option', cost: '$100,000', timeline: '2 months' }
      ],
      risks: [
        { id: '1', description: 'Installation delays affecting production', probability: 3, impact: 4, exposure: 12 },
        { id: '2', description: 'Higher than expected maintenance costs', probability: 2, impact: 3, exposure: 6 },
        { id: '3', description: 'Operator training requirements', probability: 4, impact: 2, exposure: 8 },
        { id: '4', description: 'Equipment compatibility with existing systems', probability: 2, impact: 4, exposure: 8 },
        { id: '5', description: 'Parts availability and lead times', probability: 3, impact: 3, exposure: 9 },
        { id: '6', description: 'Quality control calibration issues', probability: 2, impact: 4, exposure: 8 },
        { id: '7', description: 'Power consumption exceeding estimates', probability: 2, impact: 2, exposure: 4 },
        { id: '8', description: 'Safety compliance requirements', probability: 2, impact: 4, exposure: 8 },
        { id: '9', description: 'Vendor support response time', probability: 3, impact: 3, exposure: 9 },
        { id: '10', description: 'Technology obsolescence concerns', probability: 2, impact: 3, exposure: 6 }
      ],
      scores: {
        '1_1': '9', '1_2': '9', '1_3': '3', '1_4': '9', '1_5': '0',
        '2_1': '3', '2_2': '3', '2_3': '9', '2_4': '3', '2_5': '3',
        '3_1': '1', '3_2': '1', '3_3': '9', '3_4': '1', '3_5': '9'
      }
    },
    'training': {
      setup: {
        title: 'Select Learning Management System',
        description: 'Choosing an LMS platform to deliver employee training and track professional development.',
        owner: 'Learning & Development',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Content Library', description: 'Pre-built courses and resources', weight: 30 },
        { id: '2', name: 'User Experience', description: 'Interface and mobile accessibility', weight: 25 },
        { id: '3', name: 'Tracking', description: 'Progress monitoring and compliance', weight: 20 },
        { id: '4', name: 'Integration', description: 'HRIS and SSO connectivity', weight: 15 },
        { id: '5', name: 'Cost', description: 'Per-learner pricing model', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'Cornerstone', description: 'Enterprise talent management suite', cost: '$15/user/month', timeline: '3 months' },
        { id: '2', name: 'Docebo', description: 'AI-powered learning platform', cost: '$12/user/month', timeline: '2 months' },
        { id: '3', name: 'TalentLMS', description: 'Easy-to-use cloud LMS', cost: '$8/user/month', timeline: '1 month' }
      ],
      risks: [
        { id: '1', description: 'Low engagement with training content', probability: 4, impact: 3, exposure: 12 },
        { id: '2', description: 'Content migration challenges', probability: 2, impact: 2, exposure: 4 },
        { id: '3', description: 'Compliance reporting gaps', probability: 2, impact: 4, exposure: 8 },
        { id: '4', description: 'Mobile learning experience limitations', probability: 3, impact: 3, exposure: 9 },
        { id: '5', description: 'Integration issues with HRIS', probability: 2, impact: 3, exposure: 6 },
        { id: '6', description: 'Course authoring tool complexity', probability: 3, impact: 2, exposure: 6 },
        { id: '7', description: 'Video streaming performance problems', probability: 2, impact: 3, exposure: 6 },
        { id: '8', description: 'Certification tracking inaccuracies', probability: 2, impact: 4, exposure: 8 },
        { id: '9', description: 'User interface not intuitive', probability: 3, impact: 2, exposure: 6 },
        { id: '10', description: 'Analytics and reporting limitations', probability: 2, impact: 3, exposure: 6 }
      ],
      scores: {
        '1_1': '9', '1_2': '3', '1_3': '9', '1_4': '9', '1_5': '3',
        '2_1': '3', '2_2': '9', '2_3': '9', '2_4': '3', '2_5': '3',
        '3_1': '3', '3_2': '9', '3_3': '3', '3_4': '3', '3_5': '9'
      }
    },
    'collaboration': {
      setup: {
        title: 'Select Team Collaboration Tool',
        description: 'Evaluating communication platforms to improve remote team collaboration and productivity.',
        owner: 'IT & Operations',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Messaging', description: 'Chat, channels, and direct messages', weight: 30 },
        { id: '2', name: 'Video Conferencing', description: 'Meeting quality and capacity', weight: 25 },
        { id: '3', name: 'File Sharing', description: 'Document collaboration features', weight: 20 },
        { id: '4', name: 'Integrations', description: 'Third-party app connectivity', weight: 15 },
        { id: '5', name: 'Security', description: 'Encryption and compliance', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'Microsoft Teams', description: 'Office 365 integrated platform', cost: '$12/user/month', timeline: '1 month' },
        { id: '2', name: 'Slack', description: 'Popular team messaging app', cost: '$8/user/month', timeline: '2 weeks' },
        { id: '3', name: 'Zoom', description: 'Video-first collaboration tool', cost: '$15/user/month', timeline: '2 weeks' }
      ],
      risks: [
        { id: '1', description: 'Information overload from notifications', probability: 4, impact: 2, exposure: 8 },
        { id: '2', description: 'Security breaches from external sharing', probability: 2, impact: 5, exposure: 10 },
        { id: '3', description: 'Reduced face-to-face communication', probability: 3, impact: 3, exposure: 9 },
        { id: '4', description: 'Video call quality and reliability issues', probability: 3, impact: 3, exposure: 9 },
        { id: '5', description: 'File storage limits and costs', probability: 2, impact: 2, exposure: 4 },
        { id: '6', description: 'Integration complexity with other tools', probability: 2, impact: 3, exposure: 6 },
        { id: '7', description: 'User adoption and training challenges', probability: 3, impact: 3, exposure: 9 },
        { id: '8', description: 'Mobile app feature limitations', probability: 2, impact: 2, exposure: 4 },
        { id: '9', description: 'Search functionality inadequate', probability: 2, impact: 2, exposure: 4 },
        { id: '10', description: 'Compliance and data retention issues', probability: 2, impact: 4, exposure: 8 }
      ],
      scores: {
        '1_1': '9', '1_2': '9', '1_3': '9', '1_4': '9', '1_5': '9',
        '2_1': '9', '2_2': '3', '2_3': '3', '2_4': '9', '2_5': '3',
        '3_1': '3', '3_2': '9', '3_3': '3', '3_4': '3', '3_5': '3'
      }
    },
    'supplier': {
      setup: {
        title: 'Select Raw Material Supplier',
        description: 'Choosing a primary supplier for manufacturing raw materials with focus on quality, reliability, and cost.',
        owner: 'Procurement Team',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Quality Standards', description: 'Material quality and consistency', weight: 30 },
        { id: '2', name: 'Delivery Reliability', description: 'On-time delivery track record', weight: 25 },
        { id: '3', name: 'Pricing', description: 'Cost per unit and payment terms', weight: 20 },
        { id: '4', name: 'Capacity', description: 'Ability to scale with demand', weight: 15 },
        { id: '5', name: 'Sustainability', description: 'Environmental and ethical practices', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'Global Materials Inc', description: 'International supplier with ISO certification', cost: '$45/unit', timeline: '30 days lead time' },
        { id: '2', name: 'Regional Supply Co', description: 'Local supplier with fast delivery', cost: '$52/unit', timeline: '10 days lead time' },
        { id: '3', name: 'EcoSource Partners', description: 'Sustainable materials specialist', cost: '$48/unit', timeline: '20 days lead time' }
      ],
      risks: [
        { id: '1', description: 'Supply chain disruptions from geopolitical issues', probability: 3, impact: 5, exposure: 15 },
        { id: '2', description: 'Quality inconsistencies affecting production', probability: 2, impact: 4, exposure: 8 },
        { id: '3', description: 'Price volatility in raw material markets', probability: 4, impact: 3, exposure: 12 },
        { id: '4', description: 'Delivery delays impacting production schedule', probability: 3, impact: 4, exposure: 12 },
        { id: '5', description: 'Minimum order quantity constraints', probability: 2, impact: 3, exposure: 6 },
        { id: '6', description: 'Currency exchange rate fluctuations', probability: 3, impact: 3, exposure: 9 },
        { id: '7', description: 'Supplier financial instability', probability: 2, impact: 5, exposure: 10 },
        { id: '8', description: 'Environmental compliance violations', probability: 2, impact: 4, exposure: 8 },
        { id: '9', description: 'Communication and language barriers', probability: 2, impact: 2, exposure: 4 },
        { id: '10', description: 'Intellectual property concerns', probability: 1, impact: 5, exposure: 5 }
      ],
      scores: {
        '1_1': '9', '1_2': '3', '1_3': '9', '1_4': '9', '1_5': '3',
        '2_1': '3', '2_2': '9', '2_3': '3', '2_4': '3', '2_5': '3',
        '3_1': '9', '3_2': '3', '3_3': '3', '3_4': '3', '3_5': '9'
      }
    },
    'insurance': {
      setup: {
        title: 'Select Business Insurance Provider',
        description: 'Evaluating insurance carriers for comprehensive business coverage including liability, property, and cyber insurance.',
        owner: 'Risk Management',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Coverage Breadth', description: 'Range of policies and protection limits', weight: 30 },
        { id: '2', name: 'Claims Process', description: 'Ease and speed of claim settlement', weight: 25 },
        { id: '3', name: 'Premium Cost', description: 'Annual premium and deductibles', weight: 20 },
        { id: '4', name: 'Financial Stability', description: 'Carrier rating and solvency', weight: 15 },
        { id: '5', name: 'Customer Service', description: 'Support and account management', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'National Insurance Group', description: 'Large carrier with comprehensive coverage', cost: '$85,000/year', timeline: 'Immediate' },
        { id: '2', name: 'Business Shield Partners', description: 'Specialized SMB insurance provider', cost: '$72,000/year', timeline: '2 weeks' },
        { id: '3', name: 'Premier Coverage LLC', description: 'Premium service with low deductibles', cost: '$95,000/year', timeline: '1 week' }
      ],
      risks: [
        { id: '1', description: 'Coverage gaps leaving business exposed', probability: 2, impact: 5, exposure: 10 },
        { id: '2', description: 'Premium increases at renewal', probability: 4, impact: 3, exposure: 12 },
        { id: '3', description: 'Slow claims processing during incidents', probability: 3, impact: 4, exposure: 12 },
        { id: '4', description: 'Policy exclusions not fully understood', probability: 3, impact: 4, exposure: 12 },
        { id: '5', description: 'Carrier financial rating downgrade', probability: 2, impact: 4, exposure: 8 },
        { id: '6', description: 'Cyber insurance coverage limitations', probability: 3, impact: 5, exposure: 15 },
        { id: '7', description: 'Deductible amounts too high', probability: 2, impact: 3, exposure: 6 },
        { id: '8', description: 'Policy renewal complications', probability: 2, impact: 3, exposure: 6 },
        { id: '9', description: 'Inadequate business interruption coverage', probability: 2, impact: 4, exposure: 8 },
        { id: '10', description: 'Claims denial due to technicalities', probability: 2, impact: 5, exposure: 10 }
      ],
      scores: {
        '1_1': '9', '1_2': '3', '1_3': '3', '1_4': '9', '1_5': '3',
        '2_1': '3', '2_2': '9', '2_3': '9', '2_4': '3', '2_5': '9',
        '3_1': '9', '3_2': '9', '3_3': '1', '3_4': '9', '3_5': '9'
      }
    },
    'vehicle': {
      setup: {
        title: 'Select Company Fleet Vehicles',
        description: 'Choosing vehicles for sales team fleet considering fuel efficiency, maintenance costs, and brand image.',
        owner: 'Fleet Manager',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Fuel Efficiency', description: 'Miles per gallon and operating costs', weight: 30 },
        { id: '2', name: 'Reliability', description: 'Maintenance frequency and warranty', weight: 25 },
        { id: '3', name: 'Purchase Price', description: 'Initial acquisition cost', weight: 20 },
        { id: '4', name: 'Professional Image', description: 'Brand perception and appearance', weight: 15 },
        { id: '5', name: 'Safety Features', description: 'Advanced safety technology', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'Toyota Camry Hybrid', description: 'Reliable hybrid sedan with excellent MPG', cost: '$28,000', timeline: '6 weeks' },
        { id: '2', name: 'Honda Accord', description: 'Popular mid-size sedan with low maintenance', cost: '$26,500', timeline: '4 weeks' },
        { id: '3', name: 'Tesla Model 3', description: 'Electric vehicle with premium image', cost: '$42,000', timeline: '8 weeks' }
      ],
      risks: [
        { id: '1', description: 'Higher than expected maintenance costs', probability: 3, impact: 3, exposure: 9 },
        { id: '2', description: 'Resale value depreciation', probability: 4, impact: 3, exposure: 12 },
        { id: '3', description: 'Charging infrastructure for EVs', probability: 2, impact: 4, exposure: 8 },
        { id: '4', description: 'Fuel price volatility affecting budgets', probability: 3, impact: 3, exposure: 9 },
        { id: '5', description: 'Vehicle availability and delivery delays', probability: 2, impact: 3, exposure: 6 },
        { id: '6', description: 'Insurance premium increases', probability: 3, impact: 2, exposure: 6 },
        { id: '7', description: 'Technology features becoming outdated', probability: 3, impact: 2, exposure: 6 },
        { id: '8', description: 'Driver safety and accident rates', probability: 2, impact: 4, exposure: 8 },
        { id: '9', description: 'Warranty coverage limitations', probability: 2, impact: 2, exposure: 4 },
        { id: '10', description: 'Fleet management system integration', probability: 2, impact: 3, exposure: 6 }
      ],
      scores: {
        '1_1': '9', '1_2': '9', '1_3': '3', '1_4': '3', '1_5': '9',
        '2_1': '3', '2_2': '9', '2_3': '9', '2_4': '3', '2_5': '3',
        '3_1': '9', '3_2': '3', '3_3': '0', '3_4': '9', '3_5': '9'
      }
    },
    'analytics': {
      setup: {
        title: 'Select Business Intelligence Platform',
        description: 'Evaluating BI and analytics tools to enable data-driven decision making across the organization.',
        owner: 'Data Analytics Team',
        team: 'Decision Analysis Team',
        date: new Date().toISOString().split('T')[0],
        methodology: 'Weighted Ranking',
        considerations: 'Evaluated using structured criteria and weighted scoring methodology',
        scoringScale: '1-5'
      },
      criteria: [
        { id: '1', name: 'Visualization', description: 'Dashboard creation and data presentation', weight: 30 },
        { id: '2', name: 'Data Connectivity', description: 'Integration with data sources', weight: 25 },
        { id: '3', name: 'Ease of Use', description: 'Self-service analytics capabilities', weight: 20 },
        { id: '4', name: 'Performance', description: 'Query speed and scalability', weight: 15 },
        { id: '5', name: 'Cost', description: 'Licensing and infrastructure expenses', weight: 10 }
      ],
      alternatives: [
        { id: '1', name: 'Tableau', description: 'Industry-leading visualization platform', cost: '$70/user/month', timeline: '2 months' },
        { id: '2', name: 'Power BI', description: 'Microsoft integrated analytics solution', cost: '$10/user/month', timeline: '1 month' },
        { id: '3', name: 'Looker', description: 'Cloud-native BI with embedded analytics', cost: '$50/user/month', timeline: '6 weeks' }
      ],
      risks: [
        { id: '1', description: 'Data quality issues affecting insights', probability: 4, impact: 4, exposure: 16 },
        { id: '2', description: 'Low user adoption limiting ROI', probability: 3, impact: 4, exposure: 12 },
        { id: '3', description: 'Performance issues with large datasets', probability: 2, impact: 3, exposure: 6 },
        { id: '4', description: 'Data source integration complexity', probability: 3, impact: 4, exposure: 12 },
        { id: '5', description: 'Dashboard design not meeting needs', probability: 3, impact: 3, exposure: 9 },
        { id: '6', description: 'Licensing costs scaling with users', probability: 3, impact: 3, exposure: 9 },
        { id: '7', description: 'Security and data governance concerns', probability: 2, impact: 5, exposure: 10 },
        { id: '8', description: 'Training requirements for advanced features', probability: 3, impact: 3, exposure: 9 },
        { id: '9', description: 'Mobile analytics limitations', probability: 2, impact: 2, exposure: 4 },
        { id: '10', description: 'Refresh rate and real-time data delays', probability: 2, impact: 3, exposure: 6 }
      ],
      scores: {
        '1_1': '9', '1_2': '9', '1_3': '3', '1_4': '9', '1_5': '3',
        '2_1': '3', '2_2': '9', '2_3': '9', '2_4': '3', '2_5': '9',
        '3_1': '9', '3_2': '3', '3_3': '3', '3_4': '9', '3_5': '3'
      }
    }
  });

  const loadSampleData = (datasetKey: string) => {
    const datasets = getSampleDataSets();
    const sampleData = datasets[datasetKey];
    
    if (sampleData) {
      saveData(sampleData);
      setEnabledTabs(['setup', 'criteria', 'alternatives', 'recommendation', 'risks']);
      setActiveTab('setup');
      alert(`Sample data "${sampleData.setup.title}" loaded successfully!`);
    }
  };

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear all data?')) {
      localStorage.removeItem('darApp');
      window.location.reload();
    }
  };

  return (
    <div className="App">
      {/* Header */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
        <div className="container">
          <span className="navbar-brand">
            <i className="bi bi-diagram-3"></i> DAR Decision Analysis
          </span>
          <div className="navbar-nav ms-auto d-flex flex-row align-items-center">
            <div className="dropdown me-2">
              <button 
                className="btn btn-outline-primary btn-sm dropdown-toggle" 
                type="button" 
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <i className="bi bi-database"></i> Load Sample Data
              </button>
              <ul className={`dropdown-menu ${showDropdown ? 'show' : ''}`} style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('office'); setShowDropdown(false); }}>1. Office Location</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('software'); setShowDropdown(false); }}>2. Project Management Software</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('vendor'); setShowDropdown(false); }}>3. Cloud Hosting Vendor</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('hiring'); setShowDropdown(false); }}>4. Recruitment Platform</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('marketing'); setShowDropdown(false); }}>5. Marketing Automation</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('erp'); setShowDropdown(false); }}>6. ERP System</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('security'); setShowDropdown(false); }}>7. Cybersecurity Solution</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('crm'); setShowDropdown(false); }}>8. CRM Platform</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('equipment'); setShowDropdown(false); }}>9. Manufacturing Equipment</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('training'); setShowDropdown(false); }}>10. Learning Management System</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('collaboration'); setShowDropdown(false); }}>11. Team Collaboration Tool</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('supplier'); setShowDropdown(false); }}>12. Raw Material Supplier</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('insurance'); setShowDropdown(false); }}>13. Business Insurance Provider</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('vehicle'); setShowDropdown(false); }}>14. Company Fleet Vehicles</button></li>
                <li><button className="dropdown-item" onClick={() => { loadSampleData('analytics'); setShowDropdown(false); }}>15. Business Intelligence Platform</button></li>
              </ul>
            </div>
            <button className="btn btn-outline-danger btn-sm" onClick={clearAllData}>
              <i className="bi bi-trash"></i> Clear All
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mt-4">
        {/* Tab Navigation */}
        <ul className="nav nav-tabs" role="tablist">
          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === 'setup' ? 'active' : ''}`}
              onClick={() => setActiveTab('setup')}
              type="button"
            >
              <i className="bi bi-gear"></i> Decision Setup
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === 'criteria' ? 'active' : ''} ${!enabledTabs.includes('criteria') ? 'disabled' : ''}`}
              onClick={() => enabledTabs.includes('criteria') && setActiveTab('criteria')}
              type="button"
              disabled={!enabledTabs.includes('criteria')}
            >
              <i className="bi bi-list-check"></i> Criteria
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === 'alternatives' ? 'active' : ''} ${!enabledTabs.includes('alternatives') ? 'disabled' : ''}`}
              onClick={() => enabledTabs.includes('alternatives') && setActiveTab('alternatives')}
              type="button"
              disabled={!enabledTabs.includes('alternatives')}
            >
              <i className="bi bi-diagram-2"></i> Alternatives
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === 'recommendation' ? 'active' : ''} ${!enabledTabs.includes('recommendation') ? 'disabled' : ''}`}
              onClick={() => enabledTabs.includes('recommendation') && setActiveTab('recommendation')}
              type="button"
              disabled={!enabledTabs.includes('recommendation')}
            >
              <i className="bi bi-trophy"></i> Recommendation
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === 'risks' ? 'active' : ''} ${!enabledTabs.includes('risks') ? 'disabled' : ''}`}
              onClick={() => enabledTabs.includes('risks') && setActiveTab('risks')}
              type="button"
              disabled={!enabledTabs.includes('risks')}
            >
              <i className="bi bi-exclamation-triangle"></i> Risks
            </button>
          </li>
        </ul>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'setup' && <DecisionSetup appData={appData} saveData={saveData} setActiveTab={setActiveTab} />}
          {activeTab === 'criteria' && <Criteria appData={appData} saveData={saveData} setActiveTab={setActiveTab} />}
          {activeTab === 'alternatives' && <Alternatives appData={appData} saveData={saveData} setActiveTab={setActiveTab} />}
          {activeTab === 'risks' && <Risks appData={appData} saveData={saveData} setActiveTab={setActiveTab} />}
          {activeTab === 'recommendation' && <Recommendation appData={appData} saveData={saveData} setActiveTab={setActiveTab} />}
        </div>
      </div>
    </div>
  );
}

export default App;



