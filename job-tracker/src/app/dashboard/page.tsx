'use client';

import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Briefcase,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Plus,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { formatDateRelative, getStatusColor, getStatusLabel } from '@/lib/utils';

interface DashboardStats {
  total: number;
  byStatus: Record<string, number>;
  responseRate: number;
  interviewRate: number;
  recentApplications: Application[];
}

interface Application {
  id: string;
  companyName: string;
  jobTitle: string;
  status: string;
  appliedAt: string;
  jobType: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();

  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/stats');
      if (!res.ok) throw new Error('Failed to fetch stats');
      return res.json();
    },
    enabled: !!session,
  });

  if (status === 'loading') {
    return <DashboardSkeleton />;
  }

  if (!session) {
    redirect('/auth/signin');
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {session.user?.name?.split(' ')[0] || 'there'}!
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/applications/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Application
            </Button>
          </Link>
          <Link href="/discover">
            <Button variant="outline" className="gap-2">
              <Sparkles className="h-4 w-4" />
              Discover Jobs
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Applications"
          value={stats?.total || 0}
          icon={<Briefcase className="h-4 w-4" />}
          trend="+12%"
          trendUp={true}
        />
        <StatCard
          title="Response Rate"
          value={`${stats?.responseRate || 0}%`}
          icon={<TrendingUp className="h-4 w-4" />}
          description="Applications with responses"
        />
        <StatCard
          title="Interviews"
          value={stats?.byStatus?.interview || 0}
          icon={<CheckCircle2 className="h-4 w-4" />}
          description="Total interview invites"
        />
        <StatCard
          title="Active Applications"
          value={(stats?.byStatus?.applied || 0) + (stats?.byStatus?.screening || 0)}
          icon={<Clock className="h-4 w-4" />}
          description="Awaiting response"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Status Breakdown */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Application Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.byStatus && Object.entries(stats.byStatus).length > 0 ? (
                Object.entries(stats.byStatus)
                  .sort(([, a], [, b]) => b - a)
                  .map(([status, count]) => (
                    <div key={status} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(status)}>
                            {getStatusLabel(status)}
                          </Badge>
                          <span className="text-muted-foreground">
                            {Math.round((count / stats.total) * 100)}%
                          </span>
                        </div>
                        <span className="font-medium">{count}</span>
                      </div>
                      <Progress
                        value={(count / stats.total) * 100}
                        className="h-2"
                      />
                    </div>
                  ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No applications yet</p>
                  <Link href="/applications/new">
                    <Button variant="link" className="mt-2">
                      Add your first application
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/applications">
              <Button variant="outline" className="w-full justify-between">
                View All Applications
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/resumes">
              <Button variant="outline" className="w-full justify-between">
                Manage Resumes
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/outreach">
              <Button variant="outline" className="w-full justify-between">
                Generate Outreach Email
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/settings">
              <Button variant="outline" className="w-full justify-between">
                Configure Settings
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent Applications */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Applications</CardTitle>
          <Link href="/applications">
            <Button variant="ghost" size="sm">
              View All
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {stats?.recentApplications && stats.recentApplications.length > 0 ? (
            <div className="space-y-4">
              {stats.recentApplications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                      {app.companyName[0]}
                    </div>
                    <div>
                      <p className="font-medium">{app.jobTitle}</p>
                      <p className="text-sm text-muted-foreground">
                        {app.companyName} • {formatDateRelative(app.appliedAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge className={getStatusColor(app.status)}>
                      {getStatusLabel(app.status)}
                    </Badge>
                    <Badge variant="outline">
                      {app.jobType === 'internship' ? 'Internship' : 'Full-time'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No applications yet</p>
              <p className="text-sm">Start tracking your job search today</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  trend,
  trendUp,
  description,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
  description?: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">{icon}</div>
          {trend && (
            <span
              className={`text-xs font-medium ${
                trendUp ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {trend}
            </span>
          )}
        </div>
        <div className="mt-4">
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-muted-foreground">{title}</p>
          {description && (
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="h-8 w-48 bg-muted rounded animate-pulse" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="h-16 bg-muted rounded animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
