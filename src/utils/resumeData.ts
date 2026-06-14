export interface ResumeData {
  experience: {
    title: string;
    company: string;
    location?: string;
    period: string;
    description: string;
    achievements: string[];
  }[];
  education: {
    degree: string;
    school: string;
    period: string;
    concentration?: string;
    minors?: string[];
    details: string[];
  }[];
  skills: {
    category: string;
    items: Array<{
      name: string;
      rating: number; // 1-5 scale
      description?: string;
    }>;
  }[];
  certifications: {
    name: string;
    issuer: string;
    date: string;
  }[];
  volunteer: {
    role: string;
    organization: string;
    location?: string;
    period: string;
    description: string;
    achievements: string[];
  }[];
  leadership: {
    organization: string;
    role: string;
    location?: string;
    period: string;
    description?: string;
    achievements: string[];
  }[];
}

export const resumeData: ResumeData = {
  experience: [
    {
      title: "Data Engineer",
      company: "Cummins Inc.",
      location: "Columbus, IN",
      period: "June 2023 - Present",
      description: "",
      achievements: []
    },
    {
      title: "Digital Engineering Intern",
      company: "Cummins Inc.",
      location: "Columbus, IN",
      period: "May 2024 - August 2024",
      description: "",
      achievements: [
        "Collaborated with global teams and other organizations to gather and analyze requirements and needs.",
        "Designed and generated UI/UX mock-ups for dashboards using Power BI, Canva, and Mural.",
        "Developed diagnostic tools to optimize troubleshooting processes, resulting in significant cost savings.",
        "Drafted procedures and maintained detailed notes to ensure smooth knowledge transfer and continuity."
      ]
    },
    {
      title: "Manager",
      company: "Capriotti's",
      location: "West Lafayette, IN",
      period: "Aug 2020 - May 2022",
      description: "",
      achievements: [
        "Led and mentored team members, enhancing operational efficiency and fostered a collaborative work environment. ",
        "Directed daily team, of 5 or more people, while excelling in a multitasking role as a line chef and manager."
      ]
    }
  ],
  education: [
    {
      degree: "Bachelor of Science in Computer Science",
      school: "Purdue University",
      period: "2021 - 2025",
      concentration: "Security",
      minors: ["Economics", "Global Studies"],
      details: [
        "GPA: 3.54/4.0",
        "Dean's List & Semester Honors: All Years"
      ]
    }
  ],
  skills: [
    {
      category: "Languages & Frameworks & Tools",
      items: [
        { name: "BASH", rating: 4 },
        { name: "C/C++", rating: 4 },
        { name: "Java", rating: 4 },
        { name: "JavaScript", rating: 5 },
        { name: "Python", rating: 5 },
        { name: "R", rating: 2 },
        { name: "SAS", rating: 2 },
        { name: "SQL", rating: 5 },
        { name: "React", rating: 2 },
        { name: "Git", rating: 1 },
        { name: "Lex/Yacc", rating: 1 },
        { name: "MongoDB", rating: 4 },
        { name: "Neo4j", rating: 4 }
      ]
    },
    {
      category: "Data Analysis & Visualization",
      items: [
        { name: "Power BI", rating: 5 },
        { name: "Excel", rating: 5 },
        { name: "Regression Analysis", rating: 1 },
        { name: "Clustering", rating: 1 },
        { name: "Classification", rating: 1 }
      ]
    }
  ],
  certifications: [
    {
      name: "Agile Fundamentals",
      issuer: "Cummins",
      date: "Expected July 2025"
    },
    {
      name: "Six Sigma Yellow Belt",
      issuer: "Cummins",
      date: "Expected July 2025"
    }
  ],
  volunteer: [
    {
      role: "Volunteer",
      organization: "Second Helpings",
      location: "Indianapolis, IN",
      period: "2025 - Present",
      description: "",
      achievements: [
        "Prepare meals and sandwiches in a high-volume hunger relief kitchen by chopping donated ingredients, assembling to-go containers, and supporting daily food distribution to local partner agencies."
      ]
    },
    {
      role: "Community Service Director",
      organization: "Ace Food Pantry",
      location: "West Lafayette, IN",
      period: "2023 - 2024",
      description: "",
      achievements: [
        "Delivered large food donations to students and local families.",
        "Organized and restocked shelves to keep the pantry running smoothly.",
        "Worked with student groups to collect and donate more food."
      ]
    },
    {
      role: "Volunteer",
      organization: "Wright Animal Hospital",
      location: "St.Charles, IL",
      period: "2017 - 2019",
      description: "",
      achievements: [
        "Set up the race track and helped volunteers get ready.",
        "Made sure everything ran smoothly during the event.",
        "Cleaned up after the race and helped participants when needed."
      ]
    }
  ],
  leadership: [
    {
      organization: "Sigma Pi Fraternity",
      role: "Community Service Director, DEI Coordinator, Bylaws Reform Coordinator",
      location: "West Lafayette, IN",
      period: "Aug 2022 – May 2025",
      achievements: [
        "Coordinated a series of community service projects, increasing participation by over 70%",
        "Implemented inclusive practices as DEI Chair to promote inclusivity",
        "Modernized and updated fraternity bylaws to improve organizational structure and efficiency."
      ]
    },
    {
      organization: "Purdue Grant Allocation Board and Equipment Support Grant Board",
      role: "Member",
      location: "West Lafayette, IN",
      period: "Aug 2023 – May 2025",
      achievements: [
        "Collaboratively oversee the distribution of $2 million in SOGA funds and participate in SFAB's advisory for a $1.5+ million budget, aimed at enhancing student projects and campus experiences.",
        "Contribute to the strategic funding of key initiatives, including TEDxPurdueU and Purdue Space Program, reinforcing their potential for broad community impact."
      ]
    },
    {
      organization: "Purdue Model United Nations",
      role: "Public Relations",
      location: "West Lafayette, IN",
      period: "Aug 2023 – May 2024",
      achievements: [
        "Significantly increased member engagement by 60 percent and retention through different communication plans and weekly plans.",
        "Developed an intuitive website and established new social media presence to enhance community interaction."
      ]
    },
    {
      organization: "Purdue Economics Association",
      role: "Member",
      location: "West Lafayette, IN",
      period: "Aug 2021 – May 2024",
      achievements: [
        "Conducted market research, engaged with expert speakers, and analytically evaluated economic theories."
      ]
    }
  ]
};