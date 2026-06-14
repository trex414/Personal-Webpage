import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { useColorScheme } from '../hooks/useColorScheme';
import { useSiteContent } from '../hooks/useSiteContent';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { scheme, toggleScheme } = useColorScheme();
  const { content } = useSiteContent();

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Projects', path: '/projects' },
    { name: 'Resume', path: '/resume' },
    { name: 'Contact', path: '/contact' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="fixed w-full z-50 bg-gray-50 shadow-sm">
      <div className="container mx-auto px-4 md:px-6 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-primary-600">
            {content.pages.siteName}
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`font-medium transition-colors duration-300 ${
                  isActive(link.path)
                    ? 'text-primary-600'
                    : 'text-gray-700 hover:text-primary-600'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="flex items-center space-x-2">
              {scheme === 'cummins' && (
                <img 
                  src="/images/Cummins-Logo.wine.png" 
                  alt="Cummins Logo" 
                  className="w-8 h-8 object-contain"
                />
              )}
              <button
                onClick={toggleScheme}
                className="p-2 rounded-full hover:bg-gray-200 transition-colors"
                aria-label="Toggle theme"
              >
                {scheme === 'dark' ? (
                  <Sun size={20} className="text-primary-600" />
                ) : (
                  <Moon size={20} className="text-primary-600" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation Toggle */}
          <div className="md:hidden flex items-center space-x-2">
            {scheme === 'cummins' && (
              <img 
                src="/images/Cummins-Logo.wine.png" 
                alt="Cummins Logo" 
                className="w-8 h-8 object-contain"
              />
            )}
            <button
              onClick={toggleScheme}
              className="p-2 rounded-full hover:bg-gray-200 transition-colors"
              aria-label="Toggle theme"
            >
              {scheme === 'dark' ? (
                <Sun size={20} className="text-primary-600" />
              ) : (
                <Moon size={20} className="text-primary-600" />
              )}
            </button>
            <button
              className="text-gray-700 focus:outline-none"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isOpen && (
        <div className="md:hidden bg-white shadow-lg">
          <div className="container mx-auto px-4 py-3 flex flex-col space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`py-2 font-medium ${
                  isActive(link.path)
                    ? 'text-primary-600'
                    : 'text-gray-700 hover:text-primary-600'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
