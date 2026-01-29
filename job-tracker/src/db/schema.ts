import { 
  pgTable, 
  uuid, 
  varchar, 
  text, 
  timestamp, 
  boolean, 
  integer, 
  jsonb,
  pgEnum,
  index
} from 'drizzle-orm/pg-core';

// Enums
export const applicationStatusEnum = pgEnum('application_status', [
  'applied', 'screening', 'interview', 'technical', 'offer', 'accepted', 'rejected', 'ghosted'
]);

export const jobTypeEnum = pgEnum('job_type', ['full_time', 'internship', 'contract']);

export const emailTypeEnum = pgEnum('email_type', [
  'application_confirmation', 'rejection', 'interview_invite', 'offer', 'oa_invite', 'follow_up', 'general'
]);

export const workTypeEnum = pgEnum('work_type', ['remote', 'onsite', 'hybrid', 'both']);

// Users table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }),
  image: text('image'),
  
  // Preferences
  preferredRoles: text('preferred_roles').array(),
  preferredLocations: text('preferred_locations').array(),
  workType: workTypeEnum('work_type').default('both'),
  minSalary: integer('min_salary'),
  maxSalary: integer('max_salary'),
  
  // OAuth tokens (encrypted)
  gmailAccessToken: text('gmail_access_token'),
  gmailRefreshToken: text('gmail_refresh_token'),
  gmailTokenExpiresAt: timestamp('gmail_token_expires_at'),
  outlookAccessToken: text('outlook_access_token'),
  outlookRefreshToken: text('outlook_refresh_token'),
  
  // Notification settings
  emailNotifications: boolean('email_notifications').default(true),
  pushNotifications: boolean('push_notifications').default(true),
  notificationFrequency: varchar('notification_frequency', { length: 20 }).default('immediate'),
  
  // AI settings
  openaiApiKey: text('openai_api_key'),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  emailIdx: index('users_email_idx').on(table.email),
}));

// Resumes table
export const resumes = pgTable('resumes', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  
  name: varchar('name', { length: 255 }),
  fileUrl: text('file_url').notNull(),
  fileType: varchar('file_type', { length: 10 }),
  
  // Parsed content
  rawText: text('raw_text'),
  skills: text('skills').array(),
  experience: text('experience'),
  education: text('education'),
  
  // ATS Optimization
  atsScore: integer('ats_score'),
  keywords: text('keywords').array(),
  
  isPrimary: boolean('is_primary').default(false),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdx: index('resumes_user_idx').on(table.userId),
}));

// Companies table
export const companies = pgTable('companies', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  domain: varchar('domain', { length: 255 }),
  logoUrl: text('logo_url'),
  website: text('website'),
  linkedinUrl: text('linkedin_url'),
  industry: varchar('industry', { length: 100 }),
  companySize: varchar('company_size', { length: 50 }),
  headquarters: text('headquarters'),
  careerPageUrl: text('career_page_url'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  nameIdx: index('companies_name_idx').on(table.name),
}));

// Applications table
export const applications = pgTable('applications', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  companyId: uuid('company_id').references(() => companies.id),
  
  // Job Details
  jobTitle: varchar('job_title', { length: 255 }).notNull(),
  companyName: varchar('company_name', { length: 255 }).notNull(),
  jobType: jobTypeEnum('job_type').default('internship'),
  jobDescription: text('job_description'),
  jobUrl: text('job_url'),
  location: text('location'),
  isRemote: boolean('is_remote').default(false),
  
  // Salary
  salaryMin: integer('salary_min'),
  salaryMax: integer('salary_max'),
  salaryCurrency: varchar('salary_currency', { length: 3 }).default('INR'),
  
  // Application Status
  status: applicationStatusEnum('status').default('applied'),
  
  // Important Dates
  appliedAt: timestamp('applied_at').defaultNow(),
  lastContactAt: timestamp('last_contact_at'),
  nextFollowUpAt: timestamp('next_follow_up_at'),
  
  // Email References
  sourceEmailId: text('source_email_id'),
  sourceEmailThreadId: text('source_email_thread_id'),
  
  // Resume used
  resumeId: uuid('resume_id').references(() => resumes.id),
  
  // AI-generated content
  aiMatchScore: integer('ai_match_score'),
  
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  userIdx: index('applications_user_idx').on(table.userId),
  statusIdx: index('applications_status_idx').on(table.status),
  companyIdx: index('applications_company_idx').on(table.companyName),
  appliedAtIdx: index('applications_applied_at_idx').on(table.appliedAt),
}));

