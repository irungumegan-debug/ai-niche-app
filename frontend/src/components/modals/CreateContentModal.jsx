import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Typography,
  Box,
  Chip,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Autocomplete,
  Tabs,
  Tab
} from '@mui/material';
import { 
  Article as ArticleIcon,
  Image as ImageIcon,
  Audiotrack as AudioIcon,
  Videocam as VideoIcon,
  Email as EmailIcon,
  Chat as ChatIcon
} from '@mui/icons-material';
import { createContent } from '../../services/contentService';
import { fetchUserNicheMarkets } from '../../services/nicheService';
import { getTrendingKeywords } from '../../services/seoService';

const contentTypes = [
  { value: 'article', label: 'Article', icon: <ArticleIcon /> },
  { value: 'social', label: 'Social Media Post', icon: <ChatIcon /> },
  { value: 'email', label: 'Email', icon: <EmailIcon /> },
  { value: 'image', label: 'Image', icon: <ImageIcon /> },
  { value: 'video', label: 'Video', icon: <VideoIcon /> },
  { value: 'audio', label: 'Audio', icon: <AudioIcon /> }
];

const toneOptions = [
  'Professional', 'Casual', 'Friendly', 'Authoritative', 'Humorous',
  'Inspirational', 'Educational', 'Persuasive', 'Conversational', 'Formal'
];

