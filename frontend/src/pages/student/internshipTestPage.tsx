import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type QuestionType = 'multiple_choice' | 'true_false' | 'short_answer';

interface Question {
  id: number;
  question_text: string;
  question_type: QuestionType;
  options?: string;
  correct_answer?: string;
}

interface Test {
  id: number;
  test_name: string;
  questions: Question[];
}
interface Result {
  score: number;
  status: 'passed' | 'failed';
}

const InternshipTestPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [test, setTest] = useState<Test | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<{ [q: number]: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
  const fetchTest = async () => {
  setLoading(true);
  try {
    const res = await axios.get<Test>(`/api/internship-tests/${id}`);
    if (!res.data || !res.data.id) {
      toast.warning("No test available for this internship");
      setTest(null);
    } else {
      setTest(res.data);
    }
  } catch (error) {
    toast.error("Failed to load test");
    navigate(-1);
  } finally {
    setLoading(false);
  }
};

  fetchTest();
}, [id, navigate]);

  const handleAnswerChange = (questionId: number, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if (!test) return;
    setSubmitting(true);
    try {
      if (!user?.id) {
        toast.error('User not authenticated!');
        setSubmitting(false);
        return;
      }
      const res = await axios.post<Result>(`/api/internship-tests/${test.id}/submit`, {
        studentId: user.id,
        answers,
      });
      setResult(res.data);
    } catch (err) {
      toast.error('Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader2 className="animate-spin h-8 w-8 mx-auto mt-20" />;

  if (result) {
    return (
      <Card className="max-w-2xl mx-auto mt-10 shadow-lg">
        <CardHeader>
          <CardTitle>Test Result</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-lg font-semibold">Your score: <span className={result.score >= 70 ? "text-green-700" : "text-red-700"}>{result.score}%</span></p>
          <p className="text-lg">Status: <span className={result.status === 'passed' ? "text-green-700" : "text-red-700"}>{result.status}</span></p>
          <Button onClick={() => navigate(-1)}>Back to Internship</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-3xl mx-auto my-10 p-5 shadow-xl border">
      <CardHeader><CardTitle className="text-2xl">{test?.test_name}</CardTitle></CardHeader>
      <CardContent className="space-y-8">
        {test?.questions.map((q, i) => {
          let options: string[] = [];
if (Array.isArray(q.options)) {
  options = q.options;
} else if (typeof q.options === "string" && q.options) {
  try {
    options = JSON.parse(q.options);
  } catch {
    options = [];
  }
} else {
  options = [];
}


          return (
            <div key={q.id} className="mb-6 p-4 bg-gray-50 rounded-2xl border">
              <div className="mb-2 font-semibold text-lg">{i + 1}. {q.question_text}</div>
              {q.question_type === 'multiple_choice' && options.length > 0 && (
                <div className="flex flex-col gap-2 ml-2">
                  {options.map((option: string, idx: number) => (
                    <label
                      key={idx}
                      className={`flex items-center gap-2 rounded border px-3 py-2 cursor-pointer transition ${
                        answers[q.id] === option
                          ? "bg-violet-100 border-violet-400"
                          : "bg-white border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q_${q.id}`}
                        value={option}
                        checked={answers[q.id] === option}
                        onChange={() => handleAnswerChange(q.id, option)}
                        className="accent-violet-600"
                      />
                      <span className="font-medium">{option}</span>
                    </label>
                  ))}
                </div>
              )}
              {q.question_type === 'short_answer' && (
                <input
                  type="text"
                  placeholder="Enter your answer"
                  className="border rounded p-2 w-full"
                  value={answers[q.id] || ""}
                  onChange={e => handleAnswerChange(q.id, e.target.value)}
                />
              )}
              {/* Add more question render logic if needed */}
            </div>
          );
        })}
        <Button
          onClick={handleSubmit}
          disabled={submitting}
          className="bg-gradient-to-r from-purple-600 to-blue-500 text-white px-6 py-2 rounded-xl text-lg shadow hover:opacity-90"
        >
          {submitting ? "Submitting..." : "Submit Test"}
        </Button>
      </CardContent>
    </Card>
  );
};

export default InternshipTestPage;
