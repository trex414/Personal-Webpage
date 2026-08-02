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

  const navLinks = content.navigation
    .filter(link => link.visible)
    .map((link, index) => ({ name: link.label, path: link.path, order: index }))
    .concat(
      content.customPages
        .filter(page => page.published && page.showInNavigation)
        .map(page => ({ name: page.navigationLabel || page.title, path: `/pages/${page.slug}`, order: page.navigationOrder }))
    )
    .sort((a, b) => a.order - b.order);

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="fixed w-full z-50 bg-gray-50 shadow-sm">
      <div className="container mx-auto px-4 md:px-6 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="inline-flex min-h-11 items-center rounded text-2xl font-bold text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600">
            {content.pages.siteName}
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`inline-flex min-h-11 items-center rounded px-1 font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 ${
                  isActive(link.path)
                    ? 'text-primary-600'
                    : 'text-gray-700 hover:text-primary-600'
                }`}
              >
                {link.name}
              </Link>
            ))}
            {content.appearance.allowThemeToggle && <div className="flex items-center space-x-2">
              {scheme === 'cummins' && (
                <img 
                  src={content.assets.cumminsLogo}
                  alt="Cummins Logo" 
                  className="w-8 h-8 object-contain"
                />
              )}
              <button
                onClick={toggleScheme}
                className="min-h-11 min-w-11 p-2 rounded-full hover:bg-gray-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                aria-label="Toggle theme"
              >
                {scheme === 'dark' ? (
                  <Sun size={20} className="text-primary-600" />
                ) : (
                  <Moon size={20} className="text-primary-600" />
                )}
              </button>
            </div>}
          </div>

          {/* Mobile Navigation Toggle */}
          <div className="md:hidden flex items-center space-x-2">
            {content.appearance.allowThemeToggle && scheme === 'cummins' && (
              <img 
                src={content.assets.cumminsLogo}
                alt="Cummins Logo" 
                className="w-8 h-8 object-contain"
              />
            )}
            {content.appearance.allowThemeToggle && <button
              onClick={toggleScheme}
              className="min-h-11 min-w-11 p-2 rounded-full hover:bg-gray-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
              aria-label="Toggle theme"
            >
              {scheme === 'dark' ? (
                <Sun size={20} className="text-primary-600" />
              ) : (
                <Moon size={20} className="text-primary-600" />
              )}
            </button>}
            <button
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isOpen && (
        <div id="mobile-navigation" className="md:hidden bg-white shadow-lg">
          <div className="container mx-auto px-4 py-3 flex flex-col space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex min-h-11 items-center rounded px-2 py-2 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 ${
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
