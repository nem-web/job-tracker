'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

export default function AuthErrorPage() {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');

  const errorMessages: Record<string, string> = {
    default: 'An error occurred during authentication',
    Configuration: 'There is a problem with the server configuration',
    AccessDenied: 'Access was denied',
    Verification: 'The verification token has expired or is invalid',
    OAuthSignin: 'Error starting OAuth sign in',
    OAuthCallback: 'Error completing OAuth sign in',
    OAuthCreateAccount: 'Error creating OAuth account',
    EmailCreateAccount: 'Error creating email account',
    Callback: 'Error in callback handler',
    OAuthAccountNotLinked: 'This account is already linked to another user',
    EmailSignin: 'Error sending email sign in link',
    CredentialsSignin: 'Invalid credentials',
    SessionRequired: 'Please sign in to access this page',
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-2xl">Authentication Error</CardTitle>
          <CardDescription>
            {errorMessages[error || ''] || errorMessages.default}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Link href="/auth/signin">
            <Button className="w-full">Try Again</Button>
          </Link>
          <Link href="/">
            <Button variant="outline" className="w-full">
              Go Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
