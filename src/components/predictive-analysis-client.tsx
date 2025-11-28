"use client";

import { useEffect } from 'react';
import React from 'react';
import { useFormStatus, useActionState } from 'react-dom';
import { predictFailuresAction, type PredictionState } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { AlertTriangle, ShieldCheck, Wrench, Loader2 } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { StatusBadge } from './status-badge';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : "Predict Failures"}
    </Button>
  );
}

export function PredictiveAnalysisClient() {
  const initialState: PredictionState = {};
  const [state, formAction] = useActionState(predictFailuresAction, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state?.error) {
      toast({
        title: 'Prediction Failed',
        description: state.error,
        variant: 'destructive',
      });
    }
    if (state?.result) {
        toast({
            title: 'Prediction Complete',
            description: 'Future failure analysis is complete.',
        });
    }
  }, [state, toast]);

  return (
    <div className="space-y-8">
      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="historicalData">Historical Diagnostic Data</Label>
          <Textarea
            id="historicalData"
            name="historicalData"
            placeholder="Paste historical data here, including dates, conditions, maintenance records, etc."
            className="min-h-[150px]"
          />
        </div>
        <SubmitButton />
      </form>

      {useFormStatus().pending && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      )}

      {state.result && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 animate-in fade-in-50">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <AlertTriangle className="text-danger" />
                Predicted Failures
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{state.result.predictedFailures}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Wrench className="text-primary" />
                Maintenance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{state.result.maintenanceRecommendations}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <ShieldCheck className="text-warning" />
                Risk Assessment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                <StatusBadge severity={state.result.riskAssessment} />
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    The overall risk is assessed as {state.result.riskAssessment.toLowerCase()}.
                </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