// Status History table
export const statusHistory = pgTable('status_history', {
  id: uuid('id').primaryKey().defaultRandom(),
  applicationId: uuid('application_id').notNull().references(() => applications.id, { onDelete: 'cascade' }),
  status: applicationStatusEnum('status').notNull(),
  changedAt: timestamp('changed_at').defaultNow(),
  source: varchar('source', { length: 20 }).default('manual'),
  emailId: text('email_id'),
  notes: text('notes'),
  metadata: jsonb('metadata'),
}, (table) => ({
  appIdx: index('status_history_app_idx').on(table.applicationId),
}));

// Parsed Emails table
export const parsedEmails = pgTable('parsed_emails', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  
  // Email metadata
  provider: varchar('provider', { length: 20 }),
  messageId: text('message_id').notNull(),
  threadId: text('thread_id'),
  
  // Content
  fromAddress: text('from_address'),
  fromName: text('from_name'),
  subject: text('subject'),
  bodyText: text('body_text'),
  bodyHtml: text('body_html'),
  receivedAt: timestamp('received_at'),
  
  // AI Classification
  emailType: emailTypeEnum('email_type').default('general'),
  confidenceScore: integer('confidence_score'),
  
  // Extracted data
  extractedCompany: text('extracted_company'),
  extractedRole: text('extracted_role'),
  extractedDates: jsonb('extracted_dates'),
  
  // Processing status
  processed: boolean('processed').default(false),
  processedAt: timestamp('processed_at'),
  linkedApplicationId: uuid('linked_application_id').references(() => applications.id),
  
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdx: index('parsed_emails_user_idx').on(table.userId),
  typeIdx: index('parsed_emails_type_idx').on(table.emailType),
  processedIdx: index('parsed_emails_processed_idx').on(table.processed),
}));

// Discovered Jobs table
export const discoveredJobs = pgTable('discovered_jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  
  title: varchar('title', { length: 255 }).notNull(),
  companyId: uuid('company_id').references(() => companies.id),
  companyName: varchar('company_name', { length: 255 }).notNull(),
  description: text('description'),
  requirements: text('requirements').array(),
  skillsRequired: text('skills_required').array(),
  
  location: text('location'),
  isRemote: boolean('is_remote').default(false),
  jobType: jobTypeEnum('job_type').default('full_time'),
  experienceLevel: varchar('experience_level', { length: 20 }),
  
  source: varchar('source', { length: 50 }),
  sourceUrl: text('source_url').unique(),
  sourceId: text('source_id'),
  
  salaryMin: integer('salary_min'),
  salaryMax: integer('salary_max'),
  salaryCurrency: varchar('salary_currency', { length: 3 }).default('INR'),
  
  aiSummary: text('ai_summary'),
  
  isActive: boolean('is_active').default(true),
  postedAt: timestamp('posted_at'),
  expiresAt: timestamp('expires_at'),
  scrapedAt: timestamp('scraped_at').defaultNow(),
}, (table) => ({
  activeIdx: index('discovered_jobs_active_idx').on(table.isActive),
  companyIdx: index('discovered_jobs_company_idx').on(table.companyName),
  postedIdx: index('discovered_jobs_posted_idx').on(table.postedAt),
}));

// Job Alerts table
export const jobAlerts = pgTable('job_alerts', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  
  name: varchar('name', { length: 255 }),
  keywords: text('keywords').array(),
  excludedKeywords: text('excluded_keywords').array(),
  locations: text('locations').array(),
  jobTypes: jobTypeEnum('job_types').array(),
  minSalary: integer('min_salary'),
  
  notifyEmail: boolean('notify_email').default(true),
  notifyPush: boolean('notify_push').default(true),
  frequency: varchar('frequency', { length: 20 }).default('daily'),
  
  lastSentAt: timestamp('last_sent_at'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdx: index('job_alerts_user_idx').on(table.userId),
}));

// Contacts table
export const contacts = pgTable('contacts', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id').references(() => companies.id, { onDelete: 'cascade' }),
  
  name: varchar('name', { length: 255 }),
  email: varchar('email', { length: 255 }),
  phone: text('phone'),
  linkedinUrl: text('linkedin_url'),
  
  title: varchar('title', { length: 255 }),
  department: varchar('department', { length: 100 }),
  isHiringManager: boolean('is_hiring_manager').default(false),
  isRecruiter: boolean('is_recruiter').default(false),
  
  source: varchar('source', { length: 50 }),
  confidenceScore: integer('confidence_score'),
  
  emailVerified: boolean('email_verified').default(false),
  lastVerifiedAt: timestamp('last_verified_at'),
  
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  companyIdx: index('contacts_company_idx').on(table.companyId),
  emailIdx: index('contacts_email_idx').on(table.email),
}));

// Outreach Emails table
export const outreachEmails = pgTable('outreach_emails', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  applicationId: uuid('application_id').references(() => applications.id),
  
  contactId: uuid('contact_id').references(() => contacts.id),
  toEmail: text('to_email').notNull(),
  toName: text('to_name'),
  
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  tone: varchar('tone', { length: 20 }).default('professional'),
  emailType: varchar('email_type', { length: 20 }).default('cold'),
  
  aiPrompt: text('ai_prompt'),
  aiModel: varchar('ai_model', { length: 50 }),
  generationParams: jsonb('generation_params'),
  
  status: varchar('status', { length: 20 }).default('draft'),
  sentAt: timestamp('sent_at'),
  openedAt: timestamp('opened_at'),
  repliedAt: timestamp('replied_at'),
  
  originalBody: text('original_body'),
  userEdited: boolean('user_edited').default(false),
  
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdx: index('outreach_emails_user_idx').on(table.userId),
  appIdx: index('outreach_emails_app_idx').on(table.applicationId),
}));

// Notifications table
export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  
  type: varchar('type', { length: 50 }),
  title: text('title'),
  body: text('body'),
  
  relatedApplicationId: uuid('related_application_id').references(() => applications.id),
  relatedJobId: uuid('related_job_id').references(() => discoveredJobs.id),
  
  emailSent: boolean('email_sent').default(false),
  pushSent: boolean('push_sent').default(false),
  emailSentAt: timestamp('email_sent_at'),
  pushSentAt: timestamp('push_sent_at'),
  
  isRead: boolean('is_read').default(false),
  readAt: timestamp('read_at'),
  
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdx: index('notifications_user_idx').on(table.userId),
  readIdx: index('notifications_read_idx').on(table.isRead),
}));

// Activity Log table
export const activityLog = pgTable('activity_log', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  
  activityType: varchar('activity_type', { length: 50 }),
  description: text('description'),
  
  relatedApplicationId: uuid('related_application_id').references(() => applications.id),
  relatedCompanyId: uuid('related_company_id').references(() => companies.id),
  metadata: jsonb('metadata'),
  
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdx: index('activity_log_user_idx').on(table.userId),
  createdIdx: index('activity_log_created_idx').on(table.createdAt),
}));

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Resume = typeof resumes.$inferSelect;
export type NewResume = typeof resumes.$inferInsert;
export type Company = typeof companies.$inferSelect;
export type Application = typeof applications.$inferSelect;
export type NewApplication = typeof applications.$inferInsert;
export type StatusHistoryItem = typeof statusHistory.$inferSelect;
export type ParsedEmailItem = typeof parsedEmails.$inferSelect;
export type DiscoveredJob = typeof discoveredJobs.$inferSelect;
export type JobAlert = typeof jobAlerts.$inferSelect;
export type Contact = typeof contacts.$inferSelect;
export type OutreachEmailItem = typeof outreachEmails.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type ActivityLogItem = typeof activityLog.$inferSelect;
