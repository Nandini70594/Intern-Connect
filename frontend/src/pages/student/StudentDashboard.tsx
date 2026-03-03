import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, CheckCircle, Target } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const navigationItems = [
  { label: 'Dashboard', path: '/student/dashboard', icon: <Target className="h-5 w-5" /> },
  { label: 'Profile', path: '/student/profile', icon: <User className="h-5 w-5" /> },
  { label: 'Skills & Portfolio', path: '/student/skills', icon: <CheckCircle className="h-5 w-5" /> },
  { label: 'Browse Internships', path: '/student/internships', icon: <Target className="h-5 w-5" /> },
  { label: 'My Applications', path: '/student/applications', icon: <CheckCircle className="h-5 w-5" /> },
  { label: 'Matched Internships', path: '/student/matches', icon: <Target className="h-5 w-5" /> },
];

const StudentDashboard = () => {
  const { user } = useAuth();
  const [applicationsCount, setApplicationsCount] = useState(0);
  const [matchesCount, setMatchesCount] = useState(0);
  const [profileScore, setProfileScore] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    if (!user?.id) return;
    try {
      const [appsRes, matchesRes, profileRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/applications/count`, { params: { studentId: user.id } }).catch(() => ({ data: { count: 0 } })),
        axios
          .get(`http://localhost:5000/api/matches/student/${user.id}`)
          .then((res) => ({ data: { count: res.data.length } }))
          .catch(() => ({ data: { count: 0 } })),
        axios.get(`http://localhost:5000/api/students/profile-score?studentId=${user.id}`).catch(() => ({ data: { score: 0 } })),
      ]);

      setApplicationsCount(appsRes.data.count || 0);
      setMatchesCount(matchesRes.data.count || 0);
      setProfileScore(profileRes.data.score || 0);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  useEffect(() => {
    const onStorageChange = (event) => {
      if (event.key === 'profileUpdatedAt') {
        fetchDashboardData();
      }
    };

    window.addEventListener('storage', onStorageChange);

    return () => window.removeEventListener('storage', onStorageChange);
  }, []);

  if (loading) {
    return (
      <DashboardLayout navigationItems={navigationItems}>
        <div className="text-center py-20 text-muted-foreground">Loading dashboard...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout navigationItems={navigationItems}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}!</h1>
          <p className="text-muted-foreground">Here's an overview of your internship journey</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Applications */}
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Applications</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{applicationsCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Total applications sent</p>
            </CardContent>
          </Card>

          {/* Matches */}
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Matches</CardTitle>
              <Target className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">{matchesCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Skills-based matches</p>
            </CardContent>
          </Card>

          {/* Profile Score */}
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Profile Score</CardTitle>
              <User className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">{profileScore}%</div>
              <p className="text-xs text-muted-foreground mt-1">Complete your profile</p>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-muted-foreground">• Complete your profile to increase visibility</p>
              <p className="text-muted-foreground">• Add your skills and portfolio to get better matches</p>
              <p className="text-muted-foreground">• Browse available internships and start applying</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
