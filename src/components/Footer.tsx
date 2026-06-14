import { Mail, Phone, Linkedin, Github } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white py-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center text-center">
          <div className="mb-6">
            <h3 className="text-xl font-bold">Trey Rosenfeldt</h3>
            <p className="text-gray-300 mt-1">Incoming Data Engineer at Cummins | Purdue CS Graduate</p>
          </div>
          
          <div className="flex space-x-6">
            <a 
              href="mailto:treyrosenfeldt@gmail.com" 
              className="text-gray-300 hover:text-white transition-colors"
              aria-label="Email"
            >
              <Mail size={20} />
            </a>
            <a 
              href="http://www.linkedin.com/in/trey-rosenfeldt" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-gray-300 hover:text-white transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} />
            </a>
            <a 
              href="https://github.com/trex414" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-gray-300 hover:text-white transition-colors"
              aria-label="GitHub"
            >
              <Github size={20} />
            </a>
          </div>
        </div>
        
        <div className="mt-6 pt-6 border-t border-gray-700 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} Trey Rosenfeldt. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
