const { Configuration, OpenAIApi } = require('openai');
const Content = require('../models/Content');
const User = require('../models/User');
const NicheMarket = require('../models/NicheMarket');

class AIContentService {
  constructor() {
    this.configuration = new Configuration({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.openai = new OpenAIApi(this.configuration);
  }

  /**
   * Generate text content based on user input and niche market
   * @param {Object} params - Content generation parameters
   * @returns {Promise<Object>} Generated content
   */
  async generateTextContent(params) {
    const {
      userId,
      contentType,
      title,
      description,
      nicheId,
      tone = [],
      style = [],
      keywords = [],
      length = 'medium',
      format = 'markdown',
      additionalInstructions = ''
    } = params;

    // Get user for brand voice settings
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    // Check user's API usage limits
    if (user.subscription === 'free' && user.apiUsage.contentGenerated >= user.apiUsage.monthlyLimit) {
      throw new Error('Monthly content generation limit reached');
    }

    // Get niche market details if provided
    let nicheMarket = null;
    if (nicheId) {
      nicheMarket = await NicheMarket.findById(nicheId);
      if (!nicheMarket) throw new Error('Niche market not found');
    }

    // Prepare prompt based on content type and niche
    const prompt = this._buildTextPrompt({
      contentType,
      title,
      description,
      nicheMarket,
      tone,
      style,
      keywords,
      length,
      brandVoice: user.brandVoiceSettings,
      additionalInstructions
    });

    // Generate content using OpenAI
    const completion = await this.openai.createCompletion({
      model: "text-davinci-003", // Use appropriate model based on user's subscription
      prompt,
      max_tokens: this._getMaxTokensByLength(length),
      temperature: 0.7,
      top_p: 1,
      frequency_penalty: 0.5,
      presence_penalty: 0.5
    });

    // Format the content based on requested format
    const generatedText = completion.data.choices[0].text.trim();
    const formattedContent = this._formatContent(generatedText, format);

    // Update user's API usage
    await User.findByIdAndUpdate(userId, {
      $inc: { 'apiUsage.contentGenerated': 1 }
    });

    // Create and save content record
    const content = new Content({
      user: userId,
      title,
      description,
      contentType,
      format,
      content: {
        [format]: formattedContent
      },
      niche: nicheMarket ? {
        name: nicheMarket.name,
        targetAudience: nicheMarket.targetAudience.demographics.gender,
        region: nicheMarket.geography.regions.join(', '),
        industry: nicheMarket.industry
      } : null,
      tone,
      style,
      seo: {
        keywords
      },
      generationPrompt: prompt,
      generationSettings: {
        temperature: 0.7,
        maxTokens: this._getMaxTokensByLength(length),
        model: "text-davinci-003"
      }
    });

    await content.save();

    return {
      content: formattedContent,
      contentId: content._id
    };
  }

  /**
   * Generate image content based on text description
   * @param {Object} params - Image generation parameters
   * @returns {Promise<Object>} Generated image URLs
   */
  async generateImageContent(params) {
    const {
      userId,
      title,
      description,
      nicheId,
      style = [],
      size = '1024x1024',
      count = 1
    } = params;

    // Get user for API usage check
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    // Check user's API usage limits
    if (user.subscription === 'free' && user.apiUsage.contentGenerated >= user.apiUsage.monthlyLimit) {
      throw new Error('Monthly content generation limit reached');
    }

    // Get niche market details if provided
    let nicheMarket = null;
    if (nicheId) {
      nicheMarket = await NicheMarket.findById(nicheId);
      if (!nicheMarket) throw new Error('Niche market not found');
    }

    // Build image prompt
    const prompt = this._buildImagePrompt({
      title,
      description,
      nicheMarket,
      style
    });

    // Generate images using OpenAI
    const response = await this.openai.createImage({
      prompt,
      n: count,
      size: size
    });

    const imageUrls = response.data.data.map(item => item.url);

    // Update user's API usage
    await User.findByIdAndUpdate(userId, {
      $inc: { 'apiUsage.contentGenerated': 1 }
    });

    // Create and save content record
    const content = new Content({
      user: userId,
      title,
      description,
      contentType: 'image',
      format: 'image',
      content: {
        mediaUrls: imageUrls
      },
      niche: nicheMarket ? {
        name: nicheMarket.name,
        targetAudience: nicheMarket.targetAudience.demographics.gender,
        region: nicheMarket.geography.regions.join(', '),
        industry: nicheMarket.industry
      } : null,
      style,
      generationPrompt: prompt,
      generationSettings: {
        size,
        count,
        model: "dall-e-2"
      }
    });

    await content.save();

    return {
      imageUrls,
      contentId: content._id
    };
  }

  /**
   * Generate audio content from text (text-to-speech)
   * @param {Object} params - Audio generation parameters
   * @returns {Promise<Object>} Generated audio URL
   */
  async generateAudioContent(params) {
    const {
      userId,
      title,
      text,
      voice = 'neutral',
      format = 'mp3'
    } = params;

    // Get user for API usage check
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    // Check user's API usage limits
    if (user.subscription === 'free' && user.apiUsage.contentGenerated >= user.apiUsage.monthlyLimit) {
      throw new Error('Monthly content generation limit reached');
    }

    // This would integrate with a TTS service like Amazon Polly, Google TTS, etc.
    // For now, we'll simulate the response
    const audioUrl = `https://example.com/audio/${Date.now()}.${format}`;

    // Update user's API usage
    await User.findByIdAndUpdate(userId, {
      $inc: { 'apiUsage.contentGenerated': 1 }
    });

    // Create and save content record
    const content = new Content({
      user: userId,
      title,
      contentType: 'podcast',
      format: 'audio',
      content: {
        text,
        mediaUrls: [audioUrl]
      },
      generationSettings: {
        voice,
        format
      }
    });

    await content.save();

    return {
      audioUrl,
      contentId: content._id
    };
  }

  /**
   * Generate video content with avatars/animations
   * @param {Object} params - Video generation parameters
   * @returns {Promise<Object>} Generated video URL
   */
  async generateVideoContent(params) {
    const {
      userId,
      title,
      script,
      avatar = 'default',
      duration = 60, // seconds
      resolution = '720p'
    } = params;

    // Get user for API usage check
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    // Check user's API usage limits and subscription level
    // Video generation might be limited to higher subscription tiers
    if (user.subscription === 'free') {
      throw new Error('Video generation requires a Pro or Enterprise subscription');
    }

    // This would integrate with a video generation service
    // For now, we'll simulate the response
    const videoUrl = `https://example.com/video/${Date.now()}.mp4`;
    const thumbnailUrl = `https://example.com/thumbnail/${Date.now()}.jpg`;

    // Update user's API usage
    await User.findByIdAndUpdate(userId, {
      $inc: { 'apiUsage.contentGenerated': 1 }
    });

    // Create and save content record
    const content = new Content({
      user: userId,
      title,
      contentType: 'video',
      format: 'video',
      content: {
        text: script,
        mediaUrls: [videoUrl],
        thumbnailUrl
      },
      generationSettings: {
        avatar,
        duration,
        resolution
      }
    });

    await content.save();

    return {
      videoUrl,
      thumbnailUrl,
      contentId: content._id
    };
  }

  /**
   * Build a prompt for text content generation
   * @private
   */
  _buildTextPrompt(params) {
    const {
      contentType,
      title,
      description,
      nicheMarket,
      tone,
      style,
      keywords,
      length,
      brandVoice,
      additionalInstructions
    } = params;

    let prompt = `Create ${contentType === 'article' ? 'an' : 'a'} ${contentType} `;
    
    if (title) {
      prompt += `with the title "${title}" `;
    }
    
    if (description) {
      prompt += `about ${description}. `;
    }
    
    // Add niche market context if available
    if (nicheMarket) {
      prompt += `Target audience: ${nicheMarket.targetAudience.demographics.gender.join(', ')} `;
      prompt += `aged ${nicheMarket.targetAudience.demographics.ageRange.min}-${nicheMarket.targetAudience.demographics.ageRange.max}, `;
      prompt += `located in ${nicheMarket.geography.regions.join(', ')}. `;
      prompt += `Industry: ${nicheMarket.industry}. `;
      
      if (nicheMarket.targetAudience.psychographics.interests.length > 0) {
        prompt += `They are interested in ${nicheMarket.targetAudience.psychographics.interests.join(', ')}. `;
      }
      
      if (nicheMarket.targetAudience.psychographics.painPoints.length > 0) {
        prompt += `Their pain points include ${nicheMarket.targetAudience.psychographics.painPoints.join(', ')}. `;
      }
    }
    
    // Add tone and style
    if (tone.length > 0) {
      prompt += `Use a ${tone.join(', ')} tone. `;
    }
    
    if (style.length > 0) {
      prompt += `Write in a ${style.join(', ')} style. `;
    }
    
    // Add brand voice if available
    if (brandVoice && brandVoice.guidelines) {
      prompt += `Follow these brand guidelines: ${brandVoice.guidelines}. `;
    }
    
    // Add keywords for SEO
    if (keywords.length > 0) {
      prompt += `Include the following keywords naturally: ${keywords.join(', ')}. `;
    }
    
    // Add length instruction
    switch (length) {
      case 'short':
        prompt += 'Keep it brief and concise. ';
        break;
      case 'medium':
        prompt += 'Write a moderate length piece. ';
        break;
      case 'long':
        prompt += 'Create a comprehensive, in-depth piece. ';
        break;
    }
    
    // Add additional instructions
    if (additionalInstructions) {
      prompt += additionalInstructions;
    }
    
    return prompt;
  }

  /**
   * Build a prompt for image generation
   * @private
   */
  _buildImagePrompt(params) {
    const {
      title,
      description,
      nicheMarket,
      style
    } = params;

    let prompt = '';
    
    if (description) {
      prompt += description;
    } else if (title) {
      prompt += title;
    }
    
    // Add niche market context if available
    if (nicheMarket) {
      prompt += ` For ${nicheMarket.targetAudience.demographics.gender.join(', ')} `;
      prompt += `aged ${nicheMarket.targetAudience.demographics.ageRange.min}-${nicheMarket.targetAudience.demographics.ageRange.max}, `;
      prompt += `in ${nicheMarket.geography.regions.join(', ')}. `;
    }
    
    // Add style
    if (style.length > 0) {
      prompt += ` Style: ${style.join(', ')}.`;
    }
    
    return prompt;
  }

  /**
   * Format content based on requested format
   * @private
   */
  _formatContent(text, format) {
    switch (format) {
      case 'html':
        // Convert markdown to HTML or ensure proper HTML formatting
        return `<div>${text.replace(/\n/g, '<br>')}</div>`;
      case 'markdown':
        // Ensure proper markdown formatting
        return text;
      case 'text':
      default:
        return text;
    }
  }

  /**
   * Get max tokens based on content length
   * @private
   */
  _getMaxTokensByLength(length) {
    switch (length) {
      case 'short':
        return 500;
      case 'medium':
        return 1500;
      case 'long':
        return 3000;
      default:
        return 1500;
    }
  }
}

module.exports = new AIContentService();