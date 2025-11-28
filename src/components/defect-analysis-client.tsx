"use client";

import { useState, useEffect, useMemo, useRef, useActionState } from 'react';
import React from 'react';
import { useFormStatus } from 'react-dom';
import Image from 'next/image';
import { Upload, FileTerminal, Wrench, Lightbulb, AlertTriangle, Loader2, Volume2 } from 'lucide-react';
import { analyzeImageAction, generateRecommendationsAction, textToSpeechAction } from '@/lib/actions';
import type { AnalysisState, RecommendationState } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { StatusBadge } from './status-badge';

function SubmitButton({ children, ...props }: React.ComponentProps<typeof Button>) {
  const { pending } = useFormStatus();
  return (
    <Button {...props} type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : props.children}
    </Button>
  );
}

function AudioPlayer({ text }: { text: string }) {
  const [audioData, setAudioData] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const handlePlay = async () => {
    if (audioData) {
      audioRef.current?.play();
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append('text', text);
    const result = await textToSpeechAction({}, formData);
    setIsLoading(false);

    if (result.result?.audioDataUri) {
      setAudioData(result.result.audioDataUri);
    } else if (result.error) {
      // Handle error
      console.error("TTS Error:", result.error);
    }
  };

  useEffect(() => {
    if (audioData && audioRef.current) {
      audioRef.current.play();
    }
  }, [audioData]);

  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    audioElement.addEventListener('play', onPlay);
    audioElement.addEventListener('pause', onPause);
    audioElement.addEventListener('ended', onEnded);

    return () => {
      audioElement.removeEventListener('play', onPlay);
      audioElement.removeEventListener('pause', onPause);
      audioElement.removeEventListener('ended', onEnded);
    };
  }, []);

  return (
    <div>
      <Button variant="ghost" size="icon" onClick={handlePlay} disabled={isLoading || isPlaying}>
        {isLoading ? <Loader2 className="animate-spin" /> : <Volume2 />}
      </Button>
      {audioData && <audio ref={audioRef} src={audioData} className="hidden" />}
    </div>
  );
}


function RecommendationForm({ analysisResult }: { analysisResult: NonNullable<AnalysisState['result']> }) {
  const initialState: RecommendationState = {};
  const [state, formAction] = useActionState(generateRecommendationsAction, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state?.error) {
      toast({
        title: 'Error',
        description: state.error,
        variant: 'destructive',
      });
    }
  }, [state, toast]);

  return (
    <Card className="bg-accent/20 border-accent/50">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Wrench /> Maintenance Recommendations
        </CardTitle>
        <CardDescription>
          Based on the detected defects, we can generate proactive maintenance recommendations.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="identifiedDefects" value={analysisResult.report} />
          <input type="hidden" name="severityAssessment" value={analysisResult.severity} />
          <div className="space-y-2">
            <Label htmlFor="deviceType">Device Type</Label>
            <Input id="deviceType" name="deviceType" placeholder="e.g., Transformer, Circuit Breaker" />
          </div>
          <SubmitButton>Generate Recommendations</SubmitButton>
        </form>
        {state.result && (
          <div className="mt-6 space-y-4 pt-4 border-t">
              <div className="flex justify-between items-start">
              <h4 className="font-semibold text-lg">Generated Advice:</h4>
              <AudioPlayer text={state.result.recommendations} />
            </div>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{state.result.recommendations}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function DefectAnalysisClient() {
  const initialState: AnalysisState = { formKey: 0 };
  const [state, formAction] = useActionState(analyzeImageAction, initialState);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const placeholderImage = useMemo(() => PlaceHolderImages.find(p => p.id === 'transformer-placeholder'), []);

  useEffect(() => {
    if (state.error) {
      toast({
        title: 'Analysis Failed',
        description: state.error,
        variant: 'destructive',
      });
    }
    if(state.result) {
        toast({
            title: 'Analysis Complete',
            description: 'The defect analysis has finished successfully.',
        });
    }
  }, [state, toast]);

  useEffect(() => {
    if (state.formKey !== initialState.formKey) {
      formRef.current?.reset();
      setImagePreview(null);
    }
  }, [state.formKey, initialState.formKey]);


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file && fileInputRef.current) {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        fileInputRef.current.files = dataTransfer.files;
        handleFileChange({ target: fileInputRef.current } as any);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="space-y-8">
      <form ref={formRef} action={formAction} className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label 
                htmlFor="image-upload" 
                className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted/50 transition-colors"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                  <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                  <p className="text-xs text-muted-foreground">PNG, JPG, or GIF</p>
                </div>
                <Input ref={fileInputRef} id="image-upload" name="image" type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
              </Label>
               {state.error && <p className="text-sm font-medium text-destructive mt-2">{state.error}</p>}
            </div>
          <Card className="overflow-hidden">
            <CardHeader className="p-0">
               <div className="bg-muted aspect-video w-full flex items-center justify-center">
                <Image
                    src={imagePreview || placeholderImage?.imageUrl || ''}
                    alt="Uploaded transformer"
                    width={800}
                    height={600}
                    className="object-contain h-full w-full"
                    data-ai-hint={placeholderImage?.imageHint}
                />
               </div>
            </CardHeader>
          </Card>
        </div>

        <SubmitButton disabled={!imagePreview}>Analyze Image</SubmitButton>
      </form>

      {useFormStatus().pending && (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {state.result && (
        <div className="space-y-6 animate-in fade-in-50">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className='flex items-center gap-2'>
                <FileTerminal />
                <CardTitle className="font-headline">Analysis Report</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                <AudioPlayer text={state.result.report} />
                <StatusBadge severity={state.result.severity} />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">{state.result.report}</p>
            </CardContent>
          </Card>

          {state.result.defectsDetected ? (
            <RecommendationForm analysisResult={state.result} />
          ) : (
            <Card className='bg-success/10 border-success/20'>
                <CardHeader className='flex-row items-center gap-2'>
                    <Lightbulb className="text-success"/>
                    <CardTitle className='text-success font-headline'>All Clear!</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className='text-success'>No defects were detected in the provided image.</p>
                </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
