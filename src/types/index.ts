export type ApplicationStatus = 
  | 'applied' 
  | 'screening' 
  | 'interview' 
  | 'technical' 
  | 'offer' 
  | 'rejected' 
  | 'accepted' 
  | 'ghosted';

export type JobType = 'full_time' | 'internship' | 'contract';

export interface Application {
  id: string;
  userId: string;
  companyName: string;
  jobTitle: string;
  jobType: JobType;
  location?: string;
  isRemote: boolean;
  jobUrl?: string;
  status: ApplicationStatus;
  appliedAt: string;
  lastUpdated: string;
  nextFollowUp?: string;
  salary?: {
    min?: number;
    max?: number;
    currency: string;
  };
  notes?: string;
  resumeId?: string;
  emails?: ParsedEmail[];
  timeline?: StatusHistory[];
}

export interface StatusHistory {
  id: string;
  status: ApplicationStatus;
  changedAt: string;
  notes?: string;
  source: 'manual' | 'email' | 'ai';
}

export interface ParsedEmail {
  id: string;
  provider: 'gmail' | 'outlook';
  from: string;
  fromName?: string;
  subject: string;
  body: string;
  receivedAt: string;
  emailType: EmailType;
  confidence: number;
  extractedCompany?: string;
  extractedRole?: string;
  processed: boolean;
}

export type EmailType = 
  | 'application_confirmation'
  | 'rejection' 
  | 'interview_invite' 
  | 'offer' 
  | 'oa_invite'
  | 'follow_up'
  | 'general';

export interface Resume {
  id: string;
  userId: string;
  name: string;
  fileUrl: string;
  fileType: string;
  rawText?: string;
  skills: string[];
  experience?: string;
  education?: string;
  atsScore?: number;
  isPrimary: boolean;
  createdAt: string;
}

export interface DiscoveredJob {
  id: string;
  title: string;
  companyName: string;
  companyLogo?: string;
  description: string;
  requirements: string[];
  skills: string[];
  location?: string;
  isRemote: boolean;
  jobType: JobType;
  salary?: {
    min?: number;
    max?: number;
    currency: string;
  };
  sourceUrl: string;
  postedAt: string;
  matchScore?: number;
  matchReasons?: string[];
}

export interface Contact {
  id: string;
  companyId: string;
  name: string;
  email?: string;
  title?: string;
  department?: string;
  isHiringManager: boolean;
  isRecruiter: boolean;
  linkedinUrl?: string;
  confidence: number;
  source: string;
}

export interface OutreachEmail {
  id: string;
  applicationId?: string;
  toEmail: string;
  toName?: string;
  subject: string;
  body: string;
  tone: 'formal' | 'friendly' | 'concise';
  emailType: 'cold' | 'referral' | 'followup' | 'thankyou';
  status: 'draft' | 'sent' | 'delivered' | 'opened' | 'replied';
  sentAt?: string;
  aiGenerated: boolean;
  userEdited: boolean;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  image?: string;
  preferredRoles?: string[];
  preferredLocations?: string[];
  workType: 'remote' | 'onsite' | 'hybrid' | 'both';
  emailNotifications: boolean;
  pushNotifications: boolean;
  gmailConnected: boolean;
  outlookConnected: boolean;
  openaiApiKey?: string;
}

export interface DashboardStats {
  total: number;
  byStatus: Record<ApplicationStatus, number>;
  responseRate: number;
  interviewRate: number;
  offerRate: number;
  weeklyApplications: { week: string; count: number }[];
}

export interface JobAlert {
  id: string;
  userId: string;
  name: string;
  keywords: string[];
  locations: string[];
  jobTypes: JobType[];
  isRemote: boolean;
  minSalary?: number;
  frequency: 'immediate' | 'daily' | 'weekly';
  isActive: boolean;
  lastSentAt?: string;
}
