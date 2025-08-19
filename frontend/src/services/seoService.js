import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class SEOService {
  // Get auth token from local storage
  getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
    };
  }

  // Analyze content for SEO optimization
  async analyzeContent(content) {
    try {
      const response = await axios.post(
        `${API_URL}/seo/analyze`,
        { content },
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error analyzing content for SEO:', error);
      throw error;
    }
  }

  // Get trending keywords for a specific industry or topic
  async getTrendingKeywords(params) {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const response = await axios.get(
        `${API_URL}/seo/trending-keywords?${queryParams}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching trending keywords:', error);
      throw error;
    }
  }

  // Analyze competitors for a specific keyword or niche
  async analyzeCompetitors(params) {
    try {
      const response = await axios.post(
        `${API_URL}/seo/competitors`,
        params,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error analyzing competitors:', error);
      throw error;
    }
  }

  // Get SERP (Search Engine Results Page) insights
  async getSERPInsights(keyword) {
    try {
      const response = await axios.get(
        `${API_URL}/seo/serp?keyword=${encodeURIComponent(keyword)}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching SERP insights for keyword "${keyword}":`, error);
      throw error;
    }
  }

  // Optimize content for SEO
  async optimizeContent(contentId, optimizationParams) {
    try {
      const response = await axios.post(
        `${API_URL}/seo/optimize/${contentId}`,
        optimizationParams,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error optimizing content ID ${contentId} for SEO:`, error);
      throw error;
    }
  }

  // Get SEO recommendations for a specific content
  async getRecommendations(contentId) {
    try {
      const response = await axios.get(
        `${API_URL}/seo/recommendations/${contentId}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching SEO recommendations for content ID ${contentId}:`, error);
      throw error;
    }
  }

  // Check keyword difficulty and search volume
  async checkKeywordMetrics(keywords) {
    try {
      const response = await axios.post(
        `${API_URL}/seo/keyword-metrics`,
        { keywords },
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error checking keyword metrics:', error);
      throw error;
    }
  }

  // Get content readability score and suggestions
  async getReadabilityScore(content) {
    try {
      const response = await axios.post(
        `${API_URL}/seo/readability`,
        { content },
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error getting readability score:', error);
      throw error;
    }
  }
}

export default new SEOService();