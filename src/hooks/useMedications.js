import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../components/ui/use-toast.js';
import { supabase } from '../lib/supabaseClient.js';

// Use Supabase Edge Function URL for medications (new project)
const BASE_URL = 'https://tmazqwctumhmiquxtuuw.functions.supabase.co/medications';

export function useMedications() {
  const [medications, setMedications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const { toast } = useToast();

  // Listen for session restoration and changes
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setAuthLoaded(true);
      }
    });
    const { subscription } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthLoaded(true);
    });
    return () => {
      mounted = false;
      if (subscription && typeof subscription.unsubscribe === 'function') {
        subscription.unsubscribe();
      }
    };
  }, []);

  // Fetch all medications
  const fetchMedications = useCallback(async () => {
    setIsLoading(true);
    try {
      // Get access token for Authorization header
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;
      const userId = session?.user?.id;
      const url = userId ? `${BASE_URL}?user_id=${userId}` : BASE_URL;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {})
        }
      });
      const result = await response.json();
      if (response.ok) {
        setMedications(result.medications || []);
      } else {
        toast({ title: 'Error fetching medications', description: result.error, variant: 'destructive' });
        setMedications([]);
      }
    } catch (err) {
      toast({ title: 'Error fetching medications', description: err.message, variant: 'destructive' });
      setMedications([]);
    }
    setIsLoading(false);
  }, [toast]);

  // Only fetch medications when session is available
  useEffect(() => {
    if (authLoaded) {
      if (session && session.user) {
        fetchMedications();
      } else {
        setMedications([]);
        setIsLoading(false);
      }
    }
  }, [authLoaded, session, fetchMedications]);

  // Add medication
  const addMedication = async (medication) => {
    console.log("Submitting medication:", medication);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      console.log("Session from supabase.auth.getSession():", session);
      const accessToken = session?.access_token;
      const userId = session?.user?.id;
      if (!session) {
        console.error("No session found, user is not authenticated!");
      }
      console.log("About to POST medication");
      const response = await fetch(BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {})
        },
        body: JSON.stringify({ ...medication, user_id: userId, schedule: medication.schedule || [], history: medication.history || [] })
      });
      console.log("POST request sent, response status:", response.status);
      const result = await response.json();
      if (response.ok) {
        setMedications(prev => [result.medication, ...prev]);
        toast({ title: "Medication Added", description: `${result.medication.name} has been added.` });
        return result.medication;
      } else {
        toast({ title: "Error adding medication", description: result.error, variant: "destructive" });
        return null;
      }
    } catch (err) {
      toast({ title: "Error adding medication", description: err.message, variant: "destructive" });
      return null;
    }
  };

  // Update medication
  const updateMedication = async (id, updatedData) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;
      const response = await fetch(`${BASE_URL}/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {})
        },
        body: JSON.stringify(updatedData)
      });
      const result = await response.json();
      if (response.ok) {
        setMedications(prev => prev.map(med => (med.id === id ? result.medication : med)));
        toast({ title: "Medication Updated", description: "Your medication has been updated." });
      } else {
        toast({ title: "Error updating medication", description: result.error, variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error updating medication", description: err.message, variant: "destructive" });
    }
  };

  // Delete medication
  const deleteMedication = async (id) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;
      const response = await fetch(`${BASE_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {})
        }
      });
      const result = await response.json();
      if (response.ok) {
        setMedications(prev => prev.filter(med => med.id !== id));
        toast({ title: "Medication Removed", description: "Medication has been removed.", variant: "destructive" });
      } else {
        toast({ title: "Error removing medication", description: result.error, variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error removing medication", description: err.message, variant: "destructive" });
    }
  };

  // Mark medication as taken (update logic as needed)
  const markMedicationAsTaken = async (id) => {
    const medication = medications.find(med => med.id === id);
    if (!medication) return;

    const lastTaken = new Date().toISOString();
    const newHistoryEntry = { date: lastTaken, taken: true };
    const updatedHistory = [...(medication.history || []), newHistoryEntry];

    // This uses the update endpoint
    await updateMedication(id, { last_taken: lastTaken, history: updatedHistory, updated_at: new Date().toISOString() });
  };

  // Get due medications (same as before)
  const getDueMedications = useCallback(() => {
    const now = new Date();
    return medications.filter(med => {
      if (!med.schedule || !med.schedule.length) return false;
      return med.schedule.some(time => {
        const [hours, minutes] = time.split(':').map(Number);
        const scheduledTime = new Date(now);
        scheduledTime.setHours(hours, minutes, 0, 0);
        if (med.last_taken) {
          const lastTakenDate = new Date(med.last_taken);
          if (lastTakenDate.toDateString() === now.toDateString()) {
            const lastTakenTime = new Date(med.last_taken);
            lastTakenTime.setHours(hours, minutes, 0, 0);
            if (Math.abs(new Date(med.last_taken).getTime() - lastTakenTime.getTime()) < 30 * 60 * 1000) {
              return false;
            }
          }
        }
        const timeDiff = scheduledTime.getTime() - now.getTime();
        return timeDiff >= 0 && timeDiff <= 30 * 60 * 1000;
      });
    });
  }, [medications]);

  return {
    medications,
    isLoading,
    addMedication,
    updateMedication,
    deleteMedication,
    markMedicationAsTaken,
    getDueMedications,
    fetchMedications
  };
}