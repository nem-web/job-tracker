'use client';

import { useEffect } from 'react';
import { getProviders, signIn, useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Briefcase, Chrome, Loader2 } from 'lucide-react';

export default function SignInPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';
  const error = searchParams.get('error');

  useEffect(() => {
    if (session) {
      router.push(callbackUrl);
    }
  }, [session, router, callbackUrl]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Briefcase className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Welcome to JobTracker</CardTitle>
          <CardDescription>
            Sign in to start tracking your job applications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm text-center">
              {error === 'OAuthSignin' && 'Error starting OAuth sign in'}
              {error === 'OAuthCallback' && 'Error completing OAuth sign in'}
              {error === 'OAuthCreateAccount' && 'Error creating account'}
              {error === 'EmailCreateAccount' && 'Error creating email account'}
              {error === 'Callback' && 'Error in callback'}
              {error === 'OAuthAccountNotLinked' && 'Account already linked to another user'}
              {error === 'EmailSignin' && 'Error sending email sign in'}
              {error === 'CredentialsSignin' && 'Invalid credentials'}
              {error === 'SessionRequired' && 'Please sign in to access this page'}
              {!['OAuthSignin', 'OAuthCallback', 'OAuthCreateAccount', 'EmailCreateAccount', 'Callback', 'OAuthAccountNotLinked', 'EmailSignin', 'CredentialsSignin', 'SessionRequired'].includes(error) && 'An error occurred during sign in'}
            </div>
          )}

          <Button
            variant="outline"
            className="w-full"
            onClick={() => signIn('google', { callbackUrl })}
          >
            <Chrome className="h-4 w-4 mr-2" />
            Sign in with Google
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            <p>By signing in, you agree to our</p>
            <p>
              <a href="#" className="underline hover:text-foreground">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="underline hover:text-foreground">
                Privacy Policy
              </a>
            </p>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-center text-muted-foreground">
              Free forever. No credit card required.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
