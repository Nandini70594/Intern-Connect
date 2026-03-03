import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, CheckCircle, Target, Briefcase, Sparkles, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const navigationItems = [
  { label: 'Dashboard', path: '/student/dashboard', icon: <Target className="h-5 w-5" /> },
  { label: 'Profile', path: '/student/profile', icon: <User className="h-5 w-5" /> },
  { label: 'Skills & Portfolio', path: '/student/skills', icon: <CheckCircle className="h-5 w-5" /> },
  { label: 'Browse Internships', path: '/student/internships', icon: <Briefcase className="h-5 w-5" /> },
  { label: 'My Applications', path: '/student/applications', icon: <CheckCircle className="h-5 w-5" /> },
  { label: 'Matched Internships', path: '/student/matches', icon: <Target className="h-5 w-5" /> },
];

const MatchedInternships = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Application modal state
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [resume, setResume] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        if (!user?.id) return;
        setLoading(true);
        const { data } = await axios.get(`/api/matches/student/${user.id}`);
        setMatches(data);
      } catch (err) {
        console.error('Error fetching matched internships:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, [user]);

  const handleApply = async () => {
    if (!selectedInternship) return;
    if (!resume) {
      toast.error('Please upload your resume');
      return;
    }
    if (coverLetter.trim().split(/\s+/).filter(Boolean).length < 50) {
      toast.error('Cover letter must be at least 50 words');
      return;
    }
    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('userId', String(user?.id));
      formData.append('name', user?.name || '');
      formData.append('email', user?.email || '');
      formData.append('internshipId', String(selectedInternship.id));
      formData.append('resume', resume);
      formData.append('coverLetter', coverLetter);
      await axios.post('/api/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Application submitted successfully!');
      setMatches((prev) =>
        prev.map((internship) =>
          internship.id === selectedInternship.id
            ? { ...internship, appliedByUser: true, applicantsCount: internship.applicantsCount + 1 }
            : internship
        )
      );
      setSelectedInternship(null);
      setResume(null);
      setCoverLetter('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  return (
    <DashboardLayout navigationItems={navigationItems}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Matched Internships</h1>
          <p className="text-muted-foreground">Opportunities that match your skills and interests</p>
        </div>
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading matches...</div>
        ) : matches.length === 0 ? (
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-success" />
                Your Matches
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No matches yet</p>
                <p className="text-sm mt-2">
                  Add your skills and preferences to get personalized internship recommendations
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {matches.map((internship) => (
              <Card key={internship.id} className="shadow-card hover:shadow-elevated transition-shadow">
                <CardHeader>
                  <CardTitle className="text-xl mb-2">{internship.title}</CardTitle>
                  <div className="text-base text-gray-600 mb-1">
                    Company: {internship.company}  |  Location: {internship.location}
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Grey date/duration fields only */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {internship.date_posted && (
                      <span className="bg-gray-100 text-gray-800 rounded px-3 py-1 text-xs font-medium">
                        Posted: {new Date(internship.date_posted).toLocaleDateString()}
                      </span>
                    )}
                    {internship.last_date_to_apply && (
                      <span className="bg-gray-100 text-gray-800 rounded px-3 py-1 text-xs font-medium">
                        Apply Before: {new Date(internship.last_date_to_apply).toLocaleDateString()}
                      </span>
                    )}
                    {internship.duration && (
                      <span className="bg-gray-100 text-gray-800 rounded px-3 py-1 text-xs font-medium">
                        Duration: {internship.duration}
                      </span>
                    )}
                  </div>
                  Description: <p className="text-muted-foreground mb-3">{internship.description}</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    Required Skills: {(internship.skills || []).map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 mb-5">
                    Stipend: <span className="text-gray-700 text-base">₹{internship.stipend}</span>
                    <span className="text-gray-700 text-sm">
                      {internship.applicantsCount} applicants
                    </span>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        className="bg-gradient-primary hover:opacity-90"
                        disabled={internship.appliedByUser}
                        onClick={() => setSelectedInternship(internship)}
                      >
                        {internship.appliedByUser ? 'Applied' : 'Apply Now'}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Apply to {selectedInternship?.title}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-5">
                        <div className="p-3 rounded bg-muted mb-4">
                          <div><b>Name:</b> {user?.name}</div>
                          <div><b>Email:</b> {user?.email}</div>
                        </div>
                        <div className="space-y-2">
  <Label htmlFor="resume">
    Resume (PDF, DOC, DOCX) <span className="text-red-500">*</span>
  </Label>
  <input
    id="resume"
    type="file"
    accept=".pdf,.doc,.docx"
    onChange={e => {
      const file = e.target.files?.[0];
      if (file) {
        const allowedTypes = [
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ];
        if (!allowedTypes.includes(file.type)) {
          toast.error("Invalid file type. Only PDF, DOC, DOCX allowed.");
          setResume(null);
        } else if (file.size > 2 * 1024 * 1024) {
          toast.error("File too large (max 2MB)");
          setResume(null);
        } else {
          setResume(file);
        }
      } else {
        setResume(null);
      }
    }}
    className="w-full p-2 border rounded"
  />
  <small className="text-muted-foreground">
    Only PDF, DOC, DOCX files, max 2MB.
  </small>
  {!resume && <p className="text-xs text-red-500">Resume is required</p>}
</div>

                        <div className="space-y-2">
                          <Label htmlFor="coverLetter">Cover Letter (min 50 words)</Label>
                          <Textarea
                            id="coverLetter"
                            rows={6}
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                            className="w-full p-2 border rounded"
                          />
                          {coverLetter.trim().split(/\s+/).filter(Boolean).length < 50 && (
                            <p className="text-xs text-red-500">Cover letter must be at least 50 words</p>
                          )}
                        </div>
                        <Button
                          onClick={handleApply}
                          disabled={
                            applying ||
                            !resume ||
                            coverLetter.trim().split(/\s+/).filter(Boolean).length < 50
                          }
                          className="w-full bg-gradient-primary hover:opacity-90"
                        >
                          {applying ? <Loader2 className="animate-spin h-5 w-5" /> : 'Submit Application'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MatchedInternships;
