import { motion } from 'framer-motion';
import { BarChart2, BookOpen, Brain, Code, GraduationCap, ShieldCheck, Star, Users } from 'lucide-react';
import { useSiteContent } from '../hooks/useSiteContent';

const About = () => {
  const { content } = useSiteContent();
  const { pages, resume } = content;

  // Group skills by rating level and limit to 6 per category
  const skillLevels = {
    advanced: resume.skills
      .flatMap(category => category.items)
      .filter(skill => skill.rating === 5)
      .slice(0, 6),
    proficient: resume.skills
      .flatMap(category => category.items)
      .filter(skill => skill.rating === 4)
      .slice(0, 6),
    learning: resume.skills
      .flatMap(category => category.items)
      .filter(skill => skill.rating <= 3)
      .slice(0, 6)
  };

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">{pages.aboutHeading}</h1>
          <p className="text-xl text-gray-600">
            {pages.aboutSubtitle}
          </p>
        </motion.div>

        {/* Bio Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-20">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="md:col-span-2"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{pages.aboutBackgroundHeading}</h2>
            <div className="space-y-4 text-gray-700">
              {pages.aboutBackground.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-blue-50 p-6 rounded-lg"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{pages.aboutCompetenciesHeading}</h2>
            <ul className="space-y-4">
              <li className="flex items-start">
                <Code className="text-blue-600 mr-3 mt-1" size={20} />
                <div>
                  <h3 className="font-medium text-gray-900">Backend & Systems Development</h3>
                  <p className="text-gray-600 text-sm">C, multithreading, Unix/Linux environments, HTTP servers, and custom shell tools</p>
                </div>
              </li>
              <li className="flex items-start">
                <ShieldCheck className="text-blue-600 mr-3 mt-1" size={20} />
                <div>
                  <h3 className="font-medium text-gray-900">Security & Cryptography</h3>
                  <p className="text-gray-600 text-sm">Built privacy-focused tools and cryptographic protocols for decentralized systems</p>
                </div>
              </li>
              <li className="flex items-start">
                <BarChart2 className="text-blue-600 mr-3 mt-1" size={20} />
                <div>
                  <h3 className="font-medium text-gray-900">Data & Visualization</h3>
                  <p className="text-gray-600 text-sm">Experience in SQL, Python, Power BI, and presenting insights through clear visuals</p>
                </div>
              </li>
              <li className="flex items-start">
                <Users className="text-blue-600 mr-3 mt-1" size={20} />
                <div>
                  <h3 className="font-medium text-gray-900">Leadership & Collaboration</h3>
                  <p className="text-gray-600 text-sm">Led global and local teams—from Tanzania's classrooms to Cummins' digital tools</p>
                </div>
              </li>
              <li className="flex items-start">
                <BookOpen className="text-blue-600 mr-3 mt-1" size={20} />
                <div>
                  <h3 className="font-medium text-gray-900">Continuous Learning</h3>
                  <p className="text-gray-600 text-sm">Motivated by hands-on challenges and always eager to grow my technical toolkit</p>
                </div>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Skills Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mb-20"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">{pages.aboutSkillsHeading}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Advanced Skills */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center mb-4">
                <Star className="text-yellow-400 mr-2" size={24} />
                <h3 className="text-lg font-bold text-gray-900">Advanced</h3>
              </div>
              <div className="space-y-4">
                {skillLevels.advanced.map((skill, index) => (
                  <div key={index} className="group">
                    <div className="flex items-center mb-1">
                      <span className="font-medium text-gray-900">{skill.name}</span>
                    </div>
                    <p className="text-sm text-gray-600">{skill.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Proficient Skills */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center mb-4">
                <Brain className="text-blue-600 mr-2" size={24} />
                <h3 className="text-lg font-bold text-gray-900">Proficient</h3>
              </div>
              <div className="space-y-4">
                {skillLevels.proficient.map((skill, index) => (
                  <div key={index} className="group">
                    <div className="flex items-center mb-1">
                      <span className="font-medium text-gray-900">{skill.name}</span>
                    </div>
                    <p className="text-sm text-gray-600">{skill.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Learning Skills */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center mb-4">
                <GraduationCap className="text-green-600 mr-2" size={24} />
                <h3 className="text-lg font-bold text-gray-900">Currently Learning</h3>
              </div>
              <div className="space-y-4">
                {skillLevels.learning.map((skill, index) => (
                  <div key={index} className="group">
                    <div className="flex items-center mb-1">
                      <span className="font-medium text-gray-900">{skill.name}</span>
                    </div>
                    <p className="text-sm text-gray-600">{skill.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default About;
