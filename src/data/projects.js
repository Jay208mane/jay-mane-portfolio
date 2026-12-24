import talentxImg from '../assets/images/project_talentx_1798102127410.jpg';
import nariShieldImg from '../assets/images/project_nari_shield_1798102130578.jpg';
import undercoverImg from '../assets/images/project_undercover_1798102131568.jpg';
import milkDairyImg from '../assets/images/project_milk_dairy_1798102131463.jpg';
import aiSummarizerImg from '../assets/images/project_ai_summarizer_1798102132762.jpg';

export const PROJECT_FILTERS = ['All', 'Full-Stack', 'Real-Time', 'AI'];

export const PROJECTS = [
  {
    id: 'talentx',
    number: '01',
    title: 'TALENTX',
    displayTitle: 'TalentX',
    subtitle: 'Freelance Marketplace',
    category: 'MCA Project',
    filterGroup: ['Full-Stack', 'AI'],
    description:
      'An MCA project for connecting clients and freelancers, with AI-assisted job descriptions and profile enhancement.',
    tech: ['MongoDB', 'Express.js', 'React', 'Node.js', 'AI Integration'],
    highlights: [
      'Client and freelancer workflows for posting projects and discovering talent.',
      'AI-assisted job description drafting to help clients define clear requirements.',
      'AI-assisted profile enhancement to help freelancers present their skills cleanly.',
      'Built on the MERN stack with modular REST endpoints and responsive UI.',
    ],
    image: talentxImg,
    imageAlt: 'Smoked glass prisms connected by warm amber light beams on dark slate representing TalentX',
    year: '2026',
    repoUrl: null,
  },
  {
    id: 'nari-shield',
    number: '02',
    title: 'NARI-SHIELD',
    displayTitle: 'Nari-Shield',
    subtitle: "Women's Safety Application",
    category: 'Mobile Safety',
    filterGroup: ['Real-Time', 'Full-Stack'],
    description:
      "A women's safety application with GPS-based safety functionality and real-time communication.",
    tech: ['React Native', 'Node.js', 'MongoDB'],
    highlights: [
      'GPS-based location functionality designed for rapid situational awareness.',
      'Real-time communication channel backed by a Node.js server.',
      'MongoDB persistence for user safety contacts and alert records.',
      'Mobile-first interface focused on fast, accessible interaction.',
    ],
    image: nariShieldImg,
    imageAlt: 'Brushed black titanium beacon with concentric golden topographic rings on basalt stone for Nari-Shield',
    year: '2025',
    repoUrl: null,
  },
  {
    id: 'undercover',
    number: '03',
    title: 'UNDERCOVER',
    displayTitle: 'Undercover',
    subtitle: 'Multiplayer Social Deduction Game',
    category: 'Real-Time Game',
    filterGroup: ['Real-Time', 'Full-Stack'],
    description:
      'A multiplayer social deduction game supporting English, Marathi and Hindi.',
    tech: ['React', 'Node.js', 'Socket.IO'],
    highlights: [
      'Live multiplayer game rooms synchronized through Socket.IO events.',
      'Multilingual gameplay supporting English, Marathi, and Hindi.',
      'Interactive turn-based clue, voting, and role reveal experience.',
      'Built with React state transitions and a Node.js real-time backend.',
    ],
    image: undercoverImg,
    imageAlt: 'Carved obsidian and brushed gold geometric chess pieces on a dark slate grid for Undercover',
    year: '2025',
    repoUrl: null,
  },
  {
    id: 'milk-dairy',
    number: '04',
    title: 'MILK DAIRY MANAGEMENT SYSTEM',
    displayTitle: 'Dairy Operations',
    subtitle: 'Digital Dairy Operations Platform',
    category: 'Management System',
    filterGroup: ['Full-Stack'],
    description:
      'A digital dairy management application for managing customer records, milk quantities and rates.',
    tech: ['React', 'Express.js', 'MongoDB'],
    highlights: [
      'Structured customer record management for daily dairy collections.',
      'Accurate tracking of milk quantities and dynamic rate calculations.',
      'Express.js API layer paired with MongoDB for reliable data storage.',
      'Clean React dashboard tailored for straightforward daily operations.',
    ],
    image: milkDairyImg,
    imageAlt: 'Frosted ceramic carafe and brushed brass measuring cylinder on dark stone for Milk Dairy Management System',
    year: '2025',
    repoUrl: null,
  },
  {
    id: 'ai-summarizer',
    number: '05',
    title: 'AI TEXT SUMMARIZATION SYSTEM',
    displayTitle: 'AI Summarizer',
    subtitle: 'Document Summarization & Report Generator',
    category: 'Python & AI',
    filterGroup: ['AI'],
    description:
      'An AI-powered application for summarizing documents and generating structured reports.',
    tech: ['Python', 'Streamlit', 'AI'],
    highlights: [
      'Processes long-form text and documents into concise AI summaries.',
      'Generates structured, readable reports from extracted insights.',
      'Interactive Streamlit web interface built in Python.',
      'Focused on clarity, quick turnaround, and practical document workflows.',
    ],
    image: aiSummarizerImg,
    imageAlt: 'Aligned smoked-glass plates focusing amber light into one sharp beam for AI Text Summarization System',
    year: '2024',
    repoUrl: null,
  },
];
