import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import OpenAI from 'openai';
import { db } from '@/db';
import { applications, resumes } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

const generateEmailSchema = z.object({
  applicationId: z.string().uuid(),
  emailType: z.enum(['cold', 'referral', 'followup', 'thankyou']),
  tone: z.enum(['formal', 'friendly', 'concise']).default('professional'),
  recipientName: z.string().optional(),
  recipientTitle: z.string().optional(),
  additionalContext: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validated = generateEmailSchema.parse(body);

    // Get user's OpenAI API key or use default
    const user = await db.query.users.findFirst({
      where: eq(db.users.id, session.user.id),
    });

    const openaiApiKey = user?.openaiApiKey || process.env.OPENAI_API_KEY;
    if (!openaiApiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 400 }
      );
    }

    const openai = new OpenAI({ apiKey: openaiApiKey });

    // Get application details
    const application = await db.query.applications.findFirst({
      where: eq(applications.id, validated.applicationId),
    });

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    // Get user's primary resume
    const userResume = await db.query.resumes.findFirst({
      where: eq(resumes.userId, session.user.id),
    });

    // Build the prompt
    const prompt = buildEmailPrompt({
      application,
      resume: userResume,
      emailType: validated.emailType,
      tone: validated.tone,
      recipientName: validated.recipientName,
      recipientTitle: validated.recipientTitle,
      additionalContext: validated.additionalContext,
      userName: user?.name || session.user.name || 'Job Seeker',
    });

    // Generate email with OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are an expert career coach who writes compelling, personalized job application emails. Your emails are concise, professional, and tailored to the specific role and company.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 800,
    });

    const generatedContent = completion.choices[0].message.content;
    
    // Parse subject and body from the generated content
    const { subject, body } = parseEmailContent(generatedContent || '');

    return NextResponse.json({
      subject,
      body,
      emailType: validated.emailType,
      tone: validated.tone,
      aiMetadata: {
        model: 'gpt-4o-mini',
        tokensUsed: completion.usage?.total_tokens || 0,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error generating email:', error);
    return NextResponse.json(
      { error: 'Failed to generate email' },
      { status: 500 }
    );
  }
}

function buildEmailPrompt({
  application,
  resume,
  emailType,
  tone,
  recipientName,
  recipientTitle,
  additionalContext,
  userName,
}: {
  application: any;
  resume: any;
  emailType: string;
  tone: string;
  recipientName?: string;
  recipientTitle?: string;
  additionalContext?: string;
  userName: string;
}) {
  const typeDescriptions: Record<string, string> = {
    cold: 'a cold outreach email expressing interest in the role',
    referral: 'a referral request email asking for a referral',
    followup: 'a follow-up email after applying',
    thankyou: 'a thank you email after an interview',
  };

  const toneInstructions: Record<string, string> = {
    formal: 'Use formal, professional language suitable for corporate environments.',
    friendly: 'Use warm but professional language that shows personality.',
    concise: 'Be brief and to the point. Use bullet points where appropriate.',
  };

  return `
Write ${typeDescriptions[emailType]} for the following job application.

SENDER INFORMATION:
Name: ${userName}
${resume ? `
Resume Highlights:
- Skills: ${resume.skills?.join(', ') || 'Not specified'}
- Experience: ${resume.experience || 'Not specified'}
- Education: ${resume.education || 'Not specified'}
` : ''}

JOB DETAILS:
Company: ${application.companyName}
Role: ${application.jobTitle}
${application.jobDescription ? `Description: ${application.jobDescription.substring(0, 500)}` : ''}

RECIPIENT:
${recipientName ? `Name: ${recipientName}` : 'Name: Hiring Manager'}
${recipientTitle ? `Title: ${recipientTitle}` : ''}

${additionalContext ? `ADDITIONAL CONTEXT: ${additionalContext}` : ''}

TONE: ${toneInstructions[tone]}

GUIDELINES:
- Keep the email under 200 words
- Show genuine interest in the specific company and role
- Highlight 2-3 most relevant skills/experiences
- Include a clear call-to-action
- Avoid generic phrases like "I am writing to apply"
- Make it feel personal and authentic

FORMAT:
Subject: [Write an engaging subject line]

[Email body]

Make sure the subject line is compelling and the email body is well-structured with appropriate paragraphs.
`;
}

function parseEmailContent(content: string): { subject: string; body: string } {
  const lines = content.split('\n');
  let subject = '';
  let body = '';
  let inBody = false;

  for (const line of lines) {
    if (line.toLowerCase().startsWith('subject:')) {
      subject = line.replace(/^subject:/i, '').trim();
    } else if (line.trim() === '' && subject && !inBody) {
      inBody = true;
    } else if (inBody) {
      body += line + '\n';
    }
  }

  // If no clear subject found, use first line
  if (!subject && lines.length > 0) {
    subject = lines[0].replace(/^subject:/i, '').trim();
    body = lines.slice(1).join('\n').trim();
  }

  return {
    subject: subject || 'Application for Position',
    body: body.trim() || content,
  };
}
