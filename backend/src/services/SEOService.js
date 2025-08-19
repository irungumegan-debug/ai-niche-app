const axios = require('axios');
const Content = require('../models/Content');
const User = require('../models/User');

/**
 * Service for SEO optimization and competitor analysis
 */
class SEOService {
  /**
   * Analyze content for SEO optimization
   * @param {String} content - Content to analyze
   * @param {String} keyword - Primary keyword
   * @param {Array} secondaryKeywords - Secondary keywords
   * @param {String} userId - User ID
   * @returns {Object} SEO analysis results
   */
  static async analyzeContent(content, keyword, secondaryKeywords = [], userId) {
    try {
      // Check user API usage
      await this.checkAndUpdateApiUsage(userId);
      
      // Basic SEO analysis
      const contentLower = content.toLowerCase();
      const wordCount = content.split(/\s+/).length;
      
      // Primary keyword analysis
      const keywordLower = keyword.toLowerCase();
      const keywordCount = (contentLower.match(new RegExp(keywordLower, 'g')) || []).length;
      const keywordDensity = (keywordCount / wordCount) * 100;
      
      // Secondary keywords analysis
      const secondaryKeywordAnalysis = secondaryKeywords.map(secondaryKeyword => {
        const secondaryKeywordLower = secondaryKeyword.toLowerCase();
        const count = (contentLower.match(new RegExp(secondaryKeywordLower, 'g')) || []).length;
        const density = (count / wordCount) * 100;
        
        return {
          keyword: secondaryKeyword,
          count,
          density: parseFloat(density.toFixed(2))
        };
      });
      
      // Readability analysis (Flesch-Kincaid)
      const sentences = content.split(/[.!?]+/).filter(Boolean).length;
      const avgWordsPerSentence = wordCount / sentences;
      const syllables = this.countSyllables(content);
      const fleschScore = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * (syllables / wordCount));
      
      // Content structure analysis
      const headings = this.countHeadings(content);
      const paragraphs = content.split(/\n\s*\n/).filter(Boolean).length;
      
      // Generate recommendations
      const recommendations = this.generateRecommendations({
        keywordDensity,
        wordCount,
        fleschScore,
        headings,
        paragraphs,
        keyword,
        secondaryKeywords
      });
      
      return {
        wordCount,
        readability: {
          fleschScore: parseFloat(fleschScore.toFixed(2)),
          interpretation: this.interpretFleschScore(fleschScore),
          avgWordsPerSentence: parseFloat(avgWordsPerSentence.toFixed(2))
        },
        keywordAnalysis: {
          primary: {
            keyword,
            count: keywordCount,
            density: parseFloat(keywordDensity.toFixed(2))
          },
          secondary: secondaryKeywordAnalysis
        },
        structure: {
          headings,
          paragraphs
        },
        recommendations
      };
    } catch (error) {
      console.error('SEO analysis error:', error);
      throw new Error('Error analyzing content for SEO');
    }
  }
  
  /**
   * Get trending keywords for a specific niche
   * @param {String} niche - Niche market
   * @param {String} userId - User ID
   * @returns {Array} Trending keywords
   */
  static async getTrendingKeywords(niche, userId) {
    try {
      // Check user API usage
      await this.checkAndUpdateApiUsage(userId);
      
      // In a real implementation, this would call an external API
      // For now, we'll simulate trending keywords based on the niche
      const simulatedKeywords = this.simulateTrendingKeywords(niche);
      
      return simulatedKeywords;
    } catch (error) {
      console.error('Trending keywords error:', error);
      throw new Error('Error fetching trending keywords');
    }
  }
  
  /**
   * Analyze competitors for a specific keyword or niche
   * @param {String} keyword - Keyword or niche to analyze
   * @param {String} userId - User ID
   * @returns {Array} Competitor analysis results
   */
  static async analyzeCompetitors(keyword, userId) {
    try {
      // Check user API usage
      await this.checkAndUpdateApiUsage(userId);
      
      // In a real implementation, this would call an external API
      // For now, we'll simulate competitor analysis
      const simulatedCompetitors = this.simulateCompetitorAnalysis(keyword);
      
      return simulatedCompetitors;
    } catch (error) {
      console.error('Competitor analysis error:', error);
      throw new Error('Error analyzing competitors');
    }
  }
  
  /**
   * Get SERP insights for a specific keyword
   * @param {String} keyword - Keyword to analyze
   * @param {String} userId - User ID
   * @returns {Object} SERP insights
   */
  static async getSERPInsights(keyword, userId) {
    try {
      // Check user API usage
      await this.checkAndUpdateApiUsage(userId);
      
      // In a real implementation, this would call an external API
      // For now, we'll simulate SERP insights
      const simulatedInsights = this.simulateSERPInsights(keyword);
      
      return simulatedInsights;
    } catch (error) {
      console.error('SERP insights error:', error);
      throw new Error('Error fetching SERP insights');
    }
  }
  
  /**
   * Optimize content based on SEO analysis
   * @param {String} content - Original content
   * @param {String} keyword - Primary keyword
   * @param {Array} secondaryKeywords - Secondary keywords
   * @param {String} userId - User ID
   * @returns {Object} Optimized content and suggestions
   */
  static async optimizeContent(content, keyword, secondaryKeywords = [], userId) {
    try {
      // Check user API usage
      await this.checkAndUpdateApiUsage(userId);
      
      // First analyze the content
      const analysis = await this.analyzeContent(content, keyword, secondaryKeywords, userId);
      
      // In a real implementation, this would use AI to optimize the content
      // For now, we'll simulate optimization with basic improvements
      let optimizedContent = content;
      
      // Ensure keyword is in the first paragraph if it's not already
      const paragraphs = content.split(/\n\s*\n/);
      const firstParagraphHasKeyword = paragraphs[0].toLowerCase().includes(keyword.toLowerCase());
      
      if (!firstParagraphHasKeyword && paragraphs.length > 0) {
        // Add keyword to first paragraph if it doesn't have it
        const words = paragraphs[0].split(' ');
        const insertPosition = Math.min(words.length - 1, 10); // Insert within first 10 words or at end
        words.splice(insertPosition, 0, keyword);
        paragraphs[0] = words.join(' ');
        optimizedContent = paragraphs.join('\n\n');
      }
      
      // Add a heading with the keyword if there are no headings
      if (analysis.structure.headings === 0) {
        optimizedContent = `## ${keyword.charAt(0).toUpperCase() + keyword.slice(1)}\n\n${optimizedContent}`;
      }
      
      // Generate optimization suggestions
      const suggestions = this.generateOptimizationSuggestions(analysis, keyword, secondaryKeywords);
      
      return {
        originalContent: content,
        optimizedContent,
        suggestions,
        analysis
      };
    } catch (error) {
      console.error('Content optimization error:', error);
      throw new Error('Error optimizing content');
    }
  }
  
  /**
   * Check and update user API usage
   * @param {String} userId - User ID
   */
  static async checkAndUpdateApiUsage(userId) {
    try {
      const user = await User.findById(userId);
      
      if (!user) {
        throw new Error('User not found');
      }
      
      // Check if user has reached monthly limit
      if (user.apiUsage.count >= user.apiUsage.monthlyLimit) {
        throw new Error('Monthly API usage limit reached');
      }
      
      // Update API usage count
      await User.findByIdAndUpdate(userId, {
        $inc: { 'apiUsage.count': 1 },
        $set: { 'apiUsage.lastUsed': new Date() }
      });
    } catch (error) {
      console.error('API usage check error:', error);
      throw error;
    }
  }
  
  /**
   * Count syllables in text (simplified algorithm)
   * @param {String} text - Text to analyze
   * @returns {Number} Syllable count
   */
  static countSyllables(text) {
    // This is a simplified syllable counter
    const words = text.toLowerCase().split(/\s+/);
    let count = 0;
    
    const vowels = ['a', 'e', 'i', 'o', 'u', 'y'];
    
    for (const word of words) {
      let wordCount = 0;
      let prevIsVowel = false;
      
      for (let i = 0; i < word.length; i++) {
        const isVowel = vowels.includes(word[i]);
        if (isVowel && !prevIsVowel) {
          wordCount++;
        }
        prevIsVowel = isVowel;
      }
      
      // Words should have at least one syllable
      count += Math.max(1, wordCount);
    }
    
    return count;
  }
  
  /**
   * Count headings in content
   * @param {String} content - Content to analyze
   * @returns {Number} Heading count
   */
  static countHeadings(content) {
    // Count markdown headings
    const headingMatches = content.match(/^#{1,6}\s+.+$/gm);
    return headingMatches ? headingMatches.length : 0;
  }
  
  /**
   * Interpret Flesch-Kincaid readability score
   * @param {Number} score - Flesch-Kincaid score
   * @returns {String} Interpretation
   */
  static interpretFleschScore(score) {
    if (score >= 90) return 'Very Easy';
    if (score >= 80) return 'Easy';
    if (score >= 70) return 'Fairly Easy';
    if (score >= 60) return 'Standard';
    if (score >= 50) return 'Fairly Difficult';
    if (score >= 30) return 'Difficult';
    return 'Very Difficult';
  }
  
  /**
   * Generate SEO recommendations
   * @param {Object} analysis - Content analysis
   * @returns {Array} Recommendations
   */
  static generateRecommendations(analysis) {
    const recommendations = [];
    
    // Word count recommendations
    if (analysis.wordCount < 300) {
      recommendations.push('Increase content length to at least 300 words for better SEO performance.');
    }
    
    // Keyword density recommendations
    if (analysis.keywordDensity < 0.5) {
      recommendations.push(`Increase primary keyword (${analysis.keyword}) density, currently too low at ${analysis.keywordDensity.toFixed(2)}%.`);
    } else if (analysis.keywordDensity > 2.5) {
      recommendations.push(`Decrease primary keyword (${analysis.keyword}) density, currently too high at ${analysis.keywordDensity.toFixed(2)}%.`);
    }
    
    // Readability recommendations
    if (analysis.fleschScore < 50) {
      recommendations.push('Improve readability by using shorter sentences and simpler words.');
    }
    
    // Structure recommendations
    if (analysis.headings === 0) {
      recommendations.push('Add headings to structure your content better.');
    }
    
    if (analysis.paragraphs < 3) {
      recommendations.push('Break content into more paragraphs for better readability.');
    }
    
    // Secondary keywords recommendations
    if (analysis.secondaryKeywords.length > 0 && analysis.secondaryKeywords.length < 3) {
      recommendations.push('Consider using more secondary keywords to improve topical relevance.');
    }
    
    return recommendations;
  }
  
  /**
   * Generate optimization suggestions
   * @param {Object} analysis - Content analysis
   * @param {String} keyword - Primary keyword
   * @param {Array} secondaryKeywords - Secondary keywords
   * @returns {Array} Optimization suggestions
   */
  static generateOptimizationSuggestions(analysis, keyword, secondaryKeywords) {
    const suggestions = [];
    
    // Title suggestion
    suggestions.push(`Include "${keyword}" in your title tag, preferably near the beginning.`);
    
    // Meta description suggestion
    suggestions.push(`Create a compelling meta description (150-160 characters) that includes "${keyword}".`);
    
    // URL suggestion
    suggestions.push(`Use a clean URL structure that includes "${keyword}".`);
    
    // Image alt text suggestion
    suggestions.push('Add descriptive alt text to all images, including your primary keyword where relevant.');
    
    // Internal linking suggestion
    suggestions.push('Add internal links to other relevant content on your site.');
    
    // External linking suggestion
    suggestions.push('Include 1-3 outbound links to authoritative sources to improve credibility.');
    
    // Secondary keywords suggestion
    if (secondaryKeywords.length > 0) {
      suggestions.push(`Naturally incorporate secondary keywords: ${secondaryKeywords.join(', ')}.`);
    }
    
    return suggestions;
  }
  
  /**
   * Simulate trending keywords for a niche
   * @param {String} niche - Niche market
   * @returns {Array} Simulated trending keywords
   */
  static simulateTrendingKeywords(niche) {
    // This is a simulation - in a real app, this would call an external API
    const nicheLower = niche.toLowerCase();
    
    const keywordSets = {
      'sustainable fashion': [
        { keyword: 'eco-friendly clothing brands', volume: 12500, difficulty: 67, trend: 'up' },
        { keyword: 'sustainable fashion trends 2023', volume: 8200, difficulty: 54, trend: 'up' },
        { keyword: 'ethical clothing manufacturers', volume: 6700, difficulty: 62, trend: 'stable' },
        { keyword: 'zero waste fashion', volume: 5400, difficulty: 48, trend: 'up' },
        { keyword: 'sustainable luxury brands', volume: 4900, difficulty: 71, trend: 'up' }
      ],
      'digital marketing': [
        { keyword: 'tiktok marketing strategy', volume: 18600, difficulty: 75, trend: 'up' },
        { keyword: 'ai content marketing', volume: 14300, difficulty: 68, trend: 'up' },
        { keyword: 'instagram algorithm 2023', volume: 12100, difficulty: 72, trend: 'stable' },
        { keyword: 'google analytics 4 tutorial', volume: 9800, difficulty: 65, trend: 'up' },
        { keyword: 'voice search optimization', volume: 7200, difficulty: 59, trend: 'up' }
      ],
      'health and wellness': [
        { keyword: 'gut health supplements', volume: 22400, difficulty: 82, trend: 'up' },
        { keyword: 'anti-inflammatory diet plan', volume: 16800, difficulty: 74, trend: 'up' },
        { keyword: 'mental health apps', volume: 15300, difficulty: 69, trend: 'up' },
        { keyword: 'home workout equipment', volume: 13700, difficulty: 77, trend: 'down' },
        { keyword: 'intermittent fasting benefits', volume: 11900, difficulty: 71, trend: 'stable' }
      ],
      'technology': [
        { keyword: 'ai tools for productivity', volume: 19700, difficulty: 79, trend: 'up' },
        { keyword: 'best budget smartphones 2023', volume: 17500, difficulty: 83, trend: 'stable' },
        { keyword: 'web3 explained', volume: 14200, difficulty: 68, trend: 'up' },
        { keyword: 'cybersecurity for small business', volume: 11800, difficulty: 72, trend: 'up' },
        { keyword: 'smart home automation systems', volume: 10400, difficulty: 76, trend: 'up' }
      ]
    };
    
    // Find the closest matching niche or return default
    for (const key in keywordSets) {
      if (nicheLower.includes(key) || key.includes(nicheLower)) {
        return keywordSets[key];
      }
    }
    
    // Default keywords if no match found
    return [
      { keyword: `${niche} trends`, volume: 8500, difficulty: 65, trend: 'up' },
      { keyword: `best ${niche} products`, volume: 7200, difficulty: 70, trend: 'stable' },
      { keyword: `${niche} tips`, volume: 6100, difficulty: 55, trend: 'up' },
      { keyword: `${niche} for beginners`, volume: 5400, difficulty: 50, trend: 'up' },
      { keyword: `affordable ${niche} solutions`, volume: 4300, difficulty: 60, trend: 'stable' }
    ];
  }
  
  /**
   * Simulate competitor analysis
   * @param {String} keyword - Keyword or niche
   * @returns {Array} Simulated competitor analysis
   */
  static simulateCompetitorAnalysis(keyword) {
    // This is a simulation - in a real app, this would call an external API
    return [
      {
        domain: 'industry-leader.com',
        title: `Ultimate Guide to ${keyword.charAt(0).toUpperCase() + keyword.slice(1)}`,
        contentScore: 92,
        wordCount: 2450,
        keywordDensity: 1.8,
        backlinks: 1240,
        socialShares: 3500,
        strengths: ['Comprehensive content', 'High authority domain', 'Strong backlink profile'],
        weaknesses: ['Older content', 'Few images', 'Limited video content']
      },
      {
        domain: 'trending-blog.com',
        title: `10 Best ${keyword.charAt(0).toUpperCase() + keyword.slice(1)} Strategies for 2023`,
        contentScore: 87,
        wordCount: 1850,
        keywordDensity: 2.1,
        backlinks: 860,
        socialShares: 4200,
        strengths: ['Recent content', 'Strong social engagement', 'Good use of visuals'],
        weaknesses: ['Fewer backlinks', 'Less detailed than top competitor', 'Limited internal linking']
      },
      {
        domain: 'niche-expert.com',
        title: `How to Master ${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: Expert Tips`,
        contentScore: 84,
        wordCount: 2100,
        keywordDensity: 1.6,
        backlinks: 920,
        socialShares: 2800,
        strengths: ['Expert perspective', 'Good use of case studies', 'Strong internal linking'],
        weaknesses: ['Less social engagement', 'Fewer images', 'Complex language']
      }
    ];
  }
  
  /**
   * Simulate SERP insights
   * @param {String} keyword - Keyword
   * @returns {Object} Simulated SERP insights
   */
  static simulateSERPInsights(keyword) {
    // This is a simulation - in a real app, this would call an external API
    return {
      keyword,
      searchVolume: Math.floor(Math.random() * 15000) + 5000,
      difficulty: Math.floor(Math.random() * 50) + 50,
      cpc: parseFloat((Math.random() * 5 + 1).toFixed(2)),
      topResults: [
        {
          position: 1,
          title: `Ultimate Guide to ${keyword.charAt(0).toUpperCase() + keyword.slice(1)}`,
          url: 'https://industry-leader.com/ultimate-guide',
          snippet: `Comprehensive guide covering all aspects of ${keyword}. Learn expert strategies, tips, and best practices to master ${keyword} in 2023.`,
          features: ['Featured snippet', 'Site links', 'Image pack']
        },
        {
          position: 2,
          title: `10 Best ${keyword.charAt(0).toUpperCase() + keyword.slice(1)} Strategies for 2023`,
          url: 'https://trending-blog.com/best-strategies',
          snippet: `Discover the top 10 ${keyword} strategies that are working right now. Updated for 2023 with real-world examples and case studies.`,
          features: ['Image pack', 'Video carousel']
        },
        {
          position: 3,
          title: `How to Master ${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: Expert Tips`,
          url: 'https://niche-expert.com/expert-tips',
          snippet: `Expert advice on mastering ${keyword}. Learn from industry professionals with years of experience in ${keyword} optimization.`,
          features: ['People also ask']
        }
      ],
      featuredSnippets: [
        `${keyword.charAt(0).toUpperCase() + keyword.slice(1)} is a strategy that helps businesses improve their online visibility and reach target audiences more effectively.`,
        `The top 3 ${keyword} strategies include content optimization, technical improvements, and user experience enhancement.`,
        `To measure ${keyword} success, track metrics such as organic traffic, conversion rates, and keyword rankings.`
      ],
      peopleAlsoAsk: [
        `What is the best ${keyword} strategy?`,
        `How much does ${keyword} cost?`,
        `Is ${keyword} worth it in 2023?`,
        `How long does it take to see results from ${keyword}?`
      ],
      relatedKeywords: [
        `${keyword} tools`,
        `${keyword} services`,
        `${keyword} examples`,
        `${keyword} case studies`,
        `${keyword} for beginners`,
        `advanced ${keyword} techniques`
      ]
    };
  }
}

module.exports = SEOService;