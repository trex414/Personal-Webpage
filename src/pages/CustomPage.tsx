import { Navigate, useParams } from 'react-router-dom';
import CustomSections from '../components/CustomSections';
import { usePageSeo } from '../hooks/usePageSeo';
import { useSiteContent } from '../hooks/useSiteContent';

const CustomPage = () => {
  const { slug } = useParams();
  const { content } = useSiteContent();
  const page = content.customPages.find(item => item.slug === slug && item.published);
  usePageSeo(page?.seo, {
    title: content.seo.defaultTitle,
    description: content.seo.defaultDescription,
    socialImage: content.seo.defaultSocialImage
  });

  if (!page) return <Navigate to="/not-found" replace />;

  return (
    <div className="pt-24">
      <header className="bg-gradient-to-br from-primary-50 to-primary-100 py-16 text-center">
        <div className="container mx-auto px-4 md:px-6">
          <h1 className="text-4xl font-black text-gray-900 md:text-5xl">{page.title}</h1>
          {page.seo.description && <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-700">{page.seo.description}</p>}
        </div>
      </header>
      <CustomSections sections={page.sections} />
    </div>
  );
};

export default CustomPage;
