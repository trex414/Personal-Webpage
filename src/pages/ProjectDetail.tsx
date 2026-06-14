import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Tag, Github, Linkedin, Globe, FileText } from 'lucide-react';
import ImageModal from '../components/ImageModal';
import { useSiteContent } from '../hooks/useSiteContent';

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { content } = useSiteContent();
  const project = content.projects.find(p => p.id === id);
  const [selectedImage, setSelectedImage] = useState<{ src: string; description: string } | null>(null);

  if (!project) {
    return (
      <div className="pt-32 pb-16 text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Project Not Found</h1>
          <p className="text-gray-600 mb-8">The project you're looking for doesn't exist or has been removed.</p>
          <Link 
            to="/projects" 
            className="text-primary-600 font-medium hover:text-primary-700 transition-colors"
          >
            <ArrowLeft className="inline mr-2" size={16} />
            Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4 md:px-6">
        {/* Back Button */}
        <div className="mb-8">
          <Link 
            to="/projects" 
            className="text-primary-600 font-medium flex items-center hover:text-primary-700 transition-colors"
          >
            <ArrowLeft size={16} className="mr-1" />
            Back to Projects
          </Link>
        </div>

        {/* Project Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="flex justify-between items-start mb-4">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{project.title}</h1>
            {project.projectPdf && (
              <a
                href={project.projectPdf}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
              >
                <FileText size={20} className="mr-2" />
                View Project PDF
              </a>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <div className="flex items-center text-gray-600">
              <Calendar size={16} className="mr-1" />
              <span>{project.year}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag, index) => (
                <span 
                  key={index} 
                  className="bg-primary-100 text-primary-800 text-xs font-medium px-2.5 py-0.5 rounded flex items-center"
                >
                  <Tag size={12} className="mr-1" />
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Project Image */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-10"
        >
          <div 
            className="bg-gray-100 rounded-lg p-4 cursor-pointer"
            onClick={() => setSelectedImage({ src: project.image, description: project.title })}
          >
            <img 
              src={project.image} 
              alt={project.title} 
              className="w-full h-auto max-h-[60vh] object-contain rounded-lg mx-auto"
            />
          </div>
        </motion.div>

        {/* Project Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="lg:col-span-2"
          >
            <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
              <p className="text-gray-700">{project.description}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Challenge</h2>
              <p className="text-gray-700">{project.challenge}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Approach</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                {project.approach.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Results</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                {project.results.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            {project.lab3 && (
              <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">{project.lab3.title}</h2>
                <p className="text-gray-700 mb-4">{project.lab3.description}</p>
                <a
                  href={project.lab3.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                >
                  <FileText size={20} className="mr-2" />
                  View Lab PDF
                </a>
              </div>
            )}

            {project.sprint3 && (
              <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">{project.sprint3.title}</h2>
                <p className="text-gray-700 mb-4">{project.sprint3.description}</p>
                <a
                  href={project.sprint3.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                >
                  {project.id === 'gui-lms' ? (
                    <Github size={20} className="mr-2" />
                  ) : (
                    <FileText size={20} className="mr-2" />
                  )}
                  {project.id === 'gui-lms' ? 'View Project 4' : 'View Sprint 3 Plan'}
                </a>
              </div>
            )}

            {/* Additional Images */}
            {project.additionalImages && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="bg-white p-6 rounded-lg shadow-sm space-y-8"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Project Screenshots</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {project.additionalImages.map((image, index) => (
                    <div 
                      key={index} 
                      className="space-y-2 cursor-pointer transform transition-transform hover:scale-105"
                      onClick={() => setSelectedImage(image)}
                    >
                      <img 
                        src={image.src} 
                        alt={`${project.title} screenshot ${index + 1}`} 
                        className="w-full h-48 object-cover rounded-lg shadow-sm"
                      />
                      <p className="text-sm text-gray-600 text-center">{image.description}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="bg-primary-50 p-6 rounded-lg shadow-sm mb-8 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Project Links</h2>
              <div className="space-y-4">
                {/* GitHub Link */}
                <div className="flex items-center">
                  <Github size={20} className="text-gray-700 mr-3" />
                  {project.links?.github ? (
                    <a 
                      href={project.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-800 transition-colors"
                    >
                      View Source Code
                    </a>
                  ) : (
                    <span className="text-gray-600">Contact for source code</span>
                  )}
                </div>

                {/* LinkedIn Post Link */}
                <div className="flex items-center">
                  <Linkedin size={20} className="text-gray-700 mr-3" />
                  {project.links?.linkedin ? (
                    <a 
                      href={project.links.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-800 transition-colors"
                    >
                      View LinkedIn Post
                    </a>
                  ) : (
                    <span className="text-gray-600">Contact for project details</span>
                  )}
                </div>

                {/* Live Project Link */}
                <div className="flex items-center">
                  <Globe size={20} className="text-gray-700 mr-3" />
                  {project.links?.live ? (
                    <a 
                      href={project.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-800 transition-colors"
                    >
                      View Live Project
                    </a>
                  ) : (
                    <span className="text-gray-600">Project not live</span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <ImageModal 
          image={selectedImage} 
          onClose={() => setSelectedImage(null)} 
        />
      )}
    </div>
  );
};

export default ProjectDetail;
