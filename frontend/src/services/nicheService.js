import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class NicheService {
  // Get auth token from local storage
  getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
    };
  }

  // Get all niche markets for the current user
  async getUserNicheMarkets() {
    try {
      const response = await axios.get(
        `${API_URL}/niches/user`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching user niche markets:', error);
      throw error;
    }
  }

  // Get a single niche market by ID
  async getNicheMarketById(nicheId) {
    try {
      const response = await axios.get(
        `${API_URL}/niches/${nicheId}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching niche market with ID ${nicheId}:`, error);
      throw error;
    }
  }

  // Get public niche markets
  async getPublicNicheMarkets(page = 1, limit = 10) {
    try {
      const response = await axios.get(
        `${API_URL}/niches/public?page=${page}&limit=${limit}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching public niche markets:', error);
      throw error;
    }
  }

  // Create a new niche market
  async createNicheMarket(nicheData) {
    try {
      const response = await axios.post(
        `${API_URL}/niches`,
        nicheData,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error creating niche market:', error);
      throw error;
    }
  }

  // Update existing niche market
  async updateNicheMarket(nicheId, nicheData) {
    try {
      const response = await axios.put(
        `${API_URL}/niches/${nicheId}`,
        nicheData,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating niche market with ID ${nicheId}:`, error);
      throw error;
    }
  }

  // Delete niche market
  async deleteNicheMarket(nicheId) {
    try {
      const response = await axios.delete(
        `${API_URL}/niches/${nicheId}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error deleting niche market with ID ${nicheId}:`, error);
      throw error;
    }
  }

  // Generate niche market suggestions
  async generateNicheSuggestions(params) {
    try {
      const response = await axios.post(
        `${API_URL}/niches/suggestions`,
        params,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error generating niche market suggestions:', error);
      throw error;
    }
  }

  // Find similar niche markets
  async findSimilarNiches(nicheId) {
    try {
      const response = await axios.get(
        `${API_URL}/niches/${nicheId}/similar`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error finding similar niches for ID ${nicheId}:`, error);
      throw error;
    }
  }

  // Get trending keywords for a niche market
  async getTrendingKeywords(nicheId) {
    try {
      const response = await axios.get(
        `${API_URL}/niches/${nicheId}/trending-keywords`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching trending keywords for niche ID ${nicheId}:`, error);
      throw error;
    }
  }
}

export default new NicheService();