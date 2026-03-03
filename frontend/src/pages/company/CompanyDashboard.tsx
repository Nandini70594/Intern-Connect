import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Users, Target, Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const navigationItems = [
  { label: "Dashboard", path: "/company/dashboard", icon: <Target className="h-5 w-5" /> },
  { label: "Post Internship", path: "/company/post", icon: <Plus className="h-5 w-5" /> },
  { label: "Applications", path: "/company/applications", icon: <Users className="h-5 w-5" /> },
  { label: "Matched Students", path: "/company/matches", icon: <Target className="h-5 w-5" /> },
];

const CompanyDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    internshipsCount: 0,
    totalApplications: 0,
    matches: 0,
  });

  useEffect(() => {
    if (!user?.name) return;

    fetch(`/api/internships/company-stats?company=${encodeURIComponent(user.name)}`)
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(() =>
        setStats({
          internshipsCount: 0,
          totalApplications: 0,
          matches: 0,
        })
      );
  }, [user]);

  return (
    <DashboardLayout navigationItems={navigationItems}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome, {user?.name}!</h1>
          <p className="text-muted-foreground">Manage your internships and connect with talented students</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Internships</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.internshipsCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Currently posted</p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Applications</CardTitle>
              <Users className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">{stats.totalApplications}</div>
              <p className="text-xs text-muted-foreground mt-1">Received applications</p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Matches</CardTitle>
              <Target className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">{stats.matches}</div>
              <p className="text-xs text-muted-foreground mt-1">Qualified candidates</p>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Post your first internship to start receiving applications from talented students.
            </p>
            <Button asChild className="bg-gradient-primary hover:opacity-90">
              <Link to="/company/post">
                <Plus className="h-4 w-4 mr-2" />
                Post Internship
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default CompanyDashboard;

