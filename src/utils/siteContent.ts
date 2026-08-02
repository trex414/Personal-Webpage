import { linkedInPosts, LinkedInPost } from './linkedinPosts';
import { Project, projects } from './projectsData';
import { ResumeData, resumeData } from './resumeData';

export interface PageContent {
  siteName: string;
  tagline: string;
  quote: string;
  homeEducationHeading: string;
  homeCurrentPositionHeading: string;
  homeSkillsHeading: string;
  homeCertificationsHeading: string;
  homeResumeButton: string;
  currentWorkHeading: string;
  featuredProjectsHeading: string;
  latestUpdatesHeading: string;
  homeSummary: string;
  aboutHeading: string;
  aboutSubtitle: string;
  aboutBackgroundHeading: string;
  aboutCompetenciesHeading: string;
  aboutSkillsHeading: string;
  projectsHeading: string;
  projectsIntro: string;
  resumeHeading: string;
  resumeIntro: string;
  contactHeading: string;
  aboutBackground: string[];
  currentlyWorking: {
    professionalTitle: string;
    professionalItems: Array<{ title: string; description: string }>;
    personalTitle: string;
    personalItems: Array<{ title: string; description: string }>;
  };
  contactIntro: string;
  availability: string;
  aboutCompetencies: Array<{ title: string; description: string }>;
}

export interface ProfileContent {
  name: string;
  headline: string;
  email: string;
  linkedin: string;
  github: string;
}

export interface SiteAssets {
  profilePhoto: string;
  cumminsLogo: string;
  resumePdf: string;
}

export type HomeSectionId = 'quote' | 'hero' | 'currentWork' | 'featuredProjects' | 'latestUpdates';
export type SiteTheme = 'default' | 'purdue' | 'cummins' | 'dark';
export type CorePageId = 'home' | 'about' | 'projects' | 'resume' | 'contact';

export interface NavigationItem {
  id: 'home' | 'about' | 'projects' | 'resume' | 'contact';
  label: string;
  path: string;
  visible: boolean;
}

export interface AppearanceSettings {
  defaultTheme: SiteTheme;
  allowThemeToggle: boolean;
  primaryColor: string;
  primaryDarkColor: string;
  homeSections: Array<{
    id: HomeSectionId;
    visible: boolean;
  }>;
}

export interface SeoSettings {
  title: string;
  description: string;
  socialImage: string;
  canonicalPath: string;
  noIndex: boolean;
}

export interface SiteSeoSettings {
  defaultTitle: string;
  defaultDescription: string;
  defaultSocialImage: string;
  pages: Record<CorePageId, SeoSettings>;
}

interface SectionBase {
  id: string;
  visible: boolean;
}

export type CustomSection =
  | (SectionBase & {
      type: 'richText';
      heading: string;
      body: string;
    })
  | (SectionBase & {
      type: 'image';
      heading: string;
      src: string;
      alt: string;
      caption: string;
    })
  | (SectionBase & {
      type: 'gallery';
      heading: string;
      items: Array<{ src: string; alt: string; caption: string }>;
    })
  | (SectionBase & {
      type: 'cards';
      heading: string;
      items: Array<{ title: string; body: string; label: string; url: string }>;
    })
  | (SectionBase & {
      type: 'stats';
      heading: string;
      items: Array<{ value: string; label: string }>;
    })
  | (SectionBase & {
      type: 'cta';
      heading: string;
      body: string;
      label: string;
      url: string;
    });

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  navigationLabel: string;
  showInNavigation: boolean;
  navigationOrder: number;
  published: boolean;
  seo: SeoSettings;
  sections: CustomSection[];
}

export interface SiteContent {
  schemaVersion: number;
  profile: ProfileContent;
  pages: PageContent;
  assets: SiteAssets;
  navigation: NavigationItem[];
  appearance: AppearanceSettings;
  seo: SiteSeoSettings;
  customSections: Record<CorePageId, CustomSection[]>;
  customPages: CustomPage[];
  uiText: {
    viewDetails: string;
    downloadResume: string;
    viewResume: string;
    workExperience: string;
    education: string;
    technicalSkills: string;
    certifications: string;
    volunteerWork: string;
    leadership: string;
    contactInformation: string;
    emailLabel: string;
    phoneLabel: string;
    phoneValue: string;
    linkedinLabel: string;
    availabilityLabel: string;
    sendMessage: string;
    overview: string;
    challenge: string;
    approach: string;
    results: string;
    projectScreenshots: string;
    projectLinks: string;
    footerCopyrightSuffix: string;
  };
  resume: ResumeData;
  projects: Project[];
  linkedInPosts: LinkedInPost[];
}

