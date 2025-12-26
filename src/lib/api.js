// [Supabase Migration] All backend logic is handled by Supabase (client SDK and Edge Functions). No local backend/server is used.
import { supabase } from './supabaseClient.js';
import { toast } from '../components/ui/use-toast.js';

/**
 * Handles API errors consistently across the application
 * @param {Error} error - The error object
 * @param {string} context - Context where the error occurred (e.g., 'fetching appointments')
 */
const handleApiError = (error, context = '') => {
  console.error(`API Error (${context}):`, error);
  
  let message = error.message || 'An unexpected error occurred';
  
  // Handle common Supabase errors
  if (error.code) {
    switch (error.code) {
      case 'PGRST301':
      case 'PGRST116':
        message = 'Invalid data provided';
        break;
      case '42501':
        message = 'You do not have permission to perform this action';
        break;
      case '42P01':
        message = 'Database table not found';
        break;
      default:
        if (error.code.startsWith('22') || error.code.startsWith('23')) {
          message = 'Invalid data format';
        } else if (error.code.startsWith('42')) {
          message = 'Database error occurred';
        }
    }
  }
  
  // Show error toast
  toast({
    title: 'Error',
    description: context ? `${context}: ${message}` : message,
    variant: 'destructive',
  });
  
  return { error: { message, original: error } };
};

/**
 * Fetches data from a Supabase table with error handling
 * @param {string} table - The table name
 * @param {string} select - Columns to select (default: '*')
 * @param {object} filters - Object of filters to apply
 * @returns {Promise<{data: any, error: Error}>}
 */
export const fetchData = async (table, select = '*', filters = {}) => {
  try {
    let query = supabase.from(table).select(select);
    
    // Apply filters if any
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          query = query.in(key, value);
        } else {
          query = query.eq(key, value);
        }
      }
    });
    
    const { data, error } = await query;
    
    if (error) throw error;
    return { data };
  } catch (error) {
    return handleApiError(error, `Error fetching ${table}`);
  }
};

/**
 * Inserts data into a Supabase table
 * @param {string} table - The table name
 * @param {object} data - Data to insert
 * @returns {Promise<{data: any, error: Error}>}
 */
export const insertData = async (table, data) => {
  try {
    const { data: result, error } = await supabase
      .from(table)
      .insert([data])
      .select();
      
    if (error) throw error;
    
    toast({
      title: 'Success',
      description: 'Data saved successfully',
    });
    
    return { data: result?.[0] };
  } catch (error) {
    return handleApiError(error, `Error saving to ${table}`);
  }
};

/**
 * Updates data in a Supabase table
 * @param {string} table - The table name
 * @param {string} id - ID of the record to update
 * @param {object} updates - Fields to update
 * @returns {Promise<{data: any, error: Error}>}
 */
export const updateData = async (table, id, updates) => {
  try {
    const { data, error } = await supabase
      .from(table)
      .update(updates)
      .eq('id', id)
      .select()
      .single();
      
    if (error) throw error;
    
    toast({
      title: 'Success',
      description: 'Data updated successfully',
    });
    
    return { data };
  } catch (error) {
    return handleApiError(error, `Error updating ${table}`);
  }
};

/**
 * Deletes data from a Supabase table
 * @param {string} table - The table name
 * @param {string} id - ID of the record to delete
 * @returns {Promise<{data: any, error: Error}>}
 */
export const deleteData = async (table, id) => {
  try {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', id);
      
    if (error) throw error;
    
    toast({
      title: 'Success',
      description: 'Data deleted successfully',
    });
    
    return { data: { success: true } };
  } catch (error) {
    return handleApiError(error, `Error deleting from ${table}`);
  }
};

/**
 * Calls a Supabase Edge Function
 * @param {string} functionName - Name of the Edge Function
 * @param {object} body - Request body
 * @param {string} method - HTTP method (default: 'POST')
 * @returns {Promise<{data: any, error: Error}>}
 */
export const callFunction = async (functionName, body = {}, method = 'POST') => {
  try {
    const { data, error } = await supabase.functions.invoke(functionName, {
      body: JSON.stringify(body),
      method,
    });
    
    if (error) throw error;
    return { data };
  } catch (error) {
    return handleApiError(error, `Error calling ${functionName}`);
  }
};

/**
 * Uploads a file to Supabase Storage
 * @param {string} bucket - Storage bucket name
 * @param {string} path - Path to store the file
 * @param {File} file - File to upload
 * @returns {Promise<{data: any, error: Error}>}
 */
export const uploadFile = async (bucket, path, file) => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = path ? `${path}/${fileName}` : fileName;
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file);
      
    if (error) throw error;
    
    // Get the public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);
    
    return { 
      data: { 
        ...data, 
        publicUrl,
        fileName,
        filePath
      } 
    };
  } catch (error) {
    return handleApiError(error, 'Error uploading file');
  }
};
