import { useEffect, useRef } from 'react';
import { useSiteContent } from '../hooks/useSiteContent';

const LinkedInFeed = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { content } = useSiteContent();
  const posts = content.linkedInPosts;

  useEffect(() => {
    const interval = setInterval(() => {
      if (scrollRef.current) {
        const scrollWidth = scrollRef.current.scrollWidth;
        const clientWidth = scrollRef.current.clientWidth;
        const currentScroll = scrollRef.current.scrollLeft;
        
        // If we're at the end, go back to start
        if (currentScroll + clientWidth >= scrollWidth) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          // Otherwise, scroll to next post
          scrollRef.current.scrollBy({ left: 400 + 24, behavior: 'smooth' }); // 400px width + 24px gap
        }
      }
    }, 10000); // Changed from 5000 to 10000 (10 seconds)

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative">
      <div 
        ref={scrollRef}
        className="flex max-w-full overflow-x-auto gap-4 pb-6 snap-x snap-mandatory md:gap-6"
        aria-label="Latest LinkedIn updates"
      >
        {posts.map((post, index) => (
          <a 
            key={index} 
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-[calc(100vw-2rem)] max-w-[400px] flex-none snap-start rounded-lg bg-white p-5 shadow-md transition-transform hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 md:p-6"
          >
            <div className="flex items-center mb-4">
              <img 
                src={content.assets.profilePhoto} 
                alt="Profile" 
                className="w-12 h-12 rounded-full object-cover"
              />
              <div className="ml-3">
                <h3 className="font-bold text-gray-900">{content.profile.name}</h3>
                <p className="text-gray-600 text-sm">{content.profile.headline}</p>
                <p className="text-gray-500 text-xs">{post.date}</p>
              </div>
            </div>
            <p className="text-gray-700 mb-4">{post.content}</p>
            <div className="flex items-center text-gray-600 text-sm">
              <span className="mr-4">👍 {post.likes} likes</span>
              <span>💬 {post.comments} comments</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export default LinkedInFeed;
