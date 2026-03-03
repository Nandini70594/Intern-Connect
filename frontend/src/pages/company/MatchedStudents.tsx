import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Target } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const navigationItems = [
  { label: 'Dashboard', path: '/company/dashboard', icon: <Target className="h-5 w-5" /> },
  { label: 'Post Internship', path: '/company/post', icon: <Target className="h-5 w-5" /> },
  { label: 'Applications', path: '/company/applications', icon: <Target className="h-5 w-5" /> },
  { label: 'Matched Students', path: '/company/matches', icon: <Target className="h-5 w-5" /> },
];

const MatchedStudents = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    if (!user?.name) return;
    fetch(`/api/matches/company?company=${encodeURIComponent(user.name)}`)
      .then((res) => res.json())
      .then((data) => setMatches(data.matches || []))
      .catch(console.error);
  }, [user]);

  // group by internship_id
  const internshipsMap = {};
  matches.forEach((match) => {
    if (!internshipsMap[match.internship_id]) {
      internshipsMap[match.internship_id] = {
        internship_id: match.internship_id,
        internship_title: match.internship_title,
        students: [],
      };
    }
    internshipsMap[match.internship_id].students.push(match);
  });
  let internships = Object.values(internshipsMap);

  // filter with search only when not viewing applicants
  if (!selectedInternship && search.trim()) {
    internships = internships.filter((intn) =>
      intn.internship_title.toLowerCase().includes(search.toLowerCase())
    );
  }

  const updateStudentStatus = async (student, status) => {
    try {
      const res = await fetch(`/api/applications/${student.application_id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      setMatches(prev =>
        prev.map(m =>
          m.student_id === student.student_id ? { ...m, status } : m
        )
      );
      toast.success(`Application ${status.toLowerCase()}`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleAccept = async (student) => {
    await updateStudentStatus(student, 'Accepted');
    setSelectedStudent(prev => prev ? { ...prev, status: 'Accepted' } : null);
  };

  const handleReject = async (student) => {
    await updateStudentStatus(student, 'Rejected');
    setSelectedStudent(prev => prev ? { ...prev, status: 'Rejected' } : null);
  };

  return (
    <DashboardLayout navigationItems={navigationItems}>
      <div className="p-4 space-y-6">
        <h1 className="text-3xl font-bold mb-2">Matched Students</h1>
        <p className="text-muted-foreground mb-6">Students whose skills align with your requirements</p>

        {!selectedInternship && (
          <div className="relative max-w-md mb-4">
            <input
              type="text"
              className="pl-10 pr-4 py-2 w-full rounded-lg shadow border border-gray-300 focus:ring focus:border-purple-400 transition"
              placeholder="🔍 Search internships..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        )}

        {!selectedInternship ? (
          internships.length === 0 ? (
            <Card className="shadow-card p-6 text-center">
              <Sparkles className="h-10 w-10 mx-auto mb-4 text-green-500" />
              <p>No matches found yet</p>
              <p className="text-sm mt-2">
                Post internships with detailed skill requirements to get matched with qualified students.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-full">
              {internships.map((intn) => (
                <div
                  key={intn.internship_id}
                  className="bg-white shadow-md rounded-xl p-6 flex flex-col justify-between hover:shadow-lg transition w-full max-w-md"
                >
                  <div>
                    <h2 className="text-xl font-bold text-blue-800 mb-2">{intn.internship_title}</h2>
                  </div>
                  <div className="my-2 text-gray-700 text-lg font-semibold">
                    Matched Students: <span className="font-bold text-gray-900">{intn.students.length}</span>
                  </div>
                  <Button
                    style={{ background: '#ede9fe', color: '#6d28d9', transition: 'background-color 0.2s, color 0.2s' }}
                    className="mt-2 px-4 py-2 rounded-lg font-medium border border-purple-300 shadow hover:bg-purple-300 hover:text-purple-900 active:bg-purple-400 active:text-purple-900"
                    onClick={() => setSelectedInternship(intn)}
                  >
                    View All Students
                  </Button>
                </div>
              ))}
            </div>
          )
        ) : (
          <>
            <Button variant="outline" onClick={() => setSelectedInternship(null)} className="mb-4">
              ← Back to Matched Internships
            </Button>
            <h2 className="text-xl font-bold mb-4 text-blue-800">{selectedInternship.internship_title}</h2>
            {selectedInternship.students.length === 0 ? (
              <p>No matched students for this internship.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-full">
                {selectedInternship.students.map((student) => (
                  <div
                    key={student.student_id}
                    className="bg-white shadow rounded-xl p-6 flex flex-col items-center hover:shadow-lg transition cursor-pointer w-full max-w-md"
                  >
                    <div className="rounded-full bg-blue-100 text-blue-700 h-12 w-12 flex items-center justify-center text-xl font-semibold uppercase mb-2 shadow">
                      {student.student_name.charAt(0)}
                    </div>
                    <div className="text-xl font-bold mb-1">{student.student_name}</div>
                    <div className="text-muted-foreground text-sm mb-2">{student.student_email}</div>
                    <Button
                      className="bg-indigo-600 hover:bg-indigo-700 px-5 py-2 rounded-lg font-medium"
                      onClick={() => setSelectedStudent(student)}
                    >
                      View
                    </Button>
                  </div>
                ))}
              </div>
            )}
            {selectedStudent && (
              <div
                key={selectedStudent.status}
                className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
              >
                <div
                  className="bg-white border border-gray-200 rounded-xl shadow-2xl w-full max-w-lg relative"
                  style={{ maxHeight: '90vh', overflowY: 'auto', marginTop: '2vh', marginBottom: '2vh' }}
                >
                  <div className="p-7">
                    <button
                      className="absolute top-3 right-4 text-gray-400 hover:text-gray-700 font-bold text-2xl focus:outline-none"
                      onClick={() => setSelectedStudent(null)}
                      aria-label="Close"
                    >
                      ×
                    </button>
                    <div className="flex items-center mb-1 space-x-3">
                      <div className="rounded-full bg-blue-100 text-blue-700 h-12 w-12 flex items-center justify-center text-xl font-semibold uppercase shadow">
                        {selectedStudent.student_name.charAt(0)}
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold">{selectedStudent.student_name}</h2>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm mt-4 mb-4">
                      <div className="bg-blue-50 rounded-md p-2">
                        <strong>Education:</strong> {selectedStudent.student_education}
                      </div>
                      <div className="bg-blue-50 rounded-md p-2">
                        <strong>Phone:</strong> {selectedStudent.student_phone}
                      </div>
                      <div className="bg-blue-50 rounded-md p-2">
                        <strong>Email:</strong> {selectedStudent.student_email}
                      </div>
                    </div>
                    <div className="bg-gray-100 rounded-md p-2 mb-3">
                      <strong>Applied On:</strong> {selectedStudent.applied_at ? new Date(selectedStudent.applied_at).toLocaleDateString() : 'N/A'}
                    </div>
                    {selectedStudent.cover_letter && (
                      <div className="bg-yellow-50 rounded-lg p-4 mt-2 mb-3 border border-yellow-100">
                        <div className="font-medium mb-1 text-yellow-900">Cover Letter:</div>
                        <div className="whitespace-pre-line text-gray-700">{selectedStudent.cover_letter}</div>
                      </div>
                    )}
                    {selectedStudent.test_score !== undefined && (
                      <div className="bg-green-50 rounded-md p-2 mb-2">
                        <strong>Test Score:</strong> {selectedStudent.test_score}
                      </div>
                    )}
                    {selectedStudent.test_status && (
                      <div className="bg-blue-50 rounded-md p-2 mb-2">
                        <strong>Test Result:</strong> {selectedStudent.test_status === 'passed' ? "Passed" : "Failed"}
                      </div>
                    )}
                    {selectedStudent.resume_path && (
                      <div className="mt-2">
                        <a
                          href={selectedStudent.resume_path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition font-medium"
                        >
                          Download Resume
                        </a>
                      </div>
                    )}
                    <div className="flex justify-end space-x-3 mt-6">
                      <Button
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => handleAccept(selectedStudent)}
                        disabled={selectedStudent.status === 'Accepted'}
                      >
                        {selectedStudent.status === 'Accepted' ? 'Accepted' : 'Accept'}
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => handleReject(selectedStudent)}
                        disabled={selectedStudent.status === 'Rejected'}
                      >
                        {selectedStudent.status === 'Rejected' ? 'Rejected' : 'Reject'}
                      </Button>
                      <Button variant="outline" onClick={() => setSelectedStudent(null)}>
                        Close
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MatchedStudents;


