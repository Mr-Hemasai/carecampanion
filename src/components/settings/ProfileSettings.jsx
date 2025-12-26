import _React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient.js';
import { motion } from 'framer-motion';
import { User, Save } from 'lucide-react';
import { Button } from '../../components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/card.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Label } from '../../components/ui/label.jsx';
import { useToast } from '../../components/ui/use-toast.js';

const ProfileSettings = () => {
  const { toast } = useToast();
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    phone: '',
    dob: '',
    address: '',
    bio: ''
  });
  const [_loading, setLoading] = useState(true);
  
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: "Not logged in", description: "Please log in to view your profile." });
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      if (error && error.code !== 'PGRST116') {
        toast({ title: "Error", description: error.message, className: "bg-red-500 text-white" });
      } else if (data) {
        setProfile({
          full_name: data.full_name ?? '',
          email: user.email ?? '',
          phone: data.phone ?? '',
          dob: (data.dob ?? '') + '',
          address: data.address ?? '',
          bio: data.bio ?? ''
        });
      }
      setLoading(false);
    };
    fetchProfile();
    // eslint-disable-next-line
  }, []);
  
  const handleSaveProfile = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({ title: "Not logged in", description: "Please log in to update your profile." });
      setLoading(false);
      return;
    }
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      full_name: profile.full_name,
      phone: profile.phone,
      dob: profile.dob,
      address: profile.address,
      bio: profile.bio
    });
    if (error) {
      toast({ title: "Error", description: error.message, className: "bg-red-500 text-white" });
    } else {
      toast({
        title: "Profile Updated",
        description: "Your profile information has been saved successfully.",
        className: "bg-green-500 text-white",
      });
    }
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl flex items-center text-primary">
            <User className="mr-2 h-6 w-6" />
            Personal Information
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="full_name" className="text-lg">Full Name</Label>
            <Input 
              id="full_name" 
              name="full_name"
              value={profile.full_name}
              onChange={handleProfileChange}
              className="text-lg py-3 px-4"
              placeholder="Enter your full name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-lg">Email Address</Label>
            <Input 
              id="email" 
              name="email"
              type="email"
              value={profile.email}
              disabled
              className="text-lg py-3 px-4 bg-gray-100 cursor-not-allowed"
              placeholder="Enter your email address"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-lg">Phone Number</Label>
            <Input 
              id="phone" 
              name="phone"
              type="tel"
              value={profile.phone}
              onChange={handleProfileChange}
              className="text-lg py-3 px-4"
              placeholder="Enter your phone number"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dob" className="text-lg">Date of Birth</Label>
            <Input 
              id="dob" 
              name="dob"
              type="date"
              value={profile.dob}
              onChange={handleProfileChange}
              className="text-lg py-3 px-4"
              placeholder="YYYY-MM-DD"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="age" className="text-lg">Age</Label>
            <Input 
              id="age" 
              name="age"
              type="number"
              value={profile.dob ? Math.floor((new Date() - new Date(profile.dob)) / (1000 * 60 * 60 * 24 * 365.25)) : ''}
              readOnly
              className="text-lg py-3 px-4 bg-gray-100 cursor-not-allowed"
              placeholder="Age will be calculated"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address" className="text-lg">Address</Label>
            <Input 
              id="address" 
              name="address"
              value={profile.address}
              onChange={handleProfileChange}
              className="text-lg py-3 px-4"
              placeholder="Enter your address"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio" className="text-lg">Bio</Label>
            <Input 
              id="bio" 
              name="bio"
              value={profile.bio}
              onChange={handleProfileChange}
              className="text-lg py-3 px-4"
              placeholder="Short bio about yourself"
            />
          </div>
        </CardContent>
        
        <CardFooter>
          <Button onClick={handleSaveProfile} size="lg" className="w-full md:w-auto text-lg py-3 px-6 bg-primary hover:bg-primary/90">
            <Save className="mr-2 h-5 w-5" />
            Save Changes
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default ProfileSettings;