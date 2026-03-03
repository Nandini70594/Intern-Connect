import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User, CheckCircle, Target, Briefcase, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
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

const BrowseInternships = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [resume, setResume] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    const fetchInternships = async () => {
      try {
        setLoading(true);
        const res = await axios.get('http://localhost:5000/api/internships', { params: { userId: user?.id } });
        setInternships(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load internships');
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) fetchInternships();
  }, [user]);

  const handleApply = async () => {
    if (!selectedInternship || !resume) {
      toast.error('Please select internship and upload your resume');
      return;
    }
    if (coverLetter.trim().split(/\s+/).filter(Boolean).length < 50) {
      toast.error('Cover letter must have at least 50 words');
      return;
    }
    try {
      setApplying(true);
      const formData = new FormData();
      formData.append('userId', String(user?.id));
      formData.append('name', user?.name || '');
      formData.append('email', user?.email || '');
      formData.append('internshipId', String(selectedInternship.id));
      formData.append('resume', resume);
      formData.append('coverLetter', coverLetter);
      await axios.post('http://localhost:5000/api/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Application submitted successfully!');
      setInternships(prev =>
        prev.map(i =>
          i.id === selectedInternship.id
            ? { ...i, appliedByUser: true, applicantsCount: i.applicantsCount + 1 }
            : i
        )
      );
      setSelectedInternship(null);
      setResume(null);
      setCoverLetter('');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const filteredInternships = internships.filter(
    i =>
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.company.toLowerCase().includes(search.toLowerCase()) ||
      i.skills.some(skill => skill.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <DashboardLayout navigationItems={navigationItems}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Browse Internships</h1>
          <p className="text-muted-foreground">Find your perfect opportunity</p>
        </div>
        <Input
          placeholder="Search by title, company, or skills..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredInternships.length === 0 ? (
          <div className="text-center text-muted-foreground py-12">No internships found</div>
        ) : (
          <div className="space-y-4">
            {filteredInternships.map(internship => (
              <Card key={internship.id} className="shadow-card hover:shadow-elevated transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl mb-2">{internship.title}</CardTitle>
                      <div className="text-base text-gray-600 mb-1">
                        Company name: {internship.company} | Location: {internship.location}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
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
                    Required Skills: {[...(internship.skills || [])].map(skill => (
                      <Badge key={skill} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 mb-5">
                    Stipend: <span className="text-gray-700 text-base">₹{internship.stipend}</span>
                    <span className="text-gray-700 text-sm">{internship.applicantsCount} applicants</span>
                  </div>

                  <div className="flex gap-3">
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
                              Resume <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="resume"
                              type="file"
                              accept=".pdf,.doc,.docx"
                              onChange={e => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const allowedTypes = [
                                    'application/pdf',
                                    'application/msword',
                                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                                  ];
                                  if (!allowedTypes.includes(file.type)) {
                                    toast.error('Invalid file type. Only PDF, DOC/DOCX allowed.');
                                    setResume(null);
                                  } else if (file.size > 2 * 1024 * 1024) {
                                    toast.error('Resume file is too large (max 2MB)');
                                    setResume(null);
                                  } else {
                                    setResume(file);
                                  }
                                } else {
                                  setResume(null);
                                }
                              }}
                            />
                            <small className="text-muted-foreground">
                              Only PDF, DOC, DOCX (max 2MB)
                            </small>
                            {!resume && <div className="text-red-500 text-xs">Resume is required</div>}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="cover">Cover Letter</Label>
                            <Textarea
                              id="cover"
                              placeholder="Tell us why you're a great fit..."
                              value={coverLetter}
                              onChange={e => setCoverLetter(e.target.value)}
                              rows={6}
                            />
                            <small className="text-muted-foreground">
                              Minimum 50 words. Words:{' '}
                              {coverLetter.trim().split(/\s+/).filter(Boolean).length}
                            </small>
                            {coverLetter.trim().split(/\s+/).filter(Boolean).length < 50 && (
                              <div className="text-red-500 text-xs">
                                Cover letter must be at least 50 words
                              </div>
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

                    {/* The take test button logic, as it was originally */}
                    {internship.hasTest && (
                      <Button
                        variant="outline"
                        onClick={() => navigate(`/internships/${internship.id}/test`)}
                        className="self-start"
                      >
                        Take Test
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default BrowseInternships;
