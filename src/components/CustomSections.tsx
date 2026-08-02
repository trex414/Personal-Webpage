import { ExternalLink } from 'lucide-react';
import type { CustomSection } from '../utils/siteContent';
import SmartImage from './SmartImage';

const ExternalAnchor = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => {
  const external = /^https?:\/\//i.test(href);
  return (
    <a href={href} className={className} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
      {children}
    </a>
  );
};

const CustomSections = ({ sections }: { sections: CustomSection[] }) => (
  <>
    {sections.filter(section => section.visible).map(section => (
      <section key={section.id} className="border-t border-gray-200 bg-white py-14">
        <div className="container mx-auto px-4 md:px-6">
          {section.type === 'richText' && (
            <div className="mx-auto max-w-3xl">
              {section.heading && <h2 className="mb-5 text-3xl font-bold text-gray-900">{section.heading}</h2>}
              <div className="whitespace-pre-line leading-8 text-gray-700">{section.body}</div>
            </div>
          )}
          {section.type === 'image' && (
            <figure className="mx-auto max-w-5xl">
              {section.heading && <h2 className="mb-6 text-3xl font-bold text-gray-900">{section.heading}</h2>}
              <SmartImage src={section.src} alt={section.alt} className="max-h-[620px] w-full rounded-2xl object-cover shadow-md" />
              {section.caption && <figcaption className="mt-3 text-center text-sm text-gray-600">{section.caption}</figcaption>}
            </figure>
          )}
          {section.type === 'gallery' && (
            <>
              {section.heading && <h2 className="mb-6 text-3xl font-bold text-gray-900">{section.heading}</h2>}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {section.items.map((item, index) => (
                  <figure key={`${item.src}-${index}`}>
                    <SmartImage src={item.src} alt={item.alt} className="h-64 w-full rounded-xl object-cover shadow-sm" />
                    {item.caption && <figcaption className="mt-2 text-sm text-gray-600">{item.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </>
          )}
          {section.type === 'cards' && (
            <>
              {section.heading && <h2 className="mb-6 text-3xl font-bold text-gray-900">{section.heading}</h2>}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {section.items.map((item, index) => (
                  <article key={`${item.title}-${index}`} className="rounded-xl border border-gray-200 bg-gray-50 p-6">
                    <h3 className="text-xl font-bold text-gray-900">{item.title}</h3>
                    <p className="mt-3 text-gray-700">{item.body}</p>
                    {item.url && item.label && (
                      <ExternalAnchor href={item.url} className="mt-5 inline-flex min-h-11 items-center font-semibold text-primary-700">
                        {item.label}<ExternalLink className="ml-2" size={16} aria-hidden="true" />
                      </ExternalAnchor>
                    )}
                  </article>
                ))}
              </div>
            </>
          )}
          {section.type === 'stats' && (
            <>
              {section.heading && <h2 className="mb-6 text-center text-3xl font-bold text-gray-900">{section.heading}</h2>}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {section.items.map((item, index) => (
                  <div key={`${item.label}-${index}`} className="rounded-xl bg-primary-50 p-6 text-center">
                    <p className="text-3xl font-black text-primary-700">{item.value}</p>
                    <p className="mt-2 text-gray-700">{item.label}</p>
                  </div>
                ))}
              </div>
            </>
          )}
          {section.type === 'cta' && (
            <div className="rounded-2xl bg-gray-900 p-8 text-center md:p-12">
              <h2 className="text-3xl font-bold text-white">{section.heading}</h2>
              <p className="mx-auto mt-4 max-w-2xl text-gray-200">{section.body}</p>
              {section.url && section.label && (
                <ExternalAnchor href={section.url} className="mt-7 inline-flex min-h-11 items-center rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white hover:bg-primary-700">
                  {section.label}
                </ExternalAnchor>
              )}
            </div>
          )}
        </div>
      </section>
    ))}
  </>
);

export default CustomSections;
