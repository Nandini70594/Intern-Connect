import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import axios from "axios";
import { Loader2 } from "lucide-react";

const AddEditTestPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [testId, setTestId] = useState(null);
  const [testName, setTestName] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [passingScore, setPassingScore] = useState("");
  const [questions, setQuestions] = useState([
    { question_text: "", question_type: "multiple_choice", options: [""], correct_answer: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleQChange = (idx, field, value) => {
    setQuestions(qs => {
      const next = [...qs];
      if (field === "options") next[idx][field] = value.split("\n");
      else next[idx][field] = value;
      return next;
    });
  };

  const addQ = () => 
    setQuestions(qs => [...qs, { question_text: "", question_type: "multiple_choice", options: [""], correct_answer: "" }]);
  
  const removeQ = (idx) => 
    setQuestions(qs => qs.length > 1 ? qs.filter((_, i) => i !== idx) : qs);

  // CORRECTED: Fetch existing test if editing
  useEffect(() => {
    const fetchTest = async () => {
      setInitialLoading(true);
      try {
        const res = await axios.get(`/api/internship-tests/${id}`);
        console.log("Test fetched:", res.data);


        const testData = Array.isArray(res.data) ? res.data[0] : res.data;

if (testData && testData.id) {
  setTestId(testData.id);
  setTestName(testData.test_name);
  setDescription(testData.description);
  setDuration(testData.duration_minutes || "");
  setPassingScore(testData.passing_score || "");
  setQuestions(
    testData.questions.map(q => ({
      id: q.id,
      question_text: q.question_text,
      question_type: q.question_type,
      options: q.options ? (typeof q.options === 'string' ? JSON.parse(q.options) : q.options) : [""],
      correct_answer: q.correct_answer || "",
    }))
  );
  setIsEditMode(true);
  toast.success("Test loaded for editing!");
} else {
  setIsEditMode(false);
}

      } catch (err) {
        // No test exists, stay in create mode
        setIsEditMode(false);
        console.log("Creating new test for this internship");
      } finally {
        setInitialLoading(false);
      }
    };
    fetchTest();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validation
    if (!testName.trim()) {
      toast.error("Test name is required");
      setLoading(false);
      return;
    }
    if (questions.length === 0) {
      toast.error("Add at least one question");
      setLoading(false);
      return;
    }

    const payload = {
      internship_id: id,
      test_name: testName,
      description,
      duration_minutes: duration,
      passing_score: passingScore,
      questions: questions.map(q => ({
        question_text: q.question_text,
        question_type: q.question_type,
        options: q.question_type === "multiple_choice" ? q.options : undefined,
        correct_answer: q.correct_answer,
      })),
    };

    try {
      if (testId) {
        // Update existing test
        await axios.put(`/api/internship-tests/${testId}`, payload);
        toast.success("Test updated successfully!");
      } else {
        // Create new test
        await axios.post(`/api/internship-tests`, payload);
        toast.success("Test created successfully!");
      }
      // Navigate back and refresh parent component
      navigate(-1);
    } catch (err) {
      console.error("Error:", err);
      if (err.response?.status === 400) {
        toast.error(err.response.data.message || "A test already exists for this internship");
      } else {
        toast.error("Failed to save test.");
      }
    }
    setLoading(false);
  };

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="animate-spin h-8 w-8" />
      </div>
    );
  }

  return (
    <Card className="max-w-4xl mx-auto mt-10 mb-10">
      <CardHeader>
        <CardTitle className="text-2xl">
          {isEditMode ? "Edit Test - Update Questions" : "Create New Test"}
        </CardTitle>
        <p className="text-sm text-gray-500 mt-2">
          {isEditMode 
            ? "Edit existing questions, add new ones, or remove questions from this test" 
            : "Add questions for this internship test"}
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="font-semibold">Test Name</label>
            <Input 
              value={testName} 
              onChange={e => setTestName(e.target.value)} 
              placeholder="e.g., Technical Assessment" 
              required 
            />
          </div>

          <div className="space-y-2">
            <label className="font-semibold">Description</label>
            <Textarea 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              placeholder="Test description for students" 
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="font-semibold">Duration (minutes)</label>
              <Input 
                value={duration} 
                onChange={e => setDuration(e.target.value)} 
                type="number" 
                placeholder="e.g., 30" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="font-semibold">Passing Score (%)</label>
              <Input 
                value={passingScore} 
                onChange={e => setPassingScore(e.target.value)} 
                type="number" 
                placeholder="e.g., 70" 
                required 
              />
            </div>
          </div>

          <div className="border-t pt-6">
            <div className="flex justify-between items-center mb-4">
              <label className="font-semibold text-lg">Questions ({questions.length})</label>
              <Button 
                type="button" 
                onClick={addQ} 
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                + Add Question
              </Button>
            </div>

            {questions.map((q, i) => (
              <div key={i} className="border p-4 rounded-lg space-y-3 mb-4 bg-gray-50">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-blue-600">Question {i + 1}</span>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => removeQ(i)} 
                    disabled={questions.length === 1}
                    className="text-red-600 hover:text-red-700"
                  >
                    Remove
                  </Button>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Question Text</label>
                  <Textarea 
                    value={q.question_text} 
                    onChange={e => handleQChange(i, "question_text", e.target.value)} 
                    placeholder="Enter question text" 
                    required 
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Question Type</label>
                  <select 
                    value={q.question_type} 
                    onChange={e => handleQChange(i, "question_type", e.target.value)} 
                    className="w-full p-2 rounded border"
                  >
                    <option value="multiple_choice">Multiple Choice</option>
                    <option value="short_answer">Short Answer</option>
                  </select>
                </div>

                {q.question_type === "multiple_choice" && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Options (one per line)</label>
                      <Textarea 
                        value={q.options.join("\n")} 
                        onChange={e => handleQChange(i, "options", e.target.value)} 
                        placeholder="Option 1&#10;Option 2&#10;Option 3" 
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Correct Answer</label>
                      <Input 
                        value={q.correct_answer} 
                        onChange={e => handleQChange(i, "correct_answer", e.target.value)} 
                        placeholder="e.g., Option 1" 
                        required
                      />
                    </div>
                  </>
                )}

                {q.question_type === "short_answer" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Expected Answer</label>
                    <Input 
                      value={q.correct_answer} 
                      onChange={e => handleQChange(i, "correct_answer", e.target.value)} 
                      placeholder="Correct answer" 
                      required
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-gradient-to-r from-purple-600 to-blue-500 text-white hover:opacity-90"
            >
              {loading ? "Saving..." : isEditMode ? "Update Test" : "Create Test"}
            </Button>
            <Button 
              type="button" 
              onClick={() => navigate(-1)}
              variant="outline"
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default AddEditTestPage;
