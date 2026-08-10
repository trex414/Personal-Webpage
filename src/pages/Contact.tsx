import { type FormEvent, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, Linkedin, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSiteContent } from '../hooks/useSiteContent';
import { fetchPublicConfig, insertContactSubmission } from '../lib/api';

let turnstileLoader: Promise<void> | null = null;

const loadTurnstile = () => {
  if (window.turnstile) return Promise.resolve();
  if (turnstileLoader) return turnstileLoader;
  turnstileLoader = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-portfolio-turnstile]');
    const script = existing ?? document.createElement('script');
    const onLoad = () => resolve();
    const onError = () => reject(new Error('The security check could not load.'));
    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', onError, { once: true });
    if (!existing) {
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.portfolioTurnstile = 'true';
      document.head.appendChild(script);
    }
  });
  return turnstileLoader;
};

const Contact = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileContainer = useRef<HTMLDivElement>(null);
  const turnstileWidget = useRef<string | null>(null);
  const navigate = useNavigate();
  const { content } = useSiteContent();

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicConfig(), loadTurnstile()])
      .then(([config]) => {
        if (!active || !turnstileContainer.current || !window.turnstile) return;
        turnstileWidget.current = window.turnstile.render(turnstileContainer.current, {
          sitekey: config.turnstileSiteKey,
          callback: token => setTurnstileToken(token),
          'expired-callback': () => setTurnstileToken(''),
          'error-callback': () => {
            setTurnstileToken('');
            setError('The security check could not load. Please refresh and try again.');
          },
          theme: 'light'
        });
      })
      .catch(loadError => active && setError(loadError instanceof Error ? loadError.message : 'The security check could not load.'));
    return () => {
      active = false;
      if (turnstileWidget.current && window.turnstile) window.turnstile.remove(turnstileWidget.current);
      turnstileWidget.current = null;
    };
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const formData = Object.fromEntries(new FormData(e.currentTarget));
      const securityToken = turnstileToken || String(formData['cf-turnstile-response'] ?? '');

      if (!securityToken) throw new Error('Please complete the security check.');
      await insertContactSubmission({
        name: String(formData.name),
        email: String(formData.email),
        subject: String(formData.subject),
        message: String(formData.message),
        company: String(formData.company ?? ''),
        turnstileToken: securityToken
      });

      navigate('/success');
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      setError(message.includes('Edge Function') || message.includes('Failed to fetch')
        ? 'The message service is temporarily unavailable. Please email me directly at treyrosenfeldt@gmail.com while it is being restored.'
        : message || 'Your message could not be sent. Please try again.');
      if (turnstileWidget.current && window.turnstile) window.turnstile.reset(turnstileWidget.current);
      setTurnstileToken('');
    } finally {
      setIsSubmitting(false);
    }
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
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">{content.pages.contactHeading}</h1>
          <p className="text-xl text-gray-600">
            {content.pages.contactIntro}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Contact Information */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="bg-white p-6 rounded-lg shadow-sm h-full">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{content.uiText.contactInformation}</h2>
              
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="bg-primary-100 p-3 rounded-full mr-4">
                    <Mail className="text-primary-600" size={20} />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-1">{content.uiText.emailLabel}</h3>
                    <a href={`mailto:${content.profile.email}`} className="inline-flex min-h-11 items-center text-primary-600 hover:underline">
                      {content.profile.email}
                    </a>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="bg-primary-100 p-3 rounded-full mr-4">
                    <Phone className="text-primary-600" size={20} />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-1">{content.uiText.phoneLabel}</h3>
                    <p className="text-gray-600">{content.uiText.phoneValue}</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="bg-primary-100 p-3 rounded-full mr-4">
                    <Linkedin className="text-primary-600" size={20} />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-1">{content.uiText.linkedinLabel}</h3>
                    <a 
                      href={content.profile.linkedin} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-primary-600 hover:underline"
                    >
                      {content.profile.linkedin.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                </div>
              </div>
              
              <div className="mt-10">
                <h3 className="font-medium text-gray-900 mb-3">{content.uiText.availabilityLabel}</h3>
                <p className="text-gray-600">
                  {content.pages.availability}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="lg:col-span-2"
          >
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{content.uiText.sendMessage}</h2>
              
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                  <p>{error}</p>
                </div>
              )}
              
              <form onSubmit={handleSubmit}>
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="company">Company website</label>
                  <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label htmlFor="name" className="block text-gray-700 font-medium mb-2">
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      maxLength={100}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
                      placeholder="John Doe"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-gray-700 font-medium mb-2">
                      Your Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      maxLength={254}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                
                <div className="mb-6">
                  <label htmlFor="subject" className="block text-gray-700 font-medium mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    required
                    maxLength={160}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
                    placeholder="Project Inquiry"
                  />
                </div>
                
                <div className="mb-6">
                  <label htmlFor="message" className="block text-gray-700 font-medium mb-2">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    maxLength={5000}
                    rows={6}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors resize-none"
                    placeholder="Your message here..."
                  ></textarea>
                </div>
                <div className="mb-6 min-h-[65px]" ref={turnstileContainer} aria-label="Security verification" />
                
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-300 flex items-center ${
                    isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {isSubmitting ? 'Sending...' : (
                    <>
                      Send Message <Send size={18} className="ml-2" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
