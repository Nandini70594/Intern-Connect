import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [securityQuestions, setSecurityQuestions] = useState<string[]>([]);
  const [securityAnswers, setSecurityAnswers] = useState(['', '', '']);
  const [answerErrors, setAnswerErrors] = useState(['', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({ newPwd: '', confirm: '' });
  const navigate = useNavigate();

  const validateEmail = () => {
    if (!email.trim()) return 'Email is required';
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(email)) return 'Invalid email address';
    const localPart = email.split('@')[0];
    if (/^\d+$/.test(localPart)) return 'Email local part cannot be only digits';
    return '';
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail();
    setEmailError(err);
    if (err) return;
    try {
      const res = await axios.post('/api/auth/forgot-password/step1', { email });
      setSecurityQuestions(res.data.questions);
      setStep(2);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Email not found');
    }
  };

  const validateAnswers = () => {
    const errs = ['', '', ''];
    securityAnswers.forEach((ans, i) => {
      if (!ans.trim()) errs[i] = 'Answer is required';
    });
    setAnswerErrors(errs);
    return errs.some(e => e !== '');
  };

  const handleAnswersSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateAnswers()) return;
    try {
      await axios.post('/api/auth/forgot-password/step2', { email, answers: securityAnswers });
      setStep(3);
    } catch {
      toast.error('Incorrect answers, please try again');
    }
  };

  const validatePasswords = () => {
    const errs = { newPwd: '', confirm: '' };
    const strongPasswordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!strongPasswordRegex.test(newPassword)) {
      errs.newPwd =
        'Password must be at least 8 characters and include uppercase, lowercase, number and special character';
    }
    if (newPassword !== confirmPassword) {
      errs.confirm = 'Passwords do not match';
    }
    setPasswordErrors(errs);
    return errs.newPwd || errs.confirm;
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validatePasswords()) return;
    try {
      await axios.post('/api/auth/forgot-password/reset', { email, newPassword });
      toast.success('Password reset successful! Please login.');
      navigate('/login');
    } catch {
      toast.error('Failed to reset password');
    }
  };

  return (
    <div className="min-h-[70vh] bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full shadow-lg p-6 rounded-xl bg-white">
        <CardHeader>
          <CardTitle className="text-center text-2xl mb-2">Forgot Password</CardTitle>
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <form onSubmit={handleEmailSubmit} className="space-y-5">
              <Label htmlFor="email">Registered Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => {
                  setEmail(e.target.value);
                  setEmailError('');
                }}
                placeholder="you@example.com"
                autoFocus
                className={emailError ? 'border-red-500' : ''}
                required
              />
              {emailError && <p className="text-red-600 text-sm">{emailError}</p>}
              <Button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-blue-500 text-white">
                Continue
              </Button>
            </form>
          )}
          {step === 2 && (
            <form onSubmit={handleAnswersSubmit} className="space-y-5">
              {securityQuestions.map((q, i) => (
                <div key={i}>
                  <Label>{q}</Label>
                  <Input
                    type="text"
                    value={securityAnswers[i]}
                    onChange={e => {
                      const arr = [...securityAnswers];
                      arr[i] = e.target.value;
                      setSecurityAnswers(arr);
                      const errs = [...answerErrors];
                      errs[i] = '';
                      setAnswerErrors(errs);
                    }}
                    placeholder="Your answer"
                    className={answerErrors[i] ? 'border-red-500' : ''}
                    required
                  />
                  {answerErrors[i] && <p className="text-red-600 text-sm">{answerErrors[i]}</p>}
                </div>
              ))}
              <Button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-blue-500 text-white">
                Verify Answers
              </Button>
            </form>
          )}
          {step === 3 && (
            <form onSubmit={handleResetSubmit} className="space-y-5">
              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={e => {
                  setNewPassword(e.target.value);
                  setPasswordErrors({ ...passwordErrors, newPwd: '' });
                }}
                placeholder="At least 6 characters"
                className={passwordErrors.newPwd ? 'border-red-500' : ''}
                required
              />
              {passwordErrors.newPwd && <p className="text-red-600 text-sm">{passwordErrors.newPwd}</p>}

              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={e => {
                  setConfirmPassword(e.target.value);
                  setPasswordErrors({ ...passwordErrors, confirm: '' });
                }}
                placeholder="Re-enter your password"
                className={passwordErrors.confirm ? 'border-red-500' : ''}
                required
              />
              {passwordErrors.confirm && <p className="text-red-600 text-sm">{passwordErrors.confirm}</p>}

              <Button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-blue-500 text-white">
                Reset Password
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgotPassword;
