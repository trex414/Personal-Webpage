import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CustomSections from './components/CustomSections';
import { useColorScheme } from './hooks/useColorScheme';
import { useSiteContent } from './hooks/useSiteContent';
import { usePageSeo } from './hooks/usePageSeo';
import type { CorePageId } from './utils/siteContent';

// Lazy load pages for better initial load performance
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Projects = lazy(() => import('./pages/Projects'));
const Resume = lazy(() => import('./pages/Resume'));
const Contact = lazy(() => import('./pages/Contact'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const Success = lazy(() => import('./pages/Success'));
const Admin = lazy(() => import('./pages/Admin'));
const CustomPage = lazy(() => import('./pages/CustomPage'));
const NotFound = lazy(() => import('./pages/NotFound'));

function ScrollToTop() {
  const location = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  return null;
}

// Loading spinner component
function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
    </div>
  );
}

function ContentLoadNotice() {
  const { error, retry } = useSiteContent();
  if (!error) return null;
  return (
    <div className="fixed inset-x-0 top-16 z-40 bg-amber-50 border-y border-amber-200 px-4 py-2 text-center text-sm text-amber-900">
      Showing saved fallback content because live content could not load.{' '}
      <button onClick={retry} className="font-semibold underline">Try again</button>
    </div>
  );
}

const coreRoutes: Record<string, CorePageId> = {
  '/': 'home',
  '/about': 'about',
  '/projects': 'projects',
  '/resume': 'resume',
  '/contact': 'contact'
};

function RouteMetadata() {
  const location = useLocation();
  const { content } = useSiteContent();
  const corePage = coreRoutes[location.pathname];
  const customPage = location.pathname.startsWith('/pages/')
    ? content.customPages.find(page => `/pages/${page.slug}` === location.pathname)
    : undefined;
  const settings = customPage?.seo ?? (corePage ? content.seo.pages[corePage] : undefined);
  usePageSeo(settings, {
    title: content.seo.defaultTitle,
    description: content.seo.defaultDescription,
    socialImage: content.seo.defaultSocialImage
  });
  return null;
}

function PublicPageExtras() {
  const location = useLocation();
  const { content } = useSiteContent();
  const page = coreRoutes[location.pathname];
  if (!page) return null;
  return <CustomSections sections={content.customSections[page]} />;
}

function AppShell() {
  const { scheme } = useColorScheme();
  const location = useLocation();
  const isAdmin = location.pathname === '/admin' || location.pathname === '/admin/demo';

  return (
    <div className={`flex min-h-screen flex-col bg-gray-50 ${
      scheme === 'purdue' ? 'theme-purdue' : scheme === 'cummins' ? 'theme-cummins' : ''
    }`}>
      <RouteMetadata />
      {!isAdmin && <Navbar />}
      {!isAdmin && <ContentLoadNotice />}
      <main className="flex-grow">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/success" element={<Success />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/demo" element={<Admin />} />
            <Route path="/pages/:slug" element={<CustomPage />} />
            <Route path="/not-found" element={<NotFound />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          {!isAdmin && <PublicPageExtras />}
        </Suspense>
      </main>
      {!isAdmin && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ScrollToTop />
      <AppShell />
    </Router>
  );
}

export default App;
