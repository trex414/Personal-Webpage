import { useEffect, useState } from 'react';
import { ResumeData, parseResume } from '../utils/resumeParser';

export const useResume = () => {
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadResume = async () => {
      try {
        const data = await parseResume();
        setResumeData(data);
        setLoading(false);
      } catch (err) {
        setError('Failed to parse resume data');
        setLoading(false);
      }
    };

    loadResume();
  }, []);

  return { resumeData, loading, error };
};