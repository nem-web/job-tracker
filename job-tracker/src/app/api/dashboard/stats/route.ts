import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/db';
import { applications } from '@/db/schema';
import { eq, desc, sql } from 'drizzle-orm';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all applications for the user
    const userApplications = await db.query.applications.findMany({
      where: eq(applications.userId, session.user.id),
      orderBy: [desc(applications.appliedAt)],
      limit: 5,
    });

    // Calculate stats
    const total = userApplications.length;
    
    const byStatus: Record<string, number> = {};
    userApplications.forEach((app) => {
      byStatus[app.status] = (byStatus[app.status] || 0) + 1;
    });

    // Calculate response rate (applications that moved beyond 'applied')
    const responded = userApplications.filter((app) =>
      ['screening', 'interview', 'technical', 'offer', 'accepted', 'rejected'].includes(
        app.status
      )
    ).length;
    const responseRate = total > 0 ? Math.round((responded / total) * 100) : 0;

    // Calculate interview rate
    const interviews = userApplications.filter((app) =>
      ['interview', 'technical', 'offer', 'accepted'].includes(app.status)
    ).length;
    const interviewRate = total > 0 ? Math.round((interviews / total) * 100) : 0;

    // Calculate offer rate
    const offers = userApplications.filter((app) =>
      ['offer', 'accepted'].includes(app.status)
    ).length;
    const offerRate = total > 0 ? Math.round((offers / total) * 100) : 0;

    return NextResponse.json({
      total,
      byStatus,
      responseRate,
      interviewRate,
      offerRate,
      recentApplications: userApplications.slice(0, 5),
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}
