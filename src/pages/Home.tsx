import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, FileText, GraduationCap } from 'lucide-react';
import LinkedInFeed from '../components/LinkedInFeed';
import SmartImage from '../components/SmartImage';
import { useColorScheme } from '../hooks/useColorScheme';
import { useSiteContent } from '../hooks/useSiteContent';

const Home = () => {
  const { scheme, setScheme } = useColorScheme();
  const { content } = useSiteContent();
  const { resume, pages, projects, assets } = content;
  const currentRole = resume.experience[0] ?? { title: '', company: '' };
  const education = resume.education[0] ?? { degree: '', school: '', period: '' };
  const latestCertifications = resume.certifications.slice(0, 2);
  const professionalItems = pages.currentlyWorking.professionalItems.filter(item => item.title.trim() || item.description.trim());
  const personalItems = pages.currentlyWorking.personalItems.filter(item => item.title.trim() || item.description.trim());
  const hasCurrentWork = professionalItems.length > 0 || personalItems.length > 0;

  const handleCumminsClick = () => {
    if (scheme === 'cummins') {
      setScheme('default');
    } else {
      setScheme('cummins');
    }
  };

  const featuredProjects = projects
    .slice()
    .sort((a, b) => b.ranking - a.ranking)
    .slice(0, 3);

  const topSkills = resume.skills.flatMap(category => 
      category.items
      .filter(skill => skill.rating > 4)
      .map(skill => skill.name)
  );
  const sectionSettings = (id: typeof content.appearance.homeSections[number]['id']) => {
    const index = content.appearance.homeSections.findIndex(section => section.id === id);
    const setting = content.appearance.homeSections[index];
    return { hidden: setting?.visible === false, style: { order: index < 0 ? 99 : index } };
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Quote Section */}
      <section className="pt-24 pb-8 bg-gray-50" {...sectionSettings('quote')}>
        <div className="container mx-auto px-4 md:px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto text-center"
          >
            <blockquote className="text-xl text-gray-800 italic">
              <p className="inline">{pages.quote}</p>
            </blockquote>
          </motion.div>
        </div>
      </section>

      {/* Hero Section with Resume Overview */}
      <section className="py-16 bg-gradient-to-br from-primary-50 to-primary-100" {...sectionSettings('hero')}>
        <div className="container mx-auto px-4 md:px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-6xl mx-auto"
          >
            <div className="grid md:grid-cols-2 gap-8 items-start">
              {/* Left Column: Photo and Education */}
              <div>
                <SmartImage
                  src={assets.profilePhoto} 
                  alt="Professional headshot" 
                  fallbackLabel="Professional portrait"
                  className="rounded-lg w-full md:w-4/4 mx-auto shadow-xl mb-6"
                />
                
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="flex items-center mb-4">
                    <GraduationCap size={24} className="text-primary-600 mr-2" />
                    <h2 className="text-xl font-bold text-gray-900">{pages.homeEducationHeading}</h2>
                  </div>
                  <div>
                    <p className="font-bold text-gray-800">{education.degree}</p>
                    <p className="text-primary-600">{education.school}</p>
                    <p className="text-gray-600 text-sm">{education.period}</p>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Professional Summary */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <h1 className="text-3xl font-black text-gray-900">{content.profile.name}</h1>
                  <p className="mt-1 font-semibold text-primary-700">{content.profile.headline}</p>
                  <p className="text-gray-700">
                    <span className="sr-only">Professional summary: </span>
                    {pages.homeSummary}
                  </p>
                </div>

                {/* Current Position */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="flex items-center mb-1">
                    <h2 className="text-xl font-bold text-gray-900">
                      {pages.homeCurrentPositionHeading}: <span className="ml-1 text-gray-900 font-semibold">{currentRole.title}</span>
                    </h2>
                  </div>
                  <div className="flex items-center">
                    <button
                      onClick={handleCumminsClick}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center hover:bg-gray-100 transition-colors rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                      aria-label="Switch Cummins color theme"
                    >
                      <img 
                        src={assets.cumminsLogo} 
                        alt="Cummins Logo" 
                        className="w-8 h-8 object-contain"
                      />
                    </button>
                    <p className="text-base font-medium leading-tight ml-2 text-[#E31837]">
                      {currentRole.company}
                    </p>
                  </div>
                </div>

                {/* Featured Skills */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">{pages.homeSkillsHeading}</h2>
                  <div className="flex flex-wrap gap-2">
                    {topSkills.map((skill, index) => (
                      <span 
                        key={index}
                        className="bg-primary-50 text-primary-700 text-sm px-3 py-1 rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Latest Certifications */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="flex items-center mb-4">
                    <Award size={24} className="text-primary-600 mr-2" />
                    <h2 className="text-xl font-bold text-gray-900">{pages.homeCertificationsHeading}</h2>
                  </div>
                  <div className="space-y-4">
                    {latestCertifications.map((cert, index) => (
                      <div key={index} className="flex items-start">
                        <div>
                          <p className="font-medium text-gray-900">{cert.name}</p>
                          <p className="text-primary-600 text-sm">{cert.issuer}</p>
                          <p className="text-gray-500 text-sm">{cert.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Resume Link */}
                <Link 
                  to="/resume" 
                  className="inline-flex items-center bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors w-full justify-center"
                >
                  <FileText size={20} className="mr-2" />
                  {pages.homeResumeButton}
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {hasCurrentWork && content.appearance.homeSections.find(section => section.id === 'currentWork')?.visible !== false && (
        <section className="py-16 bg-white" style={sectionSettings('currentWork').style}>
          <div className="container mx-auto px-4 md:px-6">
            <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">{pages.currentWorkHeading}</h2>
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              {professionalItems.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl font-bold text-blue-600 mb-4">{pages.currentlyWorking.professionalTitle}</h3>
                  {professionalItems.map((item, index) => (
                    <div key={index} className="bg-blue-50 p-6 rounded-lg">
                      <h4 className="font-bold text-gray-900 mb-2">{item.title}</h4>
                      <p className="text-gray-700">{item.description}</p>
                    </div>
                  ))}
                </motion.div>
              )}

              {personalItems.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl font-bold text-green-600 mb-4">{pages.currentlyWorking.personalTitle}</h3>
                  {personalItems.map((item, index) => (
                    <div key={index} className="bg-green-50 p-6 rounded-lg">
                      <h4 className="font-bold text-gray-900 mb-2">{item.title}</h4>
                      <p className="text-gray-700">{item.description}</p>
                    </div>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Featured Projects Section */}
      <section className="py-16 bg-gray-50" {...sectionSettings('featuredProjects')}>
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">{pages.featuredProjectsHeading}</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {featuredProjects.map((project, index) => (
              <motion.div 
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-lg overflow-hidden shadow-md"
              >
                <div className="relative h-48 overflow-hidden">
                  <SmartImage
                    src={project.image}
                    alt={project.title}
                    fallbackLabel={`${project.title} preview unavailable`}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {project.tags.map((tag, tagIndex) => (
                      <span 
                        key={tagIndex} 
                        className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{project.title}</h3>
                  <p className="text-gray-600 mb-4">{project.description}</p>
                  <Link 
                    to={`/projects/${project.id}`}
                    className="flex min-h-11 items-center font-medium text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                  >
                    {content.uiText.viewDetails} <ArrowRight size={16} className="ml-1" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* LinkedIn Updates Section */}
      <section className="py-16 bg-white" {...sectionSettings('latestUpdates')}>
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">{pages.latestUpdatesHeading}</h2>
          <div className="relative">
            <LinkedInFeed />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
