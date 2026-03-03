import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Briefcase, CheckCircle, Target, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const navigationItems = [
  { label: 'Dashboard', path: '/student/dashboard', icon: <Target className="h-5 w-5" /> },
  { label: 'Profile', path: '/student/profile', icon: <User className="h-5 w-5" /> },
  { label: 'Skills & Portfolio', path: '/student/skills', icon: <CheckCircle className="h-5 w-5" /> },
  { label: 'Browse Internships', path: '/student/internships', icon: <Briefcase className="h-5 w-5" /> },
  { label: 'My Applications', path: '/student/applications', icon: <CheckCircle className="h-5 w-5" /> },
  { label: 'Matched Internships', path: '/student/matches', icon: <Target className="h-5 w-5" /> },
];

interface Application {
  id: number;
  internship_id: number;
  title: string;
  company: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  applied_at: string;
}

// Utility function to get message based on status
function getStatusMessage(status: 'Pending' | 'Accepted' | 'Rejected'): string {
  switch (status) {
    case 'Accepted':
      return "Congratulations! Your application has been accepted. Further details will be conveyed soon.";
    case 'Rejected':
      return "You are not eligible for the internship due to your low test score.";
    case 'Pending':
      return "Your application is under review. We will update you once the evaluation is complete.";
    default:
      return "";
  }
}

const MyApplications = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        const res = await axios.get(`/api/applications/${user.id}`);

        if (!Array.isArray(res.data)) {
          console.error('Invalid applications response:', res.data);
          setApplications([]);
          toast.error('Failed to load applications');
          return;
        }

        const formatted: Application[] = res.data.map((app: any) => ({
          id: app.id,
          internship_id: app.internship_id,
          title: app.title,
          company: app.company,
          status: app.status,
          applied_at: app.applied_at,
        }));

        setApplications(formatted);
      } catch (err: any) {
        console.error('Fetch applications error:', err);
        toast.error(err.response?.data?.message || 'Failed to load applications');
        setApplications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [user]);

  return (
    <DashboardLayout navigationItems={navigationItems}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Applications</h1>
          <p className="text-muted-foreground">Track the status of your internship applications</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Clock className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : applications.length === 0 ? (
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>No Applications Yet</CardTitle>
            </CardHeader>
            <CardContent className="text-center text-muted-foreground py-12">
              <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Start browsing internships and apply to opportunities that interest you</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {applications.map(app => (
              <Card key={app.id} className="shadow-card hover:shadow-elevated transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-lg">{app.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">{app.company}</p>
                    </div>
                    <Badge
                      variant={
                        app.status === 'Accepted'
                          ? 'success'
                          : app.status === 'Rejected'
                          ? 'destructive'
                          : 'secondary'
                      }
                    >
                      {app.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Applied on: {new Date(app.applied_at).toLocaleDateString()}
                  </p>
                  <p className={`mt-2 text-sm ${
                    app.status === 'Rejected'
                      ? 'text-red-600'
                      : app.status === 'Accepted'
                      ? 'text-green-600'
                      : 'text-gray-500'
                  }`}>
                    {getStatusMessage(app.status)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyApplications;
