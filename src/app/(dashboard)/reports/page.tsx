'use client';

import { useState, useTransition } from 'react';
import { getCommunicationSummary, getSentimentAnalysis } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { mockCommunicationsData } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2, Smile, Frown, Meh } from 'lucide-react';

type SentimentResult = {
  sentiment: string | null;
  score: number | null;
};

export default function ReportsPage() {
  const { toast } = useToast();
  const [isSummaryPending, startSummaryTransition] = useTransition();
  const [isSentimentPending, startSentimentTransition] = useTransition();
  
  const [summary, setSummary] = useState<string>('');
  const [sentimentResult, setSentimentResult] = useState<SentimentResult>({ sentiment: null, score: null });

  const handleGenerateSummary = async (formData: FormData) => {
    startSummaryTransition(async () => {
      const result = await getCommunicationSummary(formData);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
      } else {
        setSummary(result.summary ?? '');
      }
    });
  };
  
  const handleAnalyzeSentiment = async (formData: FormData) => {
    startSentimentTransition(async () => {
      const result = await getSentimentAnalysis(formData);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
        setSentimentResult({ sentiment: null, score: null });
      } else {
        setSentimentResult({ sentiment: result.sentiment, score: result.score });
      }
    });
  };
  
  const getSentimentIcon = (sentiment: string | null) => {
    if (!sentiment) return <Meh className="h-10 w-10 text-muted-foreground" />;
    switch (sentiment.toLowerCase()) {
      case 'positive':
        return <Smile className="h-10 w-10 text-green-500" />;
      case 'negative':
        return <Frown className="h-10 w-10 text-red-500" />;
      default:
        return <Meh className="h-10 w-10 text-yellow-500" />;
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold">AI Reports</h1>
        <p className="text-muted-foreground">
          Generate summaries and analyze sentiment from your communications.
        </p>
      </div>
      <Tabs defaultValue="summary">
        <TabsList>
          <TabsTrigger value="summary">Communication Summary</TabsTrigger>
          <TabsTrigger value="sentiment">Sentiment Analysis</TabsTrigger>
        </TabsList>
        <TabsContent value="summary">
          <form action={handleGenerateSummary}>
            <Card>
              <CardHeader>
                <CardTitle>Generate Communication Summary</CardTitle>
                <CardDescription>
                  Paste your communication data below to get an AI-generated
                  summary.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  name="communicationsData"
                  rows={10}
                  defaultValue={mockCommunicationsData}
                  placeholder="Paste your messages here..."
                />
              </CardContent>
              <CardFooter>
                <Button disabled={isSummaryPending}>
                  {isSummaryPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                  )}
                  Generate Summary
                </Button>
              </CardFooter>
            </Card>
          </form>
          {summary && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Generated Summary</CardTitle>
              </CardHeader>
              <CardContent className="prose dark:prose-invert">
                <p>{summary}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        <TabsContent value="sentiment">
          <form action={handleAnalyzeSentiment}>
            <Card>
              <CardHeader>
                <CardTitle>Analyze Message Sentiment</CardTitle>
                <CardDescription>
                  Paste a message or conversation to analyze its sentiment.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  name="messages"
                  rows={6}
                  placeholder="Paste messages here..."
                />
              </CardContent>
              <CardFooter>
                <Button disabled={isSentimentPending}>
                  {isSentimentPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                  )}
                  Analyze Sentiment
                </Button>
              </CardFooter>
            </Card>
          </form>
          {sentimentResult.sentiment && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Sentiment Analysis Result</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-4">
                {getSentimentIcon(sentimentResult.sentiment)}
                <div>
                  <p className="text-2xl font-bold capitalize">{sentimentResult.sentiment}</p>
                  <p className="text-muted-foreground">Score: {sentimentResult.score?.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
