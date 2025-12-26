import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient.js';
import { useNavigate } from 'react-router-dom';

const ProfileSetup = () => {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({ full_name: '', date_of_birth: '', address: '', bio: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Try to get the session from the URL token
    const getSessionFromUrl = async () => {
      const { data, _error } = await supabase.auth.getSession();
      if (!data.session) {
        setMessage('You must be logged in to set up your profile.');
        setLoading(false);
        return;
      }
      setLoading(false);
    };
    getSessionFromUrl();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);
    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();
    if (userError || !user) {
      setMessage('User not found. Please log in again.');
      setLoading(false);
      return;
    }
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      full_name: profile.full_name,
      date_of_birth: profile.date_of_birth,
      address: profile.address,
      bio: profile.bio
    });
    if (error) {
      setMessage('Failed to save profile: ' + error.message);
    } else {
      setMessage('Profile saved! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 400, margin: 'auto', padding: 20 }}>
      <h2>Profile Setup</h2>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="full_name"
            placeholder="Full Name"
            value={profile.full_name}
            onChange={handleChange}
            required
            style={{ width: '100%', marginBottom: 10, padding: 8 }}
          />
          <input
            type="date"
            name="date_of_birth"
            placeholder="Date of Birth"
            value={profile.date_of_birth}
            onChange={handleChange}
            required
            style={{ width: '100%', marginBottom: 10, padding: 8 }}
          />
          <input
            type="text"
            name="address"
            placeholder="Address"
            value={profile.address}
            onChange={handleChange}
            required
            style={{ width: '100%', marginBottom: 10, padding: 8 }}
          />
          <textarea
            name="bio"
            placeholder="Short Bio"
            value={profile.bio}
            onChange={handleChange}
            style={{ width: '100%', marginBottom: 10, padding: 8 }}
          />
          <button type="submit" style={{ width: '100%', padding: 10 }}>Save Profile</button>
        </form>
      )}
      {message && <p style={{ marginTop: 10 }}>{message}</p>}
    </div>
  );
};

export default ProfileSetup;
