import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { User, CheckCircle, Target, Briefcase } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const navigationItems = [
  { label: 'Dashboard', path: '/student/dashboard', icon: <Target className="h-5 w-5" /> },
  { label: 'Profile', path: '/student/profile', icon: <User className="h-5 w-5" /> },
  { label: 'Skills & Portfolio', path: '/student/skills', icon: <CheckCircle className="h-5 w-5" /> },
  { label: 'Browse Internships', path: '/student/internships', icon: <Briefcase className="h-5 w-5" /> },
  { label: 'My Applications', path: '/student/applications', icon: <CheckCircle className="h-5 w-5" /> },
  { label: 'Matched Internships', path: '/student/matches', icon: <Target className="h-5 w-5" /> },
];

const StudentProfile = () => {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [education, setEducation] = useState('');
  const [certifications, setCertifications] = useState('');
  const [achievements, setAchievements] = useState('');

  // Fetch profile details on mount
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.id) return;

      try {
        const res = await axios.get(`http://localhost:5000/api/students/profile?studentId=${user.id}`);
        const data = res.data;

        setName(data.name || '');
        setEmail(data.email || '');
        setPhone(data.phone || '');
        setBio(data.bio || '');
        setEducation(data.education || '');
        setCertifications(data.certifications || '');
        setAchievements(data.achievements || '');
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to fetch profile');
      }
    };

    fetchProfile();
  }, [user]);

  // Save / Update profile handler
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      toast.error('User not found');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/students/profile', {
        studentId: user.id,
        name,
        email,
        phone,
        bio,
        education,
        certifications,
        achievements,
      });

      if (response.status === 200 || response.status === 201) {
        toast.success('Profile updated successfully!');
        localStorage.setItem('profileUpdatedAt', new Date().toISOString());
      } else {
        toast.error('Unexpected response from server.');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    }
  };

  return (
    <DashboardLayout navigationItems={navigationItems}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Profile</h1>
          <p className="text-muted-foreground">Manage your personal information</p>
        </div>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="education">Education</Label>
                <Input
                  id="education"
                  placeholder="e.g., Computer Science, VIT Pune"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  placeholder="Tell us about yourself..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="certifications">Certifications</Label>
                <Textarea
                  id="certifications"
                  placeholder="Enter certifications, comma-separated or new line separated"
                  value={certifications}
                  onChange={(e) => setCertifications(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="achievements">Achievements</Label>
                <Textarea
                  id="achievements"
                  placeholder="Enter achievements, comma-separated or new line separated"
                  value={achievements}
                  onChange={(e) => setAchievements(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex gap-3">
                <Button type="submit" className="bg-gradient-primary hover:opacity-90">
                  Save Changes
                </Button>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default StudentProfile;
