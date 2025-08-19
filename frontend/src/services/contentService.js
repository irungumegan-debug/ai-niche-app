import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ContentService {
  // Get auth token from local storage
  getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
    };
  }

  // Get all content for the current user
  async getUserContent(page = 1, limit = 10, filters = {}) {
    try {
      const queryParams = new URLSearchParams({
        page,
        limit,
        ...filters,
      }).toString();
      
      const response = await axios.get(
        `${API_URL}/content?${queryParams}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching user content:', error);
      throw error;
    }
  }

  // Get a single content item by ID
  async getContentById(contentId) {
    try {
      const response = await axios.get(
        `${API_URL}/content/${contentId}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching content with ID ${contentId}:`, error);
      throw error;
    }
  }

  // Generate new content
  async generateContent(contentData) {
    try {
      const response = await axios.post(
        `${API_URL}/content/generate`,
        contentData,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error generating content:', error);
      throw error;
    }
  }

  // Update existing content
  async updateContent(contentId, contentData) {
    try {
      const response = await axios.put(
        `${API_URL}/content/${contentId}`,
        contentData,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating content with ID ${contentId}:`, error);
      throw error;
    }
  }

  // Delete content
  async deleteContent(contentId) {
    try {
      const response = await axios.delete(
        `${API_URL}/content/${contentId}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error deleting content with ID ${contentId}:`, error);
      throw error;
    }
  }

  // Publish content
  async publishContent(contentId) {
    try {
      const response = await axios.post(
        `${API_URL}/content/${contentId}/publish`,
        {},
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error publishing content with ID ${contentId}:`, error);
      throw error;
    }
  }

  // Generate variations of existing content
  async generateVariations(contentId, variationOptions) {
    try {
      const response = await axios.post(
        `${API_URL}/content/${contentId}/variations`,
        variationOptions,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error generating variations for content ID ${contentId}:`, error);
      throw error;
    }
  }

  // Get content templates
  async getContentTemplates(contentType) {
    try {
      const queryParams = contentType ? `?type=${contentType}` : '';
      const response = await axios.get(
        `${API_URL}/templates${queryParams}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching content templates:', error);
      throw error;
    }
  }
}

export default new ContentService();