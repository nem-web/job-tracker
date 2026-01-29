-- Initial Schema for Job Tracker
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enums
CREATE TYPE application_status AS ENUM ('applied', 'screening', 'interview', 'technical', 'offer', 'accepted', 'rejected', 'ghosted');
CREATE TYPE job_type AS ENUM ('full_time', 'internship', 'contract');
CREATE TYPE email_type AS ENUM ('application_confirmation', 'rejection', 'interview_invite', 'offer', 'oa_invite', 'follow_up', 'general');
CREATE TYPE work_type AS ENUM ('remote', 'onsite', 'hybrid', 'both');

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    image TEXT,
    preferred_roles TEXT[],
    preferred_locations TEXT[],
    work_type work_type DEFAULT 'both',
    min_salary INTEGER,
    max_salary INTEGER,
    gmail_access_token TEXT,
    gmail_refresh_token TEXT,
    gmail_token_expires_at TIMESTAMP,
    outlook_access_token TEXT,
    outlook_refresh_token TEXT,
    email_notifications BOOLEAN DEFAULT true,
    push_notifications BOOLEAN DEFAULT true,
    notification_frequency VARCHAR(20) DEFAULT 'immediate',
    openai_api_key TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Resumes table
CREATE TABLE resumes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255),
    file_url TEXT NOT NULL,
    file_type VARCHAR(10),
    raw_text TEXT,
    skills TEXT[],
    experience TEXT,
    education TEXT,
    ats_score INTEGER,
    keywords TEXT[],
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Companies table
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255),
    logo_url TEXT,
    website TEXT,
    linkedin_url TEXT,
    industry VARCHAR(100),
    company_size VARCHAR(50),
    headquarters TEXT,
    career_page_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Applications table
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id),
    job_title VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    job_type job_type DEFAULT 'internship',
    job_description TEXT,
    job_url TEXT,
    location TEXT,
    is_remote BOOLEAN DEFAULT false,
    salary_min INTEGER,
    salary_max INTEGER,
    salary_currency VARCHAR(3) DEFAULT 'INR',
    status application_status DEFAULT 'applied',
    applied_at TIMESTAMP DEFAULT NOW(),
    last_contact_at TIMESTAMP,
    next_follow_up_at TIMESTAMP,
    source_email_id TEXT,
    source_email_thread_id TEXT,
    resume_id UUID REFERENCES resumes(id),
    ai_match_score INTEGER,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Status History table
CREATE TABLE status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    status application_status NOT NULL,
    changed_at TIMESTAMP DEFAULT NOW(),
    source VARCHAR(20) DEFAULT 'manual',
    email_id TEXT,
    notes TEXT,
    metadata JSONB
);

-- Parsed Emails table
CREATE TABLE parsed_emails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(20),
    message_id TEXT NOT NULL,
    thread_id TEXT,
    from_address TEXT,
    from_name TEXT,
    subject TEXT,
    body_text TEXT,
    body_html TEXT,
    received_at TIMESTAMP,
    email_type email_type DEFAULT 'general',
    confidence_score INTEGER,
    extracted_company TEXT,
    extracted_role TEXT,
    extracted_dates JSONB,
    processed BOOLEAN DEFAULT false,
    processed_at TIMESTAMP,
    linked_application_id UUID REFERENCES applications(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Discovered Jobs table
CREATE TABLE discovered_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    company_id UUID REFERENCES companies(id),
    company_name VARCHAR(255) NOT NULL,
    description TEXT,
    requirements TEXT[],
    skills_required TEXT[],
    location TEXT,
    is_remote BOOLEAN DEFAULT false,
    job_type job_type DEFAULT 'full_time',
    experience_level VARCHAR(20),
    source VARCHAR(50),
    source_url TEXT UNIQUE,
    source_id TEXT,
    salary_min INTEGER,
    salary_max INTEGER,
    salary_currency VARCHAR(3) DEFAULT 'INR',
    ai_summary TEXT,
    is_active BOOLEAN DEFAULT true,
    posted_at TIMESTAMP,
    expires_at TIMESTAMP,
    scraped_at TIMESTAMP DEFAULT NOW()
);

-- Job Alerts table
CREATE TABLE job_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255),
    keywords TEXT[],
    excluded_keywords TEXT[],
    locations TEXT[],
    job_types job_type[],
    min_salary INTEGER,
    notify_email BOOLEAN DEFAULT true,
    notify_push BOOLEAN DEFAULT true,
    frequency VARCHAR(20) DEFAULT 'daily',
    last_sent_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Contacts table
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255),
    email VARCHAR(255),
    phone TEXT,
    linkedin_url TEXT,
    title VARCHAR(255),
    department VARCHAR(100),
    is_hiring_manager BOOLEAN DEFAULT false,
    is_recruiter BOOLEAN DEFAULT false,
    source VARCHAR(50),
    confidence_score INTEGER,
    email_verified BOOLEAN DEFAULT false,
    last_verified_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Outreach Emails table
CREATE TABLE outreach_emails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    application_id UUID REFERENCES applications(id),
    contact_id UUID REFERENCES contacts(id),
    to_email TEXT NOT NULL,
    to_name TEXT,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    tone VARCHAR(20) DEFAULT 'professional',
    email_type VARCHAR(20) DEFAULT 'cold',
    ai_prompt TEXT,
    ai_model VARCHAR(50),
    generation_params JSONB,
    status VARCHAR(20) DEFAULT 'draft',
    sent_at TIMESTAMP,
    opened_at TIMESTAMP,
    replied_at TIMESTAMP,
    original_body TEXT,
    user_edited BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50),
    title TEXT,
    body TEXT,
    related_application_id UUID REFERENCES applications(id),
    related_job_id UUID REFERENCES discovered_jobs(id),
    email_sent BOOLEAN DEFAULT false,
    push_sent BOOLEAN DEFAULT false,
    email_sent_at TIMESTAMP,
    push_sent_at TIMESTAMP,
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Activity Log table
CREATE TABLE activity_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_type VARCHAR(50),
    description TEXT,
    related_application_id UUID REFERENCES applications(id),
    related_company_id UUID REFERENCES companies(id),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_company_name ON applications(company_name);
CREATE INDEX idx_applications_applied_at ON applications(applied_at);
CREATE INDEX idx_parsed_emails_user_id ON parsed_emails(user_id);
CREATE INDEX idx_parsed_emails_type ON parsed_emails(email_type);
CREATE INDEX idx_parsed_emails_processed ON parsed_emails(processed);
CREATE INDEX idx_discovered_jobs_active ON discovered_jobs(is_active);
CREATE INDEX idx_discovered_jobs_company ON discovered_jobs(company_name);
CREATE INDEX idx_discovered_jobs_posted ON discovered_jobs(posted_at);
CREATE INDEX idx_contacts_company ON contacts(company_id);
CREATE INDEX idx_contacts_email ON contacts(email);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_activity_log_user ON activity_log(user_id);
CREATE INDEX idx_activity_log_created ON activity_log(created_at);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE parsed_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can only see their own data" ON users
    FOR ALL USING (auth.uid()::text = id::text);

CREATE POLICY "Users can only see their own resumes" ON resumes
    FOR ALL USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can only see their own applications" ON applications
    FOR ALL USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can only see their own emails" ON parsed_emails
    FOR ALL USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can only see their own alerts" ON job_alerts
    FOR ALL USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can only see their own outreach" ON outreach_emails
    FOR ALL USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can only see their own notifications" ON notifications
    FOR ALL USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can only see their own activity" ON activity_log
    FOR ALL USING (auth.uid()::text = user_id::text);
