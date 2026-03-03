import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Inbox, Target, Plus, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const getSecureResumeUrl = (filename: string) => `/api/resume/${encodeURIComponent(filename)}`;

const navigationItems = [
  { label: 'Dashboard', path: '/company/dashboard', icon: <Target className="h-5 w-5" /> },
  { label: 'Post Internship', path: '/company/post', icon: <Plus className="h-5 w-5" /> },
  { label: 'Applications', path: '/company/applications', icon: <Users className="h-5 w-5" /> },
  { label: 'Matched Students', path: '/company/matches', icon: <Target className="h-5 w-5" /> },
];

const ApplicantModal = ({ app, onAccept, onReject, onClose }) => {
  const filename = app.resume_path?.split(/[/\\]/).pop() || '';
  const downloadUrl = getSecureResumeUrl(filename);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div
        className="bg-white border border-gray-200 rounded-xl shadow-2xl w-full max-w-lg relative"
        style={{ maxHeight: '90vh', overflowY: 'auto', marginTop: '2vh', marginBottom: '2vh' }}
      >
        <div className="p-7">
          <button
            className="absolute top-3 right-4 text-gray-400 hover:text-gray-700 font-bold text-2xl focus:outline-none"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
          <div className="flex items-center mb-1 space-x-3">
            <div className="rounded-full bg-blue-100 text-blue-700 h-12 w-12 flex items-center justify-center text-xl font-semibold uppercase shadow">
              {app.student_name.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{app.student_name}</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm mt-4 mb-4">
            <div className="bg-blue-50 rounded-md p-2">
              <strong>Education:</strong> {app.student_education}
            </div>
            <div className="bg-blue-50 rounded-md p-2">
              <strong>Phone:</strong> {app.student_phone}
            </div>
            <div className="bg-blue-50 rounded-md p-2">
              <strong>Email:</strong> {app.student_email}
            </div>
          </div>
          <div className="bg-gray-100 rounded-md p-2 mb-3">
            <strong>Applied On:</strong> {new Date(app.applied_at).toLocaleDateString()}
          </div>
          {app.cover_letter && (
            <div className="bg-yellow-50 rounded-lg p-4 mt-2 mb-3 border border-yellow-100">
              <div className="font-medium mb-1 text-yellow-900">Cover Letter:</div>
              <div className="whitespace-pre-line text-gray-700">{app.cover_letter}</div>
            </div>
          )}
          {app.test_score !== undefined && (
            <div className="bg-green-50 rounded-md p-2 mb-2">
              <strong>Test Score:</strong> {app.test_score}
            </div>
          )}
          {app.test_status && (
            <div className="bg-blue-50 rounded-md p-2 mb-2">
              <strong>Test Result:</strong> {app.test_status === 'passed' ? "Passed" : "Failed"}
            </div>
          )}
          {filename && (
            <div className="mt-2">
              <a
                href={downloadUrl}
                download
                className="inline-block bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition font-medium"
              >
                Download Resume
              </a>
            </div>
          )}
          <div className="flex justify-end space-x-3 mt-6">
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => onAccept(app)}
              disabled={app.status === 'Accepted'}
            >
              {app.status === 'Accepted' ? 'Accepted' : 'Accept'}
            </Button>
            <Button
              variant="destructive"
              onClick={() => onReject(app)}
              disabled={app.status === 'Rejected'}
            >
              {app.status === 'Rejected' ? 'Rejected' : 'Reject'}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ViewApplications = () => {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchInternships = async () => {
    if (!user?.name) return;
    try {
      const params = new URLSearchParams({ company: user.name });
      if (search) params.append('search', search);
      const res = await fetch(`/api/internships/applications-summary?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch internships');
      const data = await res.json();
      setInternships(data.internships || []);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const fetchApplications = async (internshipId) => {
    try {
      const res = await fetch(`/api/internships/${internshipId}/applicants`);
      if (!res.ok) throw new Error('Failed to fetch applicants');
      const data = await res.json();
      const mappedApps = data.applicants.map(app => ({
        ...app,
        id: app.application_id,
        test_score: app.test_score,
        test_status: app.test_status,
      }));
      setApplications(mappedApps);
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    fetchInternships();
  }, [user, search]);

  useEffect(() => {
    if (selectedInternship) {
      fetchApplications(selectedInternship.id);
    } else {
      setApplications([]);
      setSelectedApp(null);
    }
  }, [selectedInternship]);

  const updateApplicationStatus = async (app, status) => {
    try {
      const res = await fetch(`/api/applications/${app.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      setApplications(apps =>
        apps.map(a => (a.id === app.id ? { ...a, status } : a))
      );
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const handleAccept = async (app) => {
    try {
      await updateApplicationStatus(app, 'Accepted');
      toast.success('Application accepted');
      setSelectedApp(prev => prev ? { ...prev, status: 'Accepted' } : null);
    } catch {}
  };

  const handleReject = async (app) => {
    try {
      await updateApplicationStatus(app, 'Rejected');
      toast.success('Application rejected');
      setSelectedApp(prev => prev ? { ...prev, status: 'Rejected' } : null);
    } catch {}
  };

  return selectedInternship ? (
    <DashboardLayout navigationItems={navigationItems}>
      <div className="space-y-6">
        <Button variant="outline" onClick={() => setSelectedInternship(null)}>
          ← Back to Internships
        </Button>
        <h1 className="text-2xl font-bold mb-4">
          Applicants for: <span className="text-blue-700">{selectedInternship.title}</span>
        </h1>
        {applications.length === 0 ? (
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>No Applicants</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">No applications yet for this internship.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {applications.map((app) => (
              <div
                key={app.id}
                className="bg-white shadow rounded-xl p-5 flex flex-col items-center hover:shadow-lg transition"
              >
                <CardHeader>
                  <CardTitle>{app.student_name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => setSelectedApp(app)}
                    className="bg-indigo-600 hover:bg-indigo-700 px-5 py-2 rounded-lg font-medium"
                  >
                    View
                  </Button>
                </CardContent>
              </div>
            ))}
          </div>
        )}
        {selectedApp && (
          <ApplicantModal
            app={selectedApp}
            onAccept={handleAccept}
            onReject={handleReject}
            onClose={() => setSelectedApp(null)}
          />
        )}
      </div>
    </DashboardLayout>
  ) : (
    <DashboardLayout navigationItems={navigationItems}>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold mb-2">Applications</h1>
        <p className="text-muted-foreground">Review internships and applicants</p>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
          <div className="relative w-full max-w-xl">
            <input
              type="text"
              className="pl-10 pr-4 py-2 w-full rounded-xl shadow border border-gray-300 focus:ring focus:border-purple-400 transition"
              placeholder="🔍 Search internships…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ backgroundColor: '#f6f8fa' }}
            />
          </div>
          <span className="text-gray-600 text-sm font-medium ml-2">Showing {internships.length} internships</span>
        </div>
        {internships.length === 0 ? (
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Internships</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-12 text-muted-foreground">
              <Inbox className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No internships found</p>
              <p className="text-sm mt-2">Post internships to receive applications</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {internships.map((internship) => (
              <div
                key={internship.id}
                className="bg-white shadow-md rounded-xl p-6 flex flex-col justify-between hover:shadow-lg transition"
              >
                <div>
                  <h2 className="text-xl font-bold text-blue-800 mb-2">{internship.title}</h2>
                  <span className="text-gray-700 text-xs font-semibold">
                    Location: {internship.location} | Stipend: ₹{Number(internship.stipend).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <span className="text-gray-700 font-semibold">Applicants: </span>
                    <span className="font-bold text-gray-900">{internship.applicantCount}</span>
                  </div>
                  <Button
                    style={{
                      background: '#ede9fe',
                      color: '#6d28d9',
                      transition: 'background 0.2s ease, color 0.2s ease',
                    }}
                    className="px-4 py-2 rounded-lg font-medium border border-purple-300 shadow hover:bg-purple-300 hover:text-purple-900 active:bg-purple-400 active:text-purple-900"
                    onClick={() => setSelectedInternship(internship)}
                  >
                    View All Applicants
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ViewApplications;

