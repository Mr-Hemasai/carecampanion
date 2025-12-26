import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient.js';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';
import { Label } from '../components/ui/label.jsx';
import { toast } from '../components/ui/use-toast.js';

const ProfileCreationPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    dob: '',
    gender: '',
    avatar_url: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const userId = session?.user?.id;
      if (!userId) throw new Error('You must be logged in to create a profile.');

      const { error } = await supabase.from('profiles').upsert({
        id: userId,
        ...form,
      });
      if (error) throw error;
      toast({ title: 'Profile created!', description: 'Your profile has been saved.' });
      navigate('/dashboard');
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg w-full max-w-md space-y-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-bold text-center mb-2 text-gray-900 dark:text-white">Create Your Profile</h2>
        <div>
          <Label htmlFor="full_name">Full Name</Label>
          <Input name="full_name" id="full_name" value={form.full_name} onChange={handleChange} required />
        </div>
        <div>
          <Label htmlFor="phone">Phone Number</Label>
          <Input name="phone" id="phone" value={form.phone} onChange={handleChange} type="tel" />
        </div>
        <div>
          <Label htmlFor="dob">Date of Birth</Label>
          <Input name="dob" id="dob" value={form.dob} onChange={handleChange} type="date" />
        </div>
        <div>
          <Label htmlFor="gender">Gender</Label>
          <select name="gender" id="gender" value={form.gender} onChange={handleChange} className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-primary">
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <Label htmlFor="avatar_url">Avatar URL (optional)</Label>
          <Input name="avatar_url" id="avatar_url" value={form.avatar_url} onChange={handleChange} type="url" />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Saving...' : 'Create Profile'}
        </Button>
      </form>
    </div>
  );
};

export default ProfileCreationPage;
