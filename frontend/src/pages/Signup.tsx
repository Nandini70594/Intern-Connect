import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Briefcase, Loader2 } from 'lucide-react';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'student' | 'company'>('student');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const SECURITY_QUESTIONS = [
  "What is the name of your first school?",
  "What is your favorite color?",
  "What is your favourite holiday location?",
];
const [securityAnswers, setSecurityAnswers] = useState(["", "", ""]);


  // Validation states
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
  const errs: { [key: string]: string } = {};

  if (!name.trim()) errs.name = "Name is required";
  else if (!/^[A-Za-z ]+$/.test(name)) errs.name = "Name must contain only letters and spaces";

  if (!email) errs.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Invalid email address";

  // Custom check: local part of email can't be all digits
  if (/^\d+@/.test(email)) errs.email = "Email local part cannot be all digits";

  if (!password) errs.password = "Password is required";

  // Strong password regex (min 8 chars, uppercase, lowercase, number, special)
  const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  if (!strongPasswordRegex.test(password)) {
    errs.password = "Password must be at least 8 characters and include uppercase, lowercase, number, and special character";
  }

  if (password !== confirmPassword) errs.confirmPassword = "Passwords do not match";

  if (securityAnswers.some(a => !a.trim())) errs.security = "Answer all security questions";

  return errs;
};


  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  const validationErrors = validate();
  setErrors(validationErrors);
  if (Object.keys(validationErrors).length > 0) return;
  setIsLoading(true);

  try {
    const { user } = await authAPI.signup({ name, email, password, role, security_answers: securityAnswers });
    login(user);
    toast.success('Account created successfully!');
    const redirectPath = user.role === 'student' ? '/student/dashboard' : '/company/dashboard';
    navigate(redirectPath);
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'Signup failed. Please try again.');
  } finally {
    setIsLoading(false);
  }
};


  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero p-4">
      <Card className="w-full max-w-md shadow-elevated">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 rounded-full bg-gradient-primary flex items-center justify-center">
              <Briefcase className="h-6 w-6 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
          <CardDescription>Enter your details to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Field */}
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="FirstName LastName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              {errors.name &&
                <div className="text-sm text-red-600">{errors.name}</div>
              }
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {errors.email &&
                <div className="text-sm text-red-600">{errors.email}</div>
              }
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="At least 6 characters"
              />
              {errors.password &&
                <div className="text-sm text-red-600">{errors.password}</div>
              }
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Re-enter password"
              />
              {errors.confirmPassword &&
                <div className="text-sm text-red-600">{errors.confirmPassword}</div>
              }
            </div>

              {/* Security Questions */}
{SECURITY_QUESTIONS.map((q, i) => (
  <div key={i} className="space-y-2">
    <Label>{`Security Question ${i + 1}`}</Label>
    <div className="text-sm text-muted-foreground mb-1">{q}</div>
    <Input
      type="text"
      value={securityAnswers[i]}
      onChange={e => {
        const arr = [...securityAnswers];
        arr[i] = e.target.value;
        setSecurityAnswers(arr);
      }}
      required
      autoComplete="off"
      placeholder="Your answer"
    />
  </div>
))}


            {/* Role Dropdown */}
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value as 'student' | 'company')}
                className="w-full border rounded-md p-2"
              >
                <option value="student">Student</option>
                <option value="company">Company</option>
              </select>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full bg-gradient-primary hover:opacity-90 transition-opacity"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>
          {/* Already have an account */}
          <div className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Signup;
