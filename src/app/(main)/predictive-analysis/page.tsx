import { PredictiveAnalysisClient } from '@/components/predictive-analysis-client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function PredictiveAnalysisPage() {
  return (
    <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
       <Card>
        <CardHeader>
          <CardTitle className='font-headline'>Predictive Analysis Tool</CardTitle>
          <CardDescription>
            Input historical diagnostic data to predict future failures and receive a risk assessment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PredictiveAnalysisClient />
        </CardContent>
      </Card>
    </div>
  );
}
