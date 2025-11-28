import { DefectAnalysisClient } from '@/components/defect-analysis-client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DefectAnalysisPage() {
  return (
    <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
      <Card>
        <CardHeader>
          <CardTitle className='font-headline'>Defect Analysis</CardTitle>
          <CardDescription>
            Upload an image of your transformer or electrical device to detect potential defects and receive diagnostic insights.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DefectAnalysisClient />
        </CardContent>
      </Card>
    </div>
  );
}
