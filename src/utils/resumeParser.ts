import * as pdfjsLib from 'pdfjs-dist';
import PDFWorker from 'pdfjs-dist/build/pdf.worker?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = PDFWorker;

export interface ResumeData {
  experience: {
    title: string;
    company: string;
    period: string;
    description: string;
    achievements: string[];
  }[];
  education: {
    degree: string;
    school: string;
    period: string;
    details: string[];
  }[];
  skills: {
    category: string;
    items: string[];
  }[];
  certifications: {
    name: string;
    issuer: string;
    date: string;
  }[];
  volunteer: {
    role: string;
    organization: string;
    period: string;
    description: string;
    achievements: string[];
  }[];
}

export const parseResume = async (): Promise<ResumeData> => {
  try {
    const pdf = await pdfjsLib.getDocument('/resume/Trey_Rosenfeldt_Resume_24.pdf').promise;
    const numPages = pdf.numPages;
    let fullText = '';

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => ('str' in item ? item.str : '')).join(' ');
      fullText += pageText + '\n';
    }

    const resumeData: ResumeData = {
      experience: [],
      education: [],
      skills: [],
      certifications: [],
      volunteer: []
    };

    // EDUCATION
    const eduMatch = fullText.match(/EDUCATION[\s\S]+?(?=(PROFESSIONAL EXPERIENCE|PROJECTS|LEADERSHIP))/i);
    if (eduMatch) {
      const eduText = eduMatch[0];
      
      // Extract school
      const schoolMatch = eduText.match(/([A-Za-z\s]+University[^•]+)/);
      const school = schoolMatch ? schoolMatch[1].trim() : '';
      
      // Extract degree
      const degreeMatch = eduText.match(/Bachelor of Science[^•]+/);
      const degree = degreeMatch ? degreeMatch[0].trim() : '';
      
      // Extract period
      const periodMatch = eduText.match(/May\s+\d{4}/);
      const period = periodMatch ? periodMatch[0].trim() : '';
      
      // Extract details
      const details = eduText
        .split(/[•\n]/)
        .map(d => d.trim())
        .filter(d => 
          d && 
          !d.includes('EDUCATION') &&
          !d.includes(school) &&
          !d.includes(degree) &&
          !d.includes(period)
        );

      if (school && degree) {
        resumeData.education.push({
          school,
          degree,
          period,
          details
        });
      }
    }

    // EXPERIENCE
    const expMatch = fullText.match(/PROFESSIONAL EXPERIENCE[\s\S]+?(?=EDUCATION|$)/i);
    if (expMatch) {
      const experiences = expMatch[0].split(/(?=[A-Z][A-Z\s]{2,})/);
      
      experiences.forEach(exp => {
        if (!exp.includes('PROFESSIONAL EXPERIENCE')) {
          const lines = exp.split(/[•\n]/).map(l => l.trim()).filter(Boolean);
          
          if (lines.length > 0) {
            const firstLine = lines[0];
            const companyMatch = firstLine.match(/([A-Z][A-Z\s&]+)([^,]+)/);
            
            if (companyMatch) {
              const company = companyMatch[1].trim();
              const title = companyMatch[2].trim();
              const periodMatch = exp.match(/(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}\s*[-–]\s*(?:Present|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4})/i);
              const period = periodMatch ? periodMatch[0].trim() : '';
              
              const achievements = lines
                .slice(1)
                .filter(l => !l.includes(period))
                .map(l => l.trim())
                .filter(Boolean);

              resumeData.experience.push({
                company,
                title,
                period,
                description: '',
                achievements
              });
            }
          }
        }
      });
    }

    // SKILLS
    const skillsMatch = fullText.match(/TECHNICAL SKILLS[\s\S]+?(?=EXPERIENCE|EDUCATION|$)/i);
    if (skillsMatch) {
      const skillText = skillsMatch[0];
      const categories = skillText.split(/(?=[A-Z][a-z]+:)/);
      
      categories.forEach(category => {
        const [name, items] = category.split(':').map(s => s.trim());
        if (name && items && !name.includes('TECHNICAL SKILLS')) {
          resumeData.skills.push({
            category: name,
            items: items.split(',').map(item => item.trim()).filter(Boolean)
          });
        }
      });
    }

    // CERTIFICATIONS
    const certMatch = fullText.match(/CERTIFICATIONS[\s\S]+?(?=EXPERIENCE|EDUCATION|$)/i);
    if (certMatch) {
      const certText = certMatch[0];
      const certs = certText.split(/[•\n]/).map(c => c.trim()).filter(Boolean);
      
      certs.forEach(cert => {
        if (!cert.includes('CERTIFICATIONS')) {
          const [name, issuer, date] = cert.split('-').map(p => p.trim());
          if (name) {
            resumeData.certifications.push({
              name,
              issuer: issuer || '',
              date: date || ''
            });
          }
        }
      });
    }

    // VOLUNTEER
    const volMatch = fullText.match(/VOLUNTEER[\s\S]+?(?=EXPERIENCE|EDUCATION|$)/i);
    if (volMatch) {
      const volText = volMatch[0];
      const entries = volText.split(/(?=[A-Z][A-Z\s]{2,})/);
      
      entries.forEach(entry => {
        if (!entry.includes('VOLUNTEER')) {
          const lines = entry.split(/[•\n]/).map(l => l.trim()).filter(Boolean);
          
          if (lines.length > 0) {
            const [organization, role] = lines[0].split('-').map(p => p.trim());
            const periodMatch = entry.match(/(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}\s*[-–]\s*(?:Present|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4})/i);
            const period = periodMatch ? periodMatch[0].trim() : '';
            
            const achievements = lines
              .slice(1)
              .filter(l => !l.includes(period))
              .map(l => l.trim())
              .filter(Boolean);

            if (organization && role) {
              resumeData.volunteer.push({
                organization,
                role,
                period,
                description: '',
                achievements
              });
            }
          }
        }
      });
    }

    return resumeData;
  } catch (error) {
    console.error('Error parsing resume:', error);
    throw error;
  }
};
