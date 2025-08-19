import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class BrandVoiceService {
  // Get auth token from local storage
  getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
    };
  }

  // Get user's brand voice settings
  async getBrandVoiceSettings() {
    try {
      const response = await axios.get(
        `${API_URL}/brand-voice/settings`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching brand voice settings:', error);
      throw error;
    }
  }

  // Update brand voice settings
  async updateBrandVoiceSettings(settings) {
    try {
      const response = await axios.put(
        `${API_URL}/brand-voice/settings`,
        settings,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error updating brand voice settings:', error);
      throw error;
    }
  }

  // Upload sample content for brand voice training
  async uploadSampleContent(sampleData) {
    try {
      const response = await axios.post(
        `${API_URL}/brand-voice/samples`,
        sampleData,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error uploading sample content:', error);
      throw error;
    }
  }

  // Get all sample content
  async getSampleContent() {
    try {
      const response = await axios.get(
        `${API_URL}/brand-voice/samples`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching sample content:', error);
      throw error;
    }
  }

  // Delete sample content
  async deleteSampleContent(sampleId) {
    try {
      const response = await axios.delete(
        `${API_URL}/brand-voice/samples/${sampleId}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error deleting sample content with ID ${sampleId}:`, error);
      throw error;
    }
  }

  // Train brand voice model
  async trainBrandVoice() {
    try {
      const response = await axios.post(
        `${API_URL}/brand-voice/train`,
        {},
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error training brand voice model:', error);
      throw error;
    }
  }

  // Get training status
  async getTrainingStatus() {
    try {
      const response = await axios.get(
        `${API_URL}/brand-voice/training-status`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching training status:', error);
      throw error;
    }
  }

  // Generate content with brand voice
  async generateWithBrandVoice(contentData) {
    try {
      const response = await axios.post(
        `${API_URL}/brand-voice/generate`,
        contentData,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error generating content with brand voice:', error);
      throw error;
    }
  }

  // Get brand voice analysis
  async analyzeBrandVoice() {
    try {
      const response = await axios.get(
        `${API_URL}/brand-voice/analyze`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error analyzing brand voice:', error);
      throw error;
    }
  }
}

export default new BrandVoiceService();