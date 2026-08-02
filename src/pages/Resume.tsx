import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Briefcase, GraduationCap, Award, Code, Heart, FileText, ChevronRight, Users } from 'lucide-react';
import { useSiteContent } from '../hooks/useSiteContent';

const Resume = () => {
  const [activeTab, setActiveTab] = useState('experience');
  const { content } = useSiteContent();
  const { resume, assets, pages, uiText } = content;

  const tabs = [
    { id: 'experience', label: uiText.workExperience, icon: <Briefcase size={18} /> },
    { id: 'education', label: uiText.education, icon: <GraduationCap size={18} /> },
    { id: 'skills', label: uiText.technicalSkills, icon: <Code size={18} /> },
    { id: 'certifications', label: uiText.certifications, icon: <Award size={18} /> },
    { id: 'volunteer', label: uiText.volunteerWork, icon: <Heart size={18} /> },
    { id: 'leadership', label: uiText.leadership, icon: <Users size={18} /> }
  ];

  const handleDownload = () => {
    const resumeUrl = assets.resumePdf;
    const link = document.createElement('a');
    link.href = resumeUrl;
    link.download = 'Trey_Rosenfeldt_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto text-center mb-10"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">{pages.resumeHeading}</h1>
          <p className="text-xl text-gray-600 mb-8">
            {pages.resumeIntro}
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
            <button 
              onClick={handleDownload}
              className="inline-flex min-h-11 items-center justify-center bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-300"
            >
              <Download size={18} className="mr-2" />
              {uiText.downloadResume}
            </button>
            <a 
              href={assets.resumePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors duration-300"
            >
              <FileText size={18} className="mr-2" />
              {uiText.viewResume}
            </a>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="mb-8 min-w-0 max-w-full">
          <div className="border-b border-gray-200">
            <p className="mb-2 text-xs text-gray-500 sm:hidden">Swipe to view all resume sections →</p>
            <nav className="flex max-w-full space-x-3 overflow-x-auto overscroll-x-contain pb-1 sm:space-x-8" aria-label="Resume sections">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={activeTab === tab.id ? 'page' : undefined}
                  className={`flex min-h-11 flex-none items-center whitespace-nowrap border-b-2 px-2 py-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 ${
                    activeTab === tab.id
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          {activeTab === 'experience' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-8"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{uiText.workExperience}</h2>
              
              {resume.experience.map((exp, index) => (
                <div key={index} className="relative pl-8 pb-8 border-l border-gray-200">
                  <div className="absolute -left-2 mt-1 w-4 h-4 rounded-full bg-primary-600"></div>
                  <div>
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-2">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{exp.company}</h3>
                        <div className="flex items-center gap-2">
                          <p className="text-primary-600">{exp.title}</p>
                          {exp.location && (
                            <>
                              <span className="text-gray-400">•</span>
                              <p className="text-gray-600">{exp.location}</p>
                            </>
                          )}
                        </div>
                      </div>
                      <p className="text-gray-600 mt-1 md:mt-0">{exp.period}</p>
                    </div>
                    {exp.description && (
                      <p className="text-gray-700 mb-4">{exp.description}</p>
                    )}
                    {exp.achievements.length > 0 && (
                      <ul className="space-y-2">
                        {exp.achievements.map((achievement, i) => (
                          <li key={i} className="flex items-start text-gray-700">
                            <ChevronRight size={16} className="text-primary-600 mt-1 mr-2 flex-shrink-0" />
                            <span>{achievement}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'education' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-8"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{uiText.education}</h2>
              
              {resume.education.map((edu, index) => (
                <div key={index} className="relative pl-8 pb-8 border-l border-gray-200">
                  <div className="absolute -left-2 mt-1 w-4 h-4 rounded-full bg-primary-600"></div>
                  <div>
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4">
                      <div>
                        <div className="flex items-center mb-2">
                          <GraduationCap size={20} className="text-primary-600 mr-2" />
                          <h3 className="text-xl font-bold text-gray-900">{edu.school}</h3>
                        </div>
                        <p className="text-primary-600 font-medium">{edu.degree}</p>
                        {edu.concentration && (
                          <div className="mt-2 flex items-center">
                            <span className="text-gray-700">Concentration: </span>
                            <span className="ml-2 bg-primary-100 text-primary-800 text-sm font-medium px-2.5 py-0.5 rounded">
                              {edu.concentration}
                            </span>
                          </div>
                        )}
                        {edu.minors && edu.minors.length > 0 && (
                          <div className="mt-2 flex items-center">
                            <span className="text-gray-700">Minors: </span>
                            <div className="ml-2 flex gap-2">
                              {edu.minors.map((minor, i) => (
                                <span key={i} className="bg-gray-100 text-gray-800 text-sm font-medium px-2.5 py-0.5 rounded">
                                  {minor}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <p className="text-gray-600 mt-2 md:mt-0">{edu.period}</p>
                    </div>
                    {edu.details.length > 0 && (
                      <ul className="space-y-2 mt-4">
                        {edu.details.map((detail, i) => (
                          <li key={i} className="flex items-start text-gray-700">
                            <ChevronRight size={16} className="text-primary-600 mt-1 mr-2 flex-shrink-0" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'skills' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{uiText.technicalSkills}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {resume.skills.map((skillCategory, index) => (
                  <div key={index} className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">{skillCategory.category}</h3>
                    <div className="flex flex-wrap gap-2">
                      {skillCategory.items.map((skill, i) => (
                        <span 
                          key={i}
                          className="bg-white text-gray-800 text-sm font-medium px-3 py-1 rounded border border-gray-200"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'certifications' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{uiText.certifications}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {resume.certifications.map((cert, index) => (
                  <div key={index} className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{cert.name}</h3>
                    <p className="text-primary-600 mb-2">{cert.issuer}</p>
                    <p className="text-gray-600 text-sm">Issued: {cert.date}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'volunteer' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{uiText.volunteerWork}</h2>
              
              <div className="space-y-8">
                {resume.volunteer.map((vol, index) => (
                  <div key={index} className="relative pl-8 pb-8 border-l border-gray-200">
                    <div className="absolute -left-2 mt-1 w-4 h-4 rounded-full bg-green-600"></div>
                    <div>
                      <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-2">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{vol.organization}</h3>
                          <div className="flex items-center gap-2">
                            <p className="text-green-600">{vol.role}</p>
                            {vol.location && (
                              <>
                                <span className="text-gray-400">•</span>
                                <p className="text-gray-600">{vol.location}</p>
                              </>
                            )}
                          </div>
                        </div>
                        <p className="text-gray-600 mt-1 md:mt-0">{vol.period}</p>
                      </div>
                      <p className="text-gray-700 mb-4">{vol.description}</p>
                      <ul className="space-y-2">
                        {vol.achievements.map((achievement, i) => (
                          <li key={i} className="flex items-start text-gray-700">
                            <ChevronRight size={16} className="text-green-600 mt-1 mr-2 flex-shrink-0" />
                            <span>{achievement}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'leadership' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{uiText.leadership}</h2>
              
              <div className="space-y-8">
                {resume.leadership.map((item, index) => (
                  <div key={index} className="relative pl-8 pb-8 border-l border-gray-200">
                    <div className="absolute -left-2 mt-1 w-4 h-4 rounded-full bg-yellow-500"></div>
                    <div>
                      <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-2">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{item.organization}</h3>
                          <div className="flex items-center gap-2">
                            <p className="text-yellow-600">{item.role}</p>
                            {item.location && (
                              <>
                                <span className="text-gray-400">•</span>
                                <p className="text-gray-600">{item.location}</p>
                              </>
                            )}
                          </div>
                        </div>
                        <p className="text-gray-600 mt-1 md:mt-0">{item.period}</p>
                      </div>
                      {item.description && (
                        <p className="text-gray-700 mb-2 text-sm">{item.description}</p>
                      )}
                      {item.achievements.length > 0 && (
                        <ul className="space-y-2">
                          {item.achievements.map((achievement, i) => (
                            <li key={i} className="flex items-start text-gray-700">
                              <ChevronRight size={16} className="text-yellow-500 mt-1 mr-2 flex-shrink-0" />
                              <span>{achievement}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Resume;
