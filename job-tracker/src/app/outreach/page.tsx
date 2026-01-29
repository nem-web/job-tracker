'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Sparkles, Copy, Check, Mail, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Application } from '@/types';

const emailTypes = [
  { value: 'cold', label: 'Cold Outreach', description: 'First contact with company' },
  { value: 'referral', label: 'Referral Request', description: 'Ask for a referral' },
  { value: 'followup', label: 'Follow-up', description: 'Follow up on application' },
  { value: 'thankyou', label: 'Thank You', description: 'Post-interview thank you' },
];

const tones = [
  { value: 'formal', label: 'Formal', description: 'Professional and structured' },
  { value: 'friendly', label: 'Friendly', description: 'Warm but professional' },
  { value: 'concise', label: 'Concise', description: 'Brief and to the point' },
];

export default function OutreachPage() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  
  const [formData, setFormData] = useState({
    applicationId: '',
    emailType: 'cold',
    tone: 'professional',
    recipientName: '',
    recipientTitle: '',
    additionalContext: '',
  });

  const [generatedEmail, setGeneratedEmail] = useState<{
    subject: string;
    body: string;
    aiMetadata?: { model: string; tokensUsed: number };
  } | null>(null);

  // Fetch user's applications
  const { data: applications } = useQuery<Application[]>({
    queryKey: ['applications'],
    queryFn: async () => {
      const res = await fetch('/api/applications');
      if (!res.ok) throw new Error('Failed to fetch applications');
      return res.json();
    },
    enabled: !!session,
  });

  const generateMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/ai/generate-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to generate email');
      return res.json();
    },
    onSuccess: (data) => {
      setGeneratedEmail(data);
      toast({
        title: 'Email generated!',
        description: 'Your personalized email is ready.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleGenerate = () => {
    if (!formData.applicationId) {
      toast({
        title: 'Select an application',
        description: 'Please select a job application first.',
        variant: 'destructive',
      });
      return;
    }
    generateMutation.mutate(formData);
  };

  const handleCopy = () => {
    if (generatedEmail) {
      navigator.clipboard.writeText(
        `Subject: ${generatedEmail.subject}\n\n${generatedEmail.body}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: 'Copied to clipboard!' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">AI Email Generator</h1>
        <p className="text-muted-foreground">
          Generate personalized outreach emails with AI
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Email Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Application Select */}
            <div className="space-y-2">
              <Label htmlFor="application">
                Job Application <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.applicationId}
                onValueChange={(value) =>
                  setFormData({ ...formData, applicationId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select an application" />
                </SelectTrigger>
                <SelectContent>
                  {applications?.map((app) => (
                    <SelectItem key={app.id} value={app.id}>
                      {app.companyName} - {app.jobTitle}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Email Type */}
            <div className="space-y-2">
              <Label>Email Type</Label>
              <Select
                value={formData.emailType}
                onValueChange={(value) =>
                  setFormData({ ...formData, emailType: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {emailTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {emailTypes.find((t) => t.value === formData.emailType)?.description}
              </p>
            </div>

            {/* Tone */}
            <div className="space-y-2">
              <Label>Tone</Label>
              <Select
                value={formData.tone}
                onValueChange={(value) =>
                  setFormData({ ...formData, tone: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tones.map((tone) => (
                    <SelectItem key={tone.value} value={tone.value}>
                      {tone.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {tones.find((t) => t.value === formData.tone)?.description}
              </p>
            </div>

            {/* Recipient Info */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="recipientName">Recipient Name (optional)</Label>
                <Input
                  id="recipientName"
                  placeholder="e.g., John Smith"
                  value={formData.recipientName}
                  onChange={(e) =>
                    setFormData({ ...formData, recipientName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="recipientTitle">Recipient Title (optional)</Label>
                <Input
                  id="recipientTitle"
                  placeholder="e.g., Hiring Manager"
                  value={formData.recipientTitle}
                  onChange={(e) =>
                    setFormData({ ...formData, recipientTitle: e.target.value })
                  }
                />
              </div>
            </div>

            {/* Additional Context */}
            <div className="space-y-2">
              <Label htmlFor="context">Additional Context (optional)</Label>
              <Textarea
                id="context"
                placeholder="Any specific points to include..."
                rows={3}
                value={formData.additionalContext}
                onChange={(e) =>
                  setFormData({ ...formData, additionalContext: e.target.value })
                }
              />
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              className="w-full"
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate Email
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Generated Email */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Generated Email</CardTitle>
            {generatedEmail && (
              <Button variant="ghost" size="sm" onClick={handleCopy}>
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {generatedEmail ? (
              <div className="space-y-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Subject</Label>
                  <p className="font-medium">{generatedEmail.subject}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Body</Label>
                  <div className="mt-2 p-4 bg-muted rounded-lg whitespace-pre-wrap text-sm">
                    {generatedEmail.body}
                  </div>
                </div>
                {generatedEmail.aiMetadata && (
                  <div className="text-xs text-muted-foreground">
                    Generated with {generatedEmail.aiMetadata.model} •{' '}
                    {generatedEmail.aiMetadata.tokensUsed} tokens
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" className="flex-1" onClick={handleCopy}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Mail className="h-4 w-4 mr-2" />
                    Open Gmail
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Your generated email will appear here</p>
                <p className="text-sm">
                  Fill in the details and click Generate
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
