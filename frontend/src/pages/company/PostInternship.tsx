import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Target, Users } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const navigationItems = [
  { label: "Dashboard", path: "/company/dashboard", icon: <Target className="h-5 w-5" /> },
  { label: "Post Internship", path: "/company/post", icon: <Plus className="h-5 w-5" /> },
  { label: "Applications", path: "/company/applications", icon: <Users className="h-5 w-5" /> },
  { label: "Matched Students", path: "/company/matches", icon: <Target className="h-5 w-5" /> },
];

function parseSkills(skillsList, allSkills) {
  if (!skillsList || skillsList === "None") return [];
  const skillNames = skillsList.split(",").map((s) => s.trim());
  return allSkills.filter((sk) => skillNames.includes(sk.name)).map((sk) => sk.skill_id);
}

const PostInternship = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [stipend, setStipend] = useState("");
  const [duration, setDuration] = useState("");
  const [last_date_to_apply, setLastDateToApply] = useState("");
  const [date_posted, setDatePosted] = useState("");
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [postedInternships, setPostedInternships] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editFields, setEditFields] = useState({
    title: "",
    description: "",
    location: "",
    stipend: "",
    duration: "",
    last_date_to_apply: "",
    date_posted: "",
  });
  const [editSelectedSkills, setEditSelectedSkills] = useState([]);

  useEffect(() => {
    axios.get("/api/skills/all").then((res) => {
      setAllSkills(res.data || []);
    });
  }, []);

  const fetchPostedInternships = async () => {
    try {
      const res = await axios.get("/api/internships/posted", { params: { company: user?.name } });
      setPostedInternships(res.data.internships);
    } catch {
      toast.error("Failed to load posted internships");
    }
  };

  useEffect(() => {
    if (user?.name) fetchPostedInternships();
  }, [user]);

  const handleSkillChange = (skillId) => {
    setSelectedSkills((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    );
  };

  const handleEditSkillChange = (skillId) => {
    setEditSelectedSkills((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/internships", {
        title,
        description,
        location,
        stipend,
        duration,
        last_date_to_apply,
        date_posted,
        required_skills: selectedSkills,
        company: user?.name,
      });
      if (res.status !== 201) throw new Error("Failed to post internship");
      toast.success("Internship posted successfully!");
      setTitle("");
      setDescription("");
      setLocation("");
      setStipend("");
      setDuration("");
      setLastDateToApply("");
      setDatePosted("");
      setSelectedSkills([]);
      fetchPostedInternships();
    } catch (err) {
      toast.error("Error posting internship.");
    }
  };

  const startEditing = (internship) => {
    setEditingId(internship.id);
    setEditFields({
      title: internship.title,
      description: internship.description,
      location: internship.location,
      stipend: internship.stipend,
      duration: internship.duration || "",
      last_date_to_apply: internship.last_date_to_apply || "",
      date_posted: internship.date_posted || "",
    });
    setEditSelectedSkills(parseSkills(internship.skills_list, allSkills));
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditFields({
      title: "",
      description: "",
      location: "",
      stipend: "",
      duration: "",
      last_date_to_apply: "",
      date_posted: "",
    });
    setEditSelectedSkills([]);
  };

  const handleEditChange = (e) => {
    setEditFields({ ...editFields, [e.target.name]: e.target.value });
  };

  const saveEdit = async () => {
    try {
      let payload = {
        ...editFields,
        required_skills: editSelectedSkills,
      };
      await axios.put(`/api/internships/${editingId}`, payload);
      toast.success("Internship updated");
      cancelEditing();
      fetchPostedInternships();
    } catch {
      toast.error("Failed to update internship");
    }
  };

  const deleteInternship = async (id) => {
    if (!window.confirm("Are you sure you want to delete this internship?")) return;
    try {
      await axios.delete(`/api/internships/${id}`);
      toast.success("Internship deleted");
      fetchPostedInternships();
    } catch {
      toast.error("Failed to delete internship");
    }
  };

  return (
    <DashboardLayout navigationItems={navigationItems}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Post Internship</h1>
          <p className="text-muted-foreground">Create a new internship opportunity</p>
        </div>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Internship Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Job Title</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  required
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stipend">Stipend</Label>
                  <Input id="stipend" value={stipend} onChange={(e) => setStipend(e.target.value)} required />
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date_posted">Date Posted</Label>
                  <Input
                    id="date_posted"
                    type="date"
                    name="date_posted"
                    value={date_posted}
                    onChange={(e) => setDatePosted(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_date_to_apply">Last Date to Apply</Label>
                  <Input
                    id="last_date_to_apply"
                    type="date"
                    name="last_date_to_apply"
                    value={last_date_to_apply}
                    onChange={(e) => setLastDateToApply(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration</Label>
                  <Input
                    id="duration"
                    type="text"
                    name="duration"
                    placeholder="e.g., 8 weeks"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Required Skills</Label>
                <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto border p-2 rounded">
                  {allSkills.map((skill) => (
                    <label key={skill.skill_id} className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        value={skill.skill_id}
                        checked={selectedSkills.includes(skill.skill_id)}
                        onChange={() => handleSkillChange(skill.skill_id)}
                        className="mr-2 cursor-pointer"
                      />
                      {skill.name}
                    </label>
                  ))}
                </div>
              </div>
              <Button type="submit" className="bg-gradient-primary hover:opacity-90">
                <Plus className="h-4 w-4 mr-2" /> Post Internship
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="mt-10 bg-gray-100 rounded-2xl px-6 py-8 shadow-inner">
          <h2 className="text-2xl font-bold mb-6 text-slate-700">Your Posted Internships</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 justify-items-center">
            {postedInternships.length === 0 && (
              <div className="p-8 bg-slate-50 rounded-xl border border-slate-200 text-center text-gray-500 font-medium shadow col-span-full">
                No internships posted yet.
              </div>
            )}
            {postedInternships.map((internship) => (
              <div
                key={internship.id}
                className="relative bg-white shadow-lg rounded-xl p-6 border border-slate-200 w-full max-w-xs flex flex-col justify-between transition-transform duration-150 hover:-translate-y-1 hover:shadow-xl"
              >
                {editingId === internship.id ? (
                  <>
                    <Input
                      name="title"
                      value={editFields.title}
                      onChange={handleEditChange}
                      placeholder="Title"
                      className="mb-3 w-full"
                    />
                    <Textarea
                      name="description"
                      value={editFields.description}
                      onChange={handleEditChange}
                      rows={4}
                      className="mb-3 w-full"
                      placeholder="Description"
                    />
                    <Input
                      name="location"
                      value={editFields.location}
                      onChange={handleEditChange}
                      placeholder="Location"
                      className="mb-3 w-full"
                    />
                    <Input
                      name="stipend"
                      value={editFields.stipend}
                      onChange={handleEditChange}
                      placeholder="Stipend"
                      className="mb-3 w-full"
                    />
                    <Input
                      name="duration"
                      value={editFields.duration}
                      onChange={handleEditChange}
                      placeholder="Duration"
                      className="mb-3 w-full"
                    />
                    <Input
                      name="last_date_to_apply"
                      type="date"
                      value={editFields.last_date_to_apply}
                      onChange={handleEditChange}
                      className="mb-3 w-full"
                    />
                    <Input
                      name="date_posted"
                      type="date"
                      value={editFields.date_posted}
                      onChange={handleEditChange}
                      className="mb-3 w-full"
                    />
                    <Label>Required Skills</Label>
                    <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto border p-2 rounded mb-3">
                      {allSkills.map((skill) => (
                        <label key={skill.skill_id} className="flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            value={skill.skill_id}
                            checked={editSelectedSkills.includes(skill.skill_id)}
                            onChange={() => handleEditSkillChange(skill.skill_id)}
                            className="mr-2 cursor-pointer"
                          />
                          {skill.name}
                        </label>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={saveEdit} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2">
                        Save
                      </Button>
                      <Button variant="outline" onClick={cancelEditing}>
                        Cancel
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <h3 className="font-semibold text-lg text-slate-800 mb-2">{internship.title}</h3>
                      <div className="text-gray-700 mb-3 text-[15px]">{internship.description}</div>
                      <div className="mb-3">
                        <strong>Required Skills:</strong> {internship.skills_list || "None"}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="inline-block px-3 py-1 bg-fuchsia-100 text-fuchsia-700 rounded-2xl border border-fuchsia-200 text-xs font-semibold">
                          {internship.location}
                        </span>
                        <span className="inline-block px-3 py-1 bg-fuchsia-100 text-fuchsia-700 rounded-2xl border border-fuchsia-200 text-xs font-semibold">
                          {internship.stipend}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        {internship.date_posted && (
                          <span className="inline-block bg-blue-50 text-blue-700 px-3 py-1 rounded-2xl text-xs font-semibold">
                            Posted: {new Date(internship.date_posted).toLocaleDateString()}
                          </span>
                        )}
                        {internship.last_date_to_apply && (
                          <span className="inline-block bg-red-50 text-red-700 px-3 py-1 rounded-2xl text-xs font-semibold">
                            Last Date: {new Date(internship.last_date_to_apply).toLocaleDateString()}
                          </span>
                        )}
                        {internship.duration && (
                          <span className="inline-block bg-green-50 text-green-700 px-3 py-1 rounded-2xl text-xs font-semibold">
                            Duration: {internship.duration}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button 
                        onClick={() => startEditing(internship)} 
                        className="bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 min-w-[60px]"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => deleteInternship(internship.id)}
                        className="bg-rose-500 hover:bg-rose-700 px-4 py-2 min-w-[60px]"
                      >
                        Delete
                      </Button>
                      <Button
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 min-w-[100px]"
                        onClick={() => {
                          if (internship.hasTest) {
                            navigate(`/company/internships/${internship.id}/edit-test`);
                          } else {
                            navigate(`/company/internships/${internship.id}/add-test`);
                          }
                        }}
                      >
                        {internship.hasTest ? "Edit Test" : "Add Test"}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PostInternship;