const CreateContentModal = ({ open, onClose, onCreateContent }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [nicheMarkets, setNicheMarkets] = useState([]);
  const [trendingKeywords, setTrendingKeywords] = useState([]);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    contentType: 'article',
    format: 'text',
    niche: '',
    tone: 'Professional',
    keywords: [],
    instructions: '',
    targetAudience: ''
  });
  
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        // Fetch user's niche markets
        const niches = await fetchUserNicheMarkets();
        setNicheMarkets(niches);
        
        // If a niche is selected, fetch trending keywords
        if (formData.niche) {
          const selectedNiche = niches.find(niche => niche._id === formData.niche);
          if (selectedNiche) {
            const keywords = await getTrendingKeywords(selectedNiche.name);
            setTrendingKeywords(keywords);
          }
        }
      } catch (error) {
        console.error('Error loading initial data:', error);
      }
    };
    
    if (open) {
      loadInitialData();
    }
  }, [open, formData.niche]);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleKeywordsChange = (event, newValue) => {
    setFormData(prev => ({ ...prev, keywords: newValue }));
  };
  
  const handleNicheChange = async (e) => {
    const nicheId = e.target.value;
    setFormData(prev => ({ ...prev, niche: nicheId }));
    
    if (nicheId) {
      try {
        const selectedNiche = nicheMarkets.find(niche => niche._id === nicheId);
        if (selectedNiche) {
          const keywords = await getTrendingKeywords(selectedNiche.name);
          setTrendingKeywords(keywords);
        }
      } catch (error) {
        console.error('Error fetching trending keywords:', error);
      }
    }
  };
  
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  
  const handleNext = () => {
    setActiveStep(prevStep => prevStep + 1);
  };
  
  const handleBack = () => {
    setActiveStep(prevStep => prevStep - 1);
  };
  
  const handleSubmit = async () => {
    try {
      setLoading(true);
      const newContent = await createContent(formData);
      onCreateContent(newContent);
      resetForm();
    } catch (error) {
      console.error('Error creating content:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      contentType: 'article',
      format: 'text',
      niche: '',
      tone: 'Professional',
      keywords: [],
      instructions: '',
      targetAudience: ''
    });
    setActiveStep(0);
    setTabValue(0);
  };
  
  const handleClose = () => {
    resetForm();
    onClose();
  };
  
  const steps = ['Content Type', 'Basic Info', 'Targeting', 'Generation Settings'];
  
  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ py: 2 }}>
            <Typography variant="h6" gutterBottom>
              Select Content Type
            </Typography>
            
            <Grid container spacing={2} sx={{ mt: 1 }}>
              {contentTypes.map((type) => (
                <Grid item xs={6} sm={4} key={type.value}>
                  <Button
                    variant={formData.contentType === type.value ? 'contained' : 'outlined'}
                    startIcon={type.icon}
                    onClick={() => setFormData(prev => ({ ...prev, contentType: type.value }))}
                    fullWidth
                    sx={{ 
                      py: 2, 
                      display: 'flex', 
                      flexDirection: 'column',
                      height: '100px',
                      justifyContent: 'center'
                    }}
                  >
                    {type.label}
                  </Button>
                </Grid>
              ))}
            </Grid>
            
            {formData.contentType && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Format Options
                </Typography>
                
                <FormControl fullWidth sx={{ mt: 1 }}>
                  <InputLabel>Format</InputLabel>
                  <Select
                    name="format"
                    value={formData.format}
                    onChange={handleChange}
                    label="Format"
                  >
                    {formData.contentType === 'article' && [
                      <MenuItem key="text" value="text">Plain Text</MenuItem>,
                      <MenuItem key="html" value="html">HTML</MenuItem>,
                      <MenuItem key="markdown" value="markdown">Markdown</MenuItem>
                    ]}
                    {formData.contentType === 'social' && [
                      <MenuItem key="text" value="text">Text Post</MenuItem>,
                      <MenuItem key="image" value="image">Image Post</MenuItem>,
                      <MenuItem key="carousel" value="carousel">Carousel</MenuItem>
                    ]}
                    {formData.contentType === 'email' && [
                      <MenuItem key="text" value="text">Plain Text</MenuItem>,
                      <MenuItem key="html" value="html">HTML</MenuItem>
                    ]}
                    {formData.contentType === 'image' && [
                      <MenuItem key="banner" value="banner">Banner</MenuItem>,
                      <MenuItem key="social" value="social">Social Media</MenuItem>,
                      <MenuItem key="ad" value="ad">Advertisement</MenuItem>
                    ]}
                    {formData.contentType === 'video' && [
                      <MenuItem key="short" value="short">Short Video</MenuItem>,
                      <MenuItem key="long" value="long">Long Video</MenuItem>,
                      <MenuItem key="animation" value="animation">Animation</MenuItem>
                    ]}
                    {formData.contentType === 'audio' && [
                      <MenuItem key="podcast" value="podcast">Podcast</MenuItem>,
                      <MenuItem key="voiceover" value="voiceover">Voiceover</MenuItem>
                    ]}
                  </Select>
                </FormControl>
              </Box>
            )}
          </Box>
        );
      
      case 1:
        return (
          <Box sx={{ py: 2 }}>
            <Typography variant="h6" gutterBottom>
              Basic Information
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  name="title"
                  label="Title"
                  value={formData.title}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  name="description"
                  label="Description"
                  value={formData.description}
                  onChange={handleChange}
                  multiline
                  rows={3}
                  fullWidth
                />
              </Grid>
            </Grid>
          </Box>
        );
      
      case 2:
        return (
          <Box sx={{ py: 2 }}>
            <Typography variant="h6" gutterBottom>
              Targeting & SEO
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Niche Market</InputLabel>
                  <Select
                    name="niche"
                    value={formData.niche}
                    onChange={handleNicheChange}
                    label="Niche Market"
                  >
                    <MenuItem value="">None</MenuItem>
                    {nicheMarkets.map(niche => (
                      <MenuItem key={niche._id} value={niche._id}>
                        {niche.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  name="targetAudience"
                  label="Target Audience"
                  value={formData.targetAudience}
                  onChange={handleChange}
                  fullWidth
                  placeholder="E.g., Millennial professionals interested in sustainable living"
                />
              </Grid>
              
              <Grid item xs={12}>
                <Autocomplete
                  multiple
                  freeSolo
                  options={trendingKeywords.map(k => k.keyword)}
                  value={formData.keywords}
                  onChange={handleKeywordsChange}
                  renderTags={(value, getTagProps) =>
                    value.map((option, index) => (
                      <Chip
                        label={option}
                        {...getTagProps({ index })}
                        color="primary"
                        variant="outlined"
                      />
                    ))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Keywords"
                      placeholder="Add keywords"
                      helperText="Add keywords for SEO optimization"
                    />
                  )}
                />
              </Grid>
            </Grid>
          </Box>
        );
      
      case 3:
        return (
          <Box sx={{ py: 2 }}>
            <Typography variant="h6" gutterBottom>
              Generation Settings
            </Typography>
            
            <Tabs value={tabValue} onChange={handleTabChange} sx={{ mb: 2 }}>
              <Tab label="Basic" />
              <Tab label="Advanced" />
            </Tabs>
            
            {tabValue === 0 && (
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Tone</InputLabel>
                    <Select
                      name="tone"
                      value={formData.tone}
                      onChange={handleChange}
                      label="Tone"
                    >
                      {toneOptions.map(tone => (
                        <MenuItem key={tone} value={tone}>
                          {tone}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            )}
            
            {tabValue === 1 && (
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    name="instructions"
                    label="Custom Instructions"
                    value={formData.instructions}
                    onChange={handleChange}
                    multiline
                    rows={4}
                    fullWidth
                    placeholder="Add any specific instructions for content generation"
                  />
                </Grid>
              </Grid>
            )}
          </Box>
        );
      
      default:
        return null;
    }
  };
  
  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: { minHeight: '60vh' }
      }}
    >
      <DialogTitle>
        Create New Content
      </DialogTitle>
      
      <DialogContent dividers>
        <Stepper activeStep={activeStep} sx={{ pt: 2, pb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        
        {getStepContent(activeStep)}
      </DialogContent>
      
      <DialogActions sx={{ px: 3, py: 2, justifyContent: 'space-between' }}>
        <Button onClick={handleClose}>Cancel</Button>
        
        <Box>
          {activeStep > 0 && (
            <Button onClick={handleBack} sx={{ mr: 1 }}>
              Back
            </Button>
          )}
          
          {activeStep < steps.length - 1 ? (
            <Button 
              variant="contained" 
              onClick={handleNext}
              disabled={activeStep === 0 && !formData.contentType}
            >
              Next
            </Button>
          ) : (
            <Button 
              variant="contained" 
              onClick={handleSubmit}
              disabled={loading || !formData.title}
              startIcon={loading && <CircularProgress size={20} />}
            >
              {loading ? 'Creating...' : 'Create Content'}
            </Button>
          )}
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default CreateContentModal;