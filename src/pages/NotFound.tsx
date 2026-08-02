import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  useEffect(() => {
    document.title = 'Page Not Found | Trey Rosenfeldt';
  }, []);
  return <div className="flex min-h-[70vh] items-center justify-center px-4 pb-16 pt-28 text-center">
    <div>
      <p className="font-bold uppercase tracking-[0.2em] text-primary-700">404</p>
      <h1 className="mt-3 text-4xl font-black text-gray-900">Page not found</h1>
      <p className="mx-auto mt-4 max-w-lg text-gray-600">The page may have moved, or the link may be outdated.</p>
      <Link to="/" className="mt-7 inline-flex min-h-11 items-center rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-700">
        <ArrowLeft className="mr-2" size={18} aria-hidden="true" /> Back home
      </Link>
    </div>
  </div>;
};

export default NotFound;
