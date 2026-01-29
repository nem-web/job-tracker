import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/db';
import { applications, statusHistory } from '@/db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { z } from 'zod';

// GET /api/applications - List all applications for the user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const jobType = searchParams.get('jobType');

    let query = db.query.applications.findMany({
      where: eq(applications.userId, session.user.id),
      orderBy: [desc(applications.appliedAt)],
    });

    const results = await query;
    
    // Apply filters in memory since we're using query builder
    let filtered = results;
    if (status && status !== 'all') {
      filtered = filtered.filter(app => app.status === status);
    }
    if (jobType && jobType !== 'all') {
      filtered = filtered.filter(app => app.jobType === jobType);
    }

    return NextResponse.json(filtered);
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
}

// POST /api/applications - Create a new application
const createApplicationSchema = z.object({
  companyName: z.string().min(1),
  jobTitle: z.string().min(1),
  jobType: z.enum(['full_time', 'internship', 'contract']).default('full_time'),
  location: z.string().optional(),
  isRemote: z.boolean().default(false),
  jobUrl: z.string().url().optional(),
  jobDescription: z.string().optional(),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  salaryCurrency: z.string().default('INR'),
  appliedAt: z.string().datetime().optional(),
  notes: z.string().optional(),
  resumeId: z.string().uuid().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validated = createApplicationSchema.parse(body);

    // Create application
    const [application] = await db
      .insert(applications)
      .values({
        ...validated,
        userId: session.user.id,
        status: 'applied',
        appliedAt: validated.appliedAt ? new Date(validated.appliedAt) : new Date(),
      })
      .returning();

    // Create initial status history
    await db.insert(statusHistory).values({
      applicationId: application.id,
      status: 'applied',
      source: 'manual',
      notes: 'Application created manually',
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating application:', error);
    return NextResponse.json(
      { error: 'Failed to create application' },
      { status: 500 }
    );
  }
}
