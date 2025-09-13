'use client';

import { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon, MailIcon, MapPinIcon, PhoneIcon } from 'lucide-react';
import { Candidate } from '@/lib/api';
import toast from 'react-hot-toast';

interface CandidateCardProps {
  candidate: Candidate;
}

export default function CandidateCard({ candidate }: CandidateCardProps) {
  const [expanded, setExpanded] = useState(false);

  const generateEmailTemplate = (candidate: Candidate) => {
    const subject = "Interview Invitation - Job Opportunity";
    
    const body = `Dear ${candidate.name},

We are pleased to inform you that your application has been reviewed and we would like to invite you for an interview.

Your Profile Summary:
- Location: ${candidate.location || 'Not specified'}
- Work Availability: ${candidate.work_availability?.join(', ') || 'Not specified'}
- Years of Experience: ${candidate.years_of_experience || 'Not calculated'}

We will be in touch soon with more details about the interview process.

Best regards,
HR Team`;

    return { subject, body };
  };

  const handleSendEmail = () => {
    const { subject, body } = generateEmailTemplate(candidate);
    
    // Create mailto URL with prefilled subject and body
    const mailtoUrl = `mailto:${candidate.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    // Open the user's default mail client
    window.open(mailtoUrl, '_self');
    
    // Show success message
    toast.success('Opening mail client with prefilled message...');
  };

  const formatSalary = (salary?: number) => {
    if (!salary) return 'Not specified';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(salary);
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow">
      {/* Basic Info - Always Visible */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{candidate.name}</h3>
            <p className="text-gray-600">{candidate.email}</p>
          </div>
          <button
            onClick={handleSendEmail}
            className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 flex items-center gap-2"
          >
            <MailIcon className="h-4 w-4" />
            Email for Interview
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="flex items-center text-gray-600">
            <MapPinIcon className="h-4 w-4 mr-2" />
            <span>{candidate.location || 'Not specified'}</span>
          </div>
          <div className="flex items-center text-gray-600">
            <PhoneIcon className="h-4 w-4 mr-2" />
            <span>{candidate.phone || 'Not specified'}</span>
          </div>
          <div className="text-gray-600">
            <span className="font-medium">Experience: </span>
            {candidate.years_of_experience ? `${candidate.years_of_experience} years` : 'Not calculated'}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {candidate.work_availability?.map((availability) => (
            <span
              key={availability}
              className="px-2 py-1 bg-green-100 text-green-800 text-sm rounded-full"
            >
              {availability}
            </span>
          ))}
        </div>

        {/* Expand/Collapse Button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-center text-primary-600 hover:text-primary-700 focus:outline-none"
        >
          <span className="mr-2">{expanded ? 'Show Less' : 'Show More'}</span>
          {expanded ? (
            <ChevronUpIcon className="h-4 w-4" />
          ) : (
            <ChevronDownIcon className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Detailed Info - Expandable */}
      {expanded && (
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Work Experience */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Work Experience</h4>
              {candidate.work_experiences && candidate.work_experiences.length > 0 ? (
                <div className="space-y-2">
                  {candidate.work_experiences.map((exp, index) => (
                    <div key={index} className="bg-white p-3 rounded border">
                      <p className="font-medium text-gray-900">{exp.roleName || 'Role not specified'}</p>
                      <p className="text-gray-600 text-sm">{exp.company || 'Company not specified'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No work experience specified</p>
              )}
            </div>

            {/* Education */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Education</h4>
              {candidate.education?.degrees && candidate.education.degrees.length > 0 ? (
                <div className="space-y-2">
                  {candidate.education.degrees.map((degree, index) => (
                    <div key={index} className="bg-white p-3 rounded border">
                      <p className="font-medium text-gray-900">
                        {degree.degree || 'Degree not specified'}
                        {degree.subject && ` in ${degree.subject}`}
                      </p>
                      <p className="text-gray-600 text-sm">{degree.school || degree.originalSchool || 'School not specified'}</p>
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>{degree.gpa || 'GPA not specified'}</span>
                        <span>{degree.endDate || 'End date not specified'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No education information specified</p>
              )}
            </div>

            {/* Skills */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Skills</h4>
              {candidate.skills && candidate.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {candidate.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No skills specified</p>
              )}
            </div>

            {/* Salary Expectations */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Salary Expectations</h4>
              <div className="space-y-2">
                {candidate.full_time_salary && (
                  <div className="bg-white p-3 rounded border">
                    <span className="font-medium">Full-time: </span>
                    <span className="text-green-600 font-semibold">
                      {formatSalary(candidate.full_time_salary)}
                    </span>
                  </div>
                )}
                {candidate.part_time_salary && (
                  <div className="bg-white p-3 rounded border">
                    <span className="font-medium">Part-time: </span>
                    <span className="text-green-600 font-semibold">
                      {formatSalary(candidate.part_time_salary)}
                    </span>
                  </div>
                )}
                {!candidate.full_time_salary && !candidate.part_time_salary && (
                  <p className="text-gray-500">No salary expectations specified</p>
                )}
              </div>
            </div>
          </div>

          {/* Submitted Date */}
          {candidate.submitted_at && (
            <div className="mt-4 pt-4 border-t border-gray-300">
              <p className="text-sm text-gray-500">
                Submitted: {new Date(candidate.submitted_at).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
