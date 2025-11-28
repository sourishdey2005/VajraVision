
"use client";

import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { analyzeTransformerImageStream } from '@/ai/flows/analyze-transformer-image-stream';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Camera, CameraOff, Sparkles } from 'lucide-react';
import { StatusBadge } from './status-badge';

type AnalysisResult = {
  report: string;
  defectsDetected: boolean;
  severity: 'low' | 'medium' | 'high';
};

export function LiveInspectionClient() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    async function getCameraPermission() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({
            variant: 'destructive',
            title: 'Camera Not Supported',
            description: 'Your browser does not support camera access.',
        });
        setHasCameraPermission(false);
        return;
      }
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setHasCameraPermission(true);
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    }

    getCameraPermission();

    return () => {
        stream?.getTracks().forEach(track => track.stop());
    }
  }, [toast]);

  const captureFrame = (): string | null => {
    if (!videoRef.current || !canvasRef.current) return null;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (!context) return null;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg');
  };

  const handleAnalysis = async () => {
    const imageDataUri = captureFrame();
    if (!imageDataUri) {
      toast({
        title: 'Could not capture frame',
        description: 'Failed to get an image from the video stream.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const result = await analyzeTransformerImageStream({ transformerImageDataUri: imageDataUri });
      setAnalysisResult(result);
       toast({
        title: 'Analysis Complete',
        description: 'Live inspection analysis finished.',
      });
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        title: 'Analysis Failed',
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  return (
    <div className="space-y-6">
       <canvas ref={canvasRef} className="hidden"></canvas>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
            <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
            {hasCameraPermission === false && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white">
                    <CameraOff className="h-12 w-12" />
                    <p className="mt-2 text-lg font-semibold">Camera access denied</p>
                </div>
            )}
            {hasCameraPermission === null && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white">
                    <Loader2 className="h-12 w-12 animate-spin" />
                    <p className="mt-2 text-lg font-semibold">Accessing camera...</p>
                </div>
            )}
        </div>
        <div className="flex flex-col gap-4">
            <Button onClick={handleAnalysis} disabled={isAnalyzing || !hasCameraPermission} size="lg">
                {isAnalyzing ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                    <Camera className="mr-2 h-5 w-5" />
                )}
                Analyze Live Frame
            </Button>
            
            {isAnalyzing && (
                 <Card className="flex-1">
                    <CardContent className="flex h-full flex-col items-center justify-center p-6">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="mt-4 text-muted-foreground">Analyzing in real-time...</p>
                    </CardContent>
                </Card>
            )}

            {!isAnalyzing && analysisResult && (
                <Card className="animate-in fade-in-50">
                    <CardHeader className="flex flex-row items-center justify-between">
                         <CardTitle className="flex items-center gap-2">
                            <Sparkles className="text-primary"/>
                            Live Analysis Report
                         </CardTitle>
                         <StatusBadge severity={analysisResult.severity} />
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground whitespace-pre-wrap">{analysisResult.report}</p>
                    </CardContent>
                </Card>
            )}

            {!isAnalyzing && !analysisResult && hasCameraPermission &&(
                 <Card className="flex-1 border-dashed">
                    <CardContent className="flex h-full flex-col items-center justify-center p-6">
                        <div className="text-center text-muted-foreground">
                            <Sparkles className="mx-auto h-10 w-10" />
                            <p className="mt-4 font-semibold">Analysis results will appear here.</p>
                            <p className="text-sm">Click "Analyze Live Frame" to begin.</p>
                        </div>
                    </CardContent>
                </Card>
            )}
             {hasCameraPermission === false && (
                <Alert variant="destructive">
                    <CameraOff className="h-4 w-4" />
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                        Please allow camera access in your browser settings and refresh the page to use this feature.
                    </AlertDescription>
                </Alert>
            )}
        </div>
      </div>
    </div>
  );
}
