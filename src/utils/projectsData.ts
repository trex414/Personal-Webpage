export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  image: string;
  ranking: number;
  year: number;
  challenge: string;
  approach: string[];
  results: string[];
  tools: string[];
  additionalImages?: Array<{
    src: string;
    description: string;
  }>;
  links?: {
    github?: string;
    linkedin?: string;
    live?: string;
  };
  projectPdf?: string;
  lab3?: {
    title: string;
    description: string;
    pdf: string;
  };
  sprint3?: {
    title: string;
    description: string;
    pdf: string;
  };
}

export const projects: Project[] = [
  {
    id: 'food-tracker',
    title: 'Food Tracker Application',
    description: 'A Django-based platform for tracking meals, managing nutrition, and generating reports using ORM and prepared statements.',
    tags: ['Django', 'HTML', 'SQL', 'Data Tracking', 'ORM'],
    image: '/images/projects/MainFeturedFoodtracker.png',
    ranking: 5,
    year: 2024,
    challenge: 'Needed to build a full-stack nutrition tracker from scratch, implementing both backend logic and front-end UI with Django and raw SQL.',
    approach: [
      'Used Django to build views, templates, and models for food tracking',
      'Implemented dynamic HTML templates with filters and date navigation',
      'Used both Django ORM (70%) and prepared statements (30%) for data access',
      'Handled isolation levels: Read Committed, Repeatable Read, Serializable based on user actions',
      'Built pages for main food entry, day planner with macro visualization, and reporting features'
    ],
    results: [
      'Created a fully functional meal tracker with personalized planning',
      'Implemented CSV export and filtering by user, date, and macros',
      'Built a basic user authentication and session handling system',
      'Learned Django and HTML from scratch through hands-on development'
    ],
    tools: ['Django', 'HTML/CSS', 'Chart.js', 'PostgreSQL', 'Python', 'ORM', 'Prepared SQL'],
    additionalImages: [
      {
        src: '/images/projects/SecondPageFoodTracker.png',
        description: 'Detailed meal planning interface allows users to log and categorize their food intake.'
      },
      {
        src: '/images/projects/ThirdPageFoodTracker.png',
        description: 'Analytics page provides insights into nutrition trends and patterns over time.'
      }
    ],
    links: {
      github: 'https://github.com/trex414/Food-Tracker'
    }
  },
  {
    id: 'tanzania-stem',
    title: 'Evolving Technological Minds in Tanzania',
    description: 'Led an international STEM education initiative focused on teaching hardware engineering concepts.',
    tags: ['Education', 'Hardware', 'Teaching', 'Global'],
    image: '/images/projects/Maintanz2.png',
    ranking: 5,
    year: 2023,
    challenge: 'Teachers in Tanzania lacked access to hands-on hardware experience and teaching materials.',
    approach: [
      'Researched and sourced cost-effective computational hardware',
      'Developed four lab modules covering breadboards and circuits',
      'Led hands-on sessions with science teachers in Boma Village'
    ],
    results: [
      'Equipped schools with lasting lab resources',
      'Trained 30+ teachers in basic electronics',
      'Helped build local tech education in rural Tanzania'
    ],
    tools: ['Breadboards', 'Hardware Kits', 'Lesson Planning', 'Cross-cultural Collaboration'],
    projectPdf: '/pdfs/Evolving Technological Minds in Tanzania.pdf',
    lab3: {
      title: 'Lab 3: Binary Calculator',
      description: 'This lab introduces students to binary counting using 555 timers and 4-bit binary counters, providing hands-on experience with digital logic and timing circuits.',
      pdf: '/pdfs/Lab 03 _ Binary Calculator - Trey Rosenfeldt.pdf'
    },
    additionalImages: [
      {
        src: '/images/projects/TanzProj4.jpeg',
        description: 'The photo shows myself explaning a lab to two female teachers.'
      },
      {
        src: '/images/projects/TanzProj5.jpeg',
        description: 'The photo shows myself explaning a lab to two male teachers.'
      },
      {
        src: '/images/projects/TanzProj1.jpeg',
        description: 'Four male teachers looking at the labs and asking about the more complex labs we built for them.'
      },
      {
        src: '/images/projects/TanzProj2.jpeg',
        description: 'The principal and another teacher trying to do the lab with the handout.'
      }
    ]
  },
  {
    id: 'profpocalypse-purdue',
    title: 'Profpocalypse: Purdue Edition',
    description: 'A 2D turn-based RPG set in a dystopian Purdue campus, where players battle evil cyborg professors to graduate and save the university.',
    tags: ['Game Development', 'Godot', 'Scrum', 'Project Management', 'Purdue', 'Agile'],
    image: '/images/projects/profmain1.png',
    ranking: 5,
    year: 2025,
    challenge: 'Our team needed to create a full game from scratch in a short time frame, requiring structured coordination, asset design, and gameplay development across a six-person team.',
    approach: [
      'Served as Scrum Master, managing sprint planning, review, and retrospectives for all three development cycles',
      'Directed individual responsibilities and assisted teammates in their specific code and design',
      'Designed and implemented key gameplay systems including turn-based combat logic and UI elements',
      'Maintained GitHub repo and ensured integration of UI, scene transitions, player stats, and quest logic'
    ],
    results: [
      'Completed a functional prototype featuring movement, NPCs, turn-based battles, quests, and character progression',
      'Created a story line that features quests, side-quests, and free-roam mechanics that will take 10+ hours to complete.',
      'Delivered 3 sprint plans and documented progress and pivot decisions for each phase',
      'Established reusable systems for enemy interaction, item use, and character stat management'
    ],
    tools: ['Godot', 'GDScript', 'GitHub', 'Scrum', 'Agile Planning'],
    additionalImages: [
      {
        src: '/images/projects/prof 1.png',
        description: 'A trivia-based battle encounter between the player and "Prof Doomsmore" in a lecture hall setting. The player must answer Purdue-themed questions correctly to proceed in the turn-based combat. The professor\'s HP bar and trivia question enhance the academic RPG feel.'
      },
      {
        src: '/images/projects/prof 2.png',
        description: 'The quest log and minimap interface, showing active and locked quests including the completed "Prof Doomsmore" main story mission. The scene is set outside near the Purdue Engineering Fountain, blending iconic campus landmarks into the gameplay.'
      },
      {
        src: '/images/projects/prof 3.png',
        description: 'The inventory screen features pixel-style RPG elements, displaying equipped items like potions, pickaxes, and a rare "Sword of Truth." This screen also highlights item stats including crit, miss, and stun chances, reflecting combat depth and RPG progression mechanics.'
      },
      {
        src: '/images/projects/prof 4.png',
        description: 'The in-game smartphone menu that serves as the player\'s central hub. It includes icons for Courses, Quests, Abilities, Calendar, and Achievements, reinforcing the game\'s academic theme while providing functional access to key gameplay systems.'
      }
    ],
    links: {
      github: 'https://github.com/trex414/Profpocalypse-Purdue-Edition'
    },
    projectPdf: '/pdfs/spring25_designdocument_Profpocalypse_ Purdue Edition (2).pdf',
    sprint3: {
      title: 'Sprint 3: Final Development Phase',
      description: 'The final sprint focused on polishing core gameplay mechanics, implementing the battle system, and creating a cohesive game progression. This phase emphasized bug fixes, user feedback implementation, and ensuring a complete game loop.',
      pdf: '/pdfs/Spring25_sprint3planning_Profpocalypse_ Purdue Edition.pdf'
    }
  },
  {
    id: 'gui-lms',
    title: 'Graphical Learning Management System',
    description: 'An enhanced learning management system with GUI panels, account authentication, and synchronized server communication built in Java using Swing components.',
    tags: ['Java', 'Swing', 'Sockets', 'GUI', 'LMS'],
    image: '/images/projects/mainscreencs180.png',
    ranking: 2,
    year: 2022,
    challenge: 'We aimed to transform a terminal-based quiz system (Project 4) into a user-friendly, scalable learning platform with graphical interfaces, secure login, and server-side data handling.',
    approach: [
      'Upgraded Project 4 into a full Java GUI using Swing components and card-based layouts for page transitions',
      'Implemented a server-client architecture with socket programming to handle account login, user validation, and role-specific views',
      'Built dynamic panels for login, registration, teacher dashboards, and student quiz access',
      'Managed quiz creation, editing, submission viewing, and grade calculations via synchronized actions',
      'Ensured persistent data storage through file I/O methods tied to structured user and course models'
    ],
    results: [
      'Delivered a functional client-server LMS application with account-based access and GUI navigation',
      'Enabled real-time quiz taking, editing, and feedback using Java\'s panel system and IO streams',
      'Tested with various role scenarios (teacher/student) for account creation and quiz logic validation'
    ],
    tools: ['Java', 'Swing (JComponent)', 'Sockets', 'BufferedReader/Writer', 'ArrayLists', 'File I/O'],
    additionalImages: [
      {
        src: '/images/projects/Mainfullcs180.png',
        description: 'A composite showcase of a custom-built Java-based Learning Management System (LMS) with a full GUI. This collage highlights key user flows including teacher and student account creation, course and quiz management, sign-in functionality, quiz grading, and performance reporting. The interface, built with Swing, provides a structured educational environment where teachers can assign quizzes and manage courses, while students can participate and receive instant feedback.'
      }
    ],
    links: {
      github: 'https://github.com/trex414/Project5-2022'
    },
    sprint3: {
      title: 'Project 4: Terminal-Based LMS',
      description: 'The original LMS was a terminal-based Java project focusing on quizzes and account logic, which laid the groundwork for the GUI and server-driven structure of Project 5.',
      pdf: 'https://github.com/trex414/Project04'
    }
  }
];