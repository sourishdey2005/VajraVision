
import { LiveInspectionClient } from '@/components/live-inspection-client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function LiveInspectionPage() {
  return (
    <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
      <Card>
        <CardHeader>
          <CardTitle className='font-headline'>Live Inspection</CardTitle>
          <CardDescription>
            Use your device's camera to perform real-time defect analysis on electrical equipment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LiveInspectionClient />
        </CardContent>
      </Card>
    </div>
  );
}