export const defaultSiteContent: SiteContent = {
  schemaVersion: 4,
  profile: {
    name: 'Trey Rosenfeldt',
    headline: 'Incoming Data Engineer at Cummins | Purdue CS Graduate',
    email: 'treyrosenfeldt@gmail.com',
    linkedin: 'http://www.linkedin.com/in/trey-rosenfeldt',
    github: 'https://github.com/trex414'
  },
  pages: {
    siteName: 'Trey Rosenfeldt',
    tagline: 'Incoming Data Engineer at Cummins | Purdue CS Graduate',
    quote: '"There are no secrets to success. It is the result of preparation, hard work, and learning from failure." — Colin Powell',
    homeEducationHeading: 'Education',
    homeCurrentPositionHeading: 'Current Position',
    homeSkillsHeading: 'Featured Skills',
    homeCertificationsHeading: 'Latest Certifications',
    homeResumeButton: 'View Full Resume',
    currentWorkHeading: 'Currently Working On',
    featuredProjectsHeading: 'Featured Projects',
    latestUpdatesHeading: 'Latest Updates',
    homeSummary: "I'm Trey Rosenfeldt, a Computer Science graduate from Purdue University with a focus on Security and a passion for building impactful systems. I'm always eager to learn, grow, and take on challenges that push me to become a better developer and teammate.",
    aboutHeading: 'About Me',
    aboutSubtitle: 'Data engineer with a passion of problem solving and eagerness to learn',
    aboutBackgroundHeading: 'My Background',
    aboutCompetenciesHeading: 'Core Competencies',
    aboutSkillsHeading: 'Technical Skills',
    projectsHeading: 'My Projects',
    projectsIntro: 'A collection of data analysis and visualization projects that showcase my skills and expertise',
    resumeHeading: 'Resume',
    resumeIntro: 'My professional experience, education, and qualifications',
    contactHeading: 'Get In Touch',
    aboutBackground: [
      "I'm Trey Rosenfeldt, a Computer Science graduate from Purdue University with a concentration in Security and minors in Economics and Global Studies. I'm passionate about solving complex problems and building systems that make a difference—from developing cryptographic protocols and backend infrastructure to leading STEM education efforts abroad.",
      "Whether it was building a multi-threaded HTTP server, creating a Unix shell in C, or collaborating on privacy tools for the Tor network, I've always enjoyed diving deep into the technical details. I've also had the chance to apply my skills in real-world settings—through an internship at Cummins Inc. and a hands-on teaching project in Tanzania.",
      "Outside of tech, I stay involved in leadership and service, serving on campus funding boards, and volunteering. I'm excited to start my full-time role at Cummins and keep learning, building, and growing."
    ],
    currentlyWorking: {
      professionalTitle: 'At Cummins',
      professionalItems: [
        {
          title: 'To be announced',
          description: '...'
        }
      ],
      personalTitle: 'Personal Projects',
      personalItems: [
        {
          title: 'Clear Financials',
          description: 'Building a financial breakdown website that helps users organize their monthly income into needs, wants, and savings goals. The platform features dynamic sliders and real-time feedback to guide budgeting decisions.'
        },
        {
          title: 'AI-Powered Travel Planner',
          description: 'Designing an AI + API solution that builds personalized vacation plans—suggesting hotels, daily itineraries, and deals—based on user preferences and budget. The tool aims to simplify planning and maximize travel value.'
        }
      ]
    },
    contactIntro: 'Have a question or want to work together? Feel free to reach out!',
    availability: "I'm currently employed at Cummins, but I'm open to discussing new opportunities and freelance projects.",
    aboutCompetencies: [
      { title: 'Backend & Systems Development', description: 'C, multithreading, Unix/Linux environments, HTTP servers, and custom shell tools' },
      { title: 'Security & Cryptography', description: 'Built privacy-focused tools and cryptographic protocols for decentralized systems' },
      { title: 'Data & Visualization', description: 'Experience in SQL, Python, Power BI, and presenting insights through clear visuals' },
      { title: 'Leadership & Collaboration', description: "Led global and local teams—from Tanzania's classrooms to Cummins' digital tools" },
      { title: 'Continuous Learning', description: 'Motivated by hands-on challenges and always eager to grow my technical toolkit' }
    ]
  },
  assets: {
    profilePhoto: '/images/Profilephoto.JPG',
    cumminsLogo: '/images/Cummins-Logo.wine.png',
    resumePdf: '/resume/Trey Rosenfeldt6575.pdf'
  },
  navigation: [
    { id: 'home', label: 'Home', path: '/', visible: true },
    { id: 'about', label: 'About', path: '/about', visible: true },
    { id: 'projects', label: 'Projects', path: '/projects', visible: true },
    { id: 'resume', label: 'Resume', path: '/resume', visible: true },
    { id: 'contact', label: 'Contact', path: '/contact', visible: true }
  ],
  appearance: {
    defaultTheme: 'purdue',
    allowThemeToggle: true,
    primaryColor: '#9D740B',
    primaryDarkColor: '#745808',
    homeSections: [
      { id: 'quote', visible: true },
      { id: 'hero', visible: true },
      { id: 'currentWork', visible: true },
      { id: 'featuredProjects', visible: true },
      { id: 'latestUpdates', visible: true }
    ]
  },
  seo: {
    defaultTitle: 'Trey Rosenfeldt | Data Engineer',
    defaultDescription: 'Professional portfolio of Trey Rosenfeldt, Data Engineer at Cummins specializing in data engineering and analytics.',
    defaultSocialImage: '/og.png',
    pages: {
      home: {
        title: 'Trey Rosenfeldt | Data Engineer',
        description: 'Portfolio of Trey Rosenfeldt, a Purdue Computer Science graduate and Data Engineer at Cummins.',
        socialImage: '/og.png',
        canonicalPath: '/',
        noIndex: false
      },
      about: {
        title: 'About | Trey Rosenfeldt',
        description: 'Learn about Trey Rosenfeldt’s background, technical skills, leadership, and global experience.',
        socialImage: '/og.png',
        canonicalPath: '/about',
        noIndex: false
      },
      projects: {
        title: 'Projects | Trey Rosenfeldt',
        description: 'Explore software, data, security, education, and game-development projects by Trey Rosenfeldt.',
        socialImage: '/og.png',
        canonicalPath: '/projects',
        noIndex: false
      },
      resume: {
        title: 'Resume | Trey Rosenfeldt',
        description: 'View Trey Rosenfeldt’s experience, education, technical skills, certifications, and leadership.',
        socialImage: '/og.png',
        canonicalPath: '/resume',
        noIndex: false
      },
      contact: {
        title: 'Contact | Trey Rosenfeldt',
        description: 'Contact Trey Rosenfeldt about data engineering, software projects, and professional opportunities.',
        socialImage: '/og.png',
        canonicalPath: '/contact',
        noIndex: false
      }
    }
  },
  customSections: {
    home: [],
    about: [],
    projects: [],
    resume: [],
    contact: []
  },
  customPages: [],
  uiText: {
    viewDetails: 'View Details',
    downloadResume: 'Download Resume',
    viewResume: 'View Resume',
    workExperience: 'Work Experience',
    education: 'Education',
    technicalSkills: 'Technical Skills',
    certifications: 'Certifications',
    volunteerWork: 'Volunteer Work',
    leadership: 'Leadership & Involvement',
    contactInformation: 'Contact Information',
    emailLabel: 'Email',
    phoneLabel: 'Phone',
    phoneValue: 'Available upon request',
    linkedinLabel: 'LinkedIn',
    availabilityLabel: 'Availability',
    sendMessage: 'Send Me a Message',
    overview: 'Overview',
    challenge: 'Challenge',
    approach: 'Approach',
    results: 'Results',
    projectScreenshots: 'Project Screenshots',
    projectLinks: 'Project Links',
    footerCopyrightSuffix: 'All rights reserved.'
  },
  resume: resumeData,
  projects,
  linkedInPosts
};

export const normalizeSiteContent = (remote?: Partial<SiteContent> | null): SiteContent => ({
  ...defaultSiteContent,
  ...remote,
  schemaVersion: 4,
  profile: { ...defaultSiteContent.profile, ...remote?.profile },
  pages: {
    ...defaultSiteContent.pages,
    ...remote?.pages,
    currentlyWorking: {
      ...defaultSiteContent.pages.currentlyWorking,
      ...remote?.pages?.currentlyWorking,
      professionalItems:
        remote?.pages?.currentlyWorking?.professionalItems ??
        defaultSiteContent.pages.currentlyWorking.professionalItems,
      personalItems:
        remote?.pages?.currentlyWorking?.personalItems ??
        defaultSiteContent.pages.currentlyWorking.personalItems
    }
  },
  assets: { ...defaultSiteContent.assets, ...remote?.assets },
  navigation: remote?.navigation ?? defaultSiteContent.navigation,
  appearance: {
    ...defaultSiteContent.appearance,
    ...remote?.appearance,
    homeSections: remote?.appearance?.homeSections ?? defaultSiteContent.appearance.homeSections
  },
  seo: {
    ...defaultSiteContent.seo,
    ...remote?.seo,
    pages: {
      home: { ...defaultSiteContent.seo.pages.home, ...remote?.seo?.pages?.home },
      about: { ...defaultSiteContent.seo.pages.about, ...remote?.seo?.pages?.about },
      projects: { ...defaultSiteContent.seo.pages.projects, ...remote?.seo?.pages?.projects },
      resume: { ...defaultSiteContent.seo.pages.resume, ...remote?.seo?.pages?.resume },
      contact: { ...defaultSiteContent.seo.pages.contact, ...remote?.seo?.pages?.contact }
    }
  },
  customSections: {
    ...defaultSiteContent.customSections,
    ...remote?.customSections
  },
  customPages: remote?.customPages ?? defaultSiteContent.customPages,
  uiText: { ...defaultSiteContent.uiText, ...remote?.uiText },
  resume: remote?.resume ?? defaultSiteContent.resume,
  projects: remote?.projects ?? defaultSiteContent.projects,
  linkedInPosts: remote?.linkedInPosts ?? defaultSiteContent.linkedInPosts
});
