import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, CheckCircle, Target, Briefcase, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const navigationItems = [
  { label: 'Dashboard', path: '/student/dashboard', icon: <Target className="h-5 w-5" /> },
  { label: 'Profile', path: '/student/profile', icon: <User className="h-5 w-5" /> },
  { label: 'Skills & Portfolio', path: '/student/skills', icon: <CheckCircle className="h-5 w-5" /> },
  { label: 'Browse Internships', path: '/student/internships', icon: <Briefcase className="h-5 w-5" /> },
  { label: 'My Applications', path: '/student/applications', icon: <CheckCircle className="h-5 w-5" /> },
  { label: 'Matched Internships', path: '/student/matches', icon: <Target className="h-5 w-5" /> }
];

interface Skill {
  skill_id: number;
  skill_name: string;
  level: string;
}

interface AllSkill {
  skill_id: number;
  name: string;
}

interface PortfolioLink {
  id: number;
  link_type: string;
  url: string;
}

const StudentSkills = () => {
  const { user } = useAuth();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [allSkills, setAllSkills] = useState<AllSkill[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [skillLevel, setSkillLevel] = useState('beginner');
  const [loading, setLoading] = useState(false);

  // Portfolio states for multiple links
  const [portfolios, setPortfolios] = useState<PortfolioLink[]>([]);
  const [linkType, setLinkType] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [portfolioLoading, setPortfolioLoading] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  // Fetch student's skills
  useEffect(() => {
    if (!user) return;
    const fetchSkills = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/skills', { params: { userId: user.id } });
        setSkills(data || []);
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to fetch skills');
      }
    };
    fetchSkills();
  }, [user]);

  // Fetch all available skills for dropdown
  useEffect(() => {
    const fetchAllSkills = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/skills/all');
        setAllSkills(data);
      } catch (err: any) {
        toast.error('Failed to load skill list');
      }
    };
    fetchAllSkills();
  }, []);

  // Add new skill
  const addSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill) {
      toast.error('Please select a skill');
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.post('http://localhost:5000/api/skills', {
        userId: user?.id,
        skillId: newSkill,
        level: skillLevel,
      });
      if (data.skill) {
        setSkills([...skills, data.skill]);
        toast.success('Skill added successfully!');
        setNewSkill('');
        setSkillLevel('beginner');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add skill');
    } finally {
      setLoading(false);
    }
  };

  // Remove skill
  const removeSkill = async (skillId: number) => {
    if (!user) return;
    try {
      await axios.delete(`http://localhost:5000/api/skills/${skillId}`, { params: { userId: user.id } });
      setSkills(skills.filter((s) => s.skill_id !== skillId));
      toast.success('Skill removed');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to remove skill');
    }
  };

  // Fetch portfolios (multiple)
  useEffect(() => {
    if (!user) return;
    const fetchPortfolios = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/students/portfolio', { params: { userId: user.id } });
        setPortfolios(data.portfolios || []);
      } catch (error) {
        toast.error('Failed to load portfolios');
      }
    };
    fetchPortfolios();
  }, [user]);

  const addOrUpdatePortfolioLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkType.trim() || !linkUrl.trim()) {
      toast.error('Both link type and URL are required');
      return;
    }
    setPortfolioLoading(true);
    try {
      if (editId) {
        await axios.put(`http://localhost:5000/api/students/portfolio/${editId}`, {
          link_type: linkType,
          url: linkUrl,
          userId: user!.id,
        });
        toast.success('Portfolio link updated');
      } else {
        await axios.post('http://localhost:5000/api/students/portfolio', {
          link_type: linkType,
          url: linkUrl,
          userId: user!.id,
        });
        toast.success('Portfolio link added');
      }
      // Refresh portfolios list
      const { data } = await axios.get('http://localhost:5000/api/students/portfolio', { params: { userId: user!.id } });
      setPortfolios(data.portfolios || []);
      setLinkType('');
      setLinkUrl('');
      setEditId(null);
    } catch (error) {
      toast.error('Failed to save portfolio link');
    } finally {
      setPortfolioLoading(false);
    }
  };

  const deletePortfolioLink = async (id: number) => {
    if (!user) return;
    try {
      await axios.delete(`http://localhost:5000/api/students/portfolio/${id}`, { data: { userId: user.id } });
      setPortfolios((prev) => prev.filter((link) => link.id !== id));
      toast.success('Portfolio link deleted');
    } catch (error) {
      toast.error('Failed to delete link');
    }
  };

  const editPortfolioLink = (link: PortfolioLink) => {
    setEditId(link.id);
    setLinkType(link.link_type);
    setLinkUrl(link.url);
  };

  const cancelEdit = () => {
    setEditId(null);
    setLinkType('');
    setLinkUrl('');
  };

  return (
    <DashboardLayout title="Skills & Portfolio" navigationItems={navigationItems}>
      <div className="mb-6">
        <h2 className="text-3xl font-bold">Skills & Portfolio</h2>
        <p className="text-muted-foreground">Showcase your abilities to attract the right opportunities</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Skills Card */}
        <Card>
          <CardHeader>
            <CardTitle>Add Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={addSkill} className="space-y-4">
              <div>
                <Label htmlFor="skill">Skill Name</Label>
                <Select value={newSkill} onValueChange={setNewSkill}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a skill" />
                  </SelectTrigger>
                  <SelectContent>
                    {allSkills.map((skill) => (
                      <SelectItem key={skill.skill_id} value={String(skill.skill_id)}>
                        {skill.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="level">Proficiency Level</Label>
                <Select value={skillLevel} onValueChange={setSkillLevel}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                <Plus className="w-4 h-4 mr-2" />
                {loading ? 'Adding...' : 'Add Skill'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* My Skills Card */}
        <Card>
          <CardHeader>
            <CardTitle>My Skills</CardTitle>
          </CardHeader>
          <CardContent>
            {skills.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No skills added yet. Add your first skill above!</p>
            ) : (
              <div className="space-y-3">
                {skills.map((skill) => (
                  <div
                    key={skill.skill_id}
                    className="flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-muted/80 transition"
                  >
                    <div className="flex-1">
                      <span className="font-medium text-sm">{skill.skill_name}</span>
                      <span className="ml-2 px-2 py-1 text-xs bg-gray-200 rounded">{skill.level}</span>
                    </div>
                    <button
                      onClick={() => removeSkill(skill.skill_id)}
                      className="ml-2 p-1 hover:text-destructive transition-colors"
                      title="Remove skill"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Portfolio Links Card */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Portfolio Links</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Add/Edit Portfolio Link Form */}
          <form onSubmit={addOrUpdatePortfolioLink} className="space-y-4">
            <div>
              <Label htmlFor="linkType">Link Type</Label>
              <Input
                id="linkType"
                placeholder="e.g., GitHub, LinkedIn, Website"
                value={linkType}
                onChange={(e) => setLinkType(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="linkUrl">URL</Label>
              <Input
                id="linkUrl"
                type="url"
                placeholder="https://example.com"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                required
              />
            </div>
            <div className="flex space-x-2">
              <Button type="submit" disabled={portfolioLoading}>
                {editId ? (portfolioLoading ? 'Updating...' : 'Update Link') : (portfolioLoading ? 'Adding...' : 'Add Link')}
              </Button>
              {editId && (
                <Button type="button" variant="outline" onClick={cancelEdit}>
                  Cancel
                </Button>
              )}
            </div>
          </form>

          {/* List existing portfolio links */}
          <div className="mt-6 space-y-2">
            {portfolios.length === 0 && <p className="text-muted-foreground">No portfolio links added yet.</p>}
            {portfolios.map((link) => (
              <div key={link.id} className="flex items-center justify-between bg-muted p-3 rounded-md">
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline break-all">
                  {link.link_type}: {link.url}
                </a>
                <div>
                  <Button size="sm" variant="outline" onClick={() => editPortfolioLink(link)}>
                    Edit
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => deletePortfolioLink(link.id)} className="ml-2">
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
};

export default StudentSkills;
