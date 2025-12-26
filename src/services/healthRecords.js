import { fetchData, insertData, updateData, deleteData } from '../lib/api.js';

/**
 * Fetches health records for the current user
 * @param {object} filters - Optional filters for the query
 * @returns {Promise<Array>} Array of health records
 */
export const getHealthRecords = async (filters = {}) => {
  const { data, error } = await fetchData(
    'health_records',
    '*',
    { ...filters, order: 'recorded_at', ascending: false }
  );
  
  if (error) {
    console.error('Failed to fetch health records:', error);
    return [];
  }
  
  return data || [];
};

/**
 * Creates a new health record
 * @param {object} record - The health record data
 * @returns {Promise<object>} The created health record
 */
export const createHealthRecord = async (record) => {
  // Validate required fields
  if (!record.weight_kg || !record.height_cm) {
    throw new Error('Weight and height are required');
  }
  
  const { data, error } = await insertData('health_records', {
    ...record,
    recorded_at: new Date().toISOString(),
  });
  
  if (error) {
    console.error('Failed to create health record:', error);
    throw error;
  }
  
  return data;
};

/**
 * Updates an existing health record
 * @param {string} id - The ID of the record to update
 * @param {object} updates - The fields to update
 * @returns {Promise<object>} The updated health record
 */
export const updateHealthRecord = async (id, updates) => {
  const { data, error } = await updateData('health_records', id, updates);
  
  if (error) {
    console.error(`Failed to update health record ${id}:`, error);
    throw error;
  }
  
  return data;
};

/**
 * Deletes a health record
 * @param {string} id - The ID of the record to delete
 * @returns {Promise<boolean>} True if successful
 */
export const deleteHealthRecord = async (id) => {
  const { error } = await deleteData('health_records', id);
  
  if (error) {
    console.error(`Failed to delete health record ${id}:`, error);
    throw error;
  }
  
  return true;
};

/**
 * Gets health statistics for the current user
 * @returns {Promise<object>} Health statistics
 */
export const getHealthStatistics = async () => {
  try {
    const { data: records } = await fetchData('health_records');
    
    if (!records || records.length === 0) {
      return {
        averageWeight: 0,
        averageHeight: 0,
        totalRecords: 0,
        latestRecord: null,
        bmi: 0,
      };
    }
    
    // Calculate statistics
    const totalWeight = records.reduce((sum, record) => sum + (parseFloat(record.weight_kg) || 0), 0);
    const totalHeight = records.reduce((sum, record) => sum + (parseFloat(record.height_cm) || 0), 0);
    const latestRecord = records[0];
    
    // Calculate BMI (kg/m²)
    const heightInMeters = (latestRecord.height_cm || 1) / 100;
    const bmi = latestRecord.weight_kg / (heightInMeters * heightInMeters);
    
    return {
      averageWeight: totalWeight / records.length,
      averageHeight: totalHeight / records.length,
      totalRecords: records.length,
      latestRecord,
      bmi: bmi.toFixed(1),
    };
  } catch (error) {
    console.error('Error calculating health statistics:', error);
    throw error;
  }
};

/**
 * Gets recent health records (last 7 days)
 * @returns {Promise<Array>} Recent health records
 */
export const getRecentHealthRecords = async () => {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  const { data, error } = await fetchData(
    'health_records',
    '*',
    {
      recorded_at: oneWeekAgo.toISOString(),
      order: 'recorded_at',
      ascending: false
    }
  );
  
  if (error) {
    console.error('Failed to fetch recent health records:', error);
    return [];
  }
  
  return data || [];
};
