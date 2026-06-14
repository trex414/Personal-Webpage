import { linkedInPosts, LinkedInPost } from './linkedinPosts';
import { Project, projects } from './projectsData';
import { ResumeData, resumeData } from './resumeData';

export interface PageContent {
  quote: string;
  homeSummary: string;
  aboutSubtitle: string;
  aboutBackground: string[];
  currentlyWorking: {
    professionalTitle: string;
    professionalItems: Array<{ title: string; description: string }>;
    personalTitle: string;
    personalItems: Array<{ title: string; description: string }>;
  };
  contactIntro: string;
  availability: string;
}

export interface SiteAssets {
  profilePhoto: string;
  cumminsLogo: string;
  resumePdf: string;
}

export interface SiteContent {
  pages: PageContent;
  assets: SiteAssets;
  resume: ResumeData;
  projects: Project[];
  linkedInPosts: LinkedInPost[];
}

export const defaultSiteContent: SiteContent = {
  pages: {
    quote: '"There are no secrets to success. It is the result of preparation, hard work, and learning from failure." — Colin Powell',
    homeSummary: "I'm Trey Rosenfeldt, a Computer Science graduate from Purdue University with a focus on Security and a passion for building impactful systems. I'm always eager to learn, grow, and take on challenges that push me to become a better developer and teammate.",
    aboutSubtitle: 'Data engineer with a passion of problem solving and eagerness to learn',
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
    availability: "I'm currently employed at Cummins, but I'm open to discussing new opportunities and freelance projects."
  },
  assets: {
    profilePhoto: '/images/Profilephoto.JPG',
    cumminsLogo: '/images/Cummins-Logo.wine.png',
    resumePdf: '/resume/Trey Rosenfeldt6575.pdf'
  },
  resume: resumeData,
  projects,
  linkedInPosts
};

