import React, { useState, useEffect, useContext } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Paper, 
  Stepper, 
  Step, 
  StepLabel,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  FormHelperText,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  IconButton,
  Grid,
  Divider
} from '@mui/material';
import { 
  Add as AddIcon, 
  Delete as DeleteIcon,
  CloudUpload as CloudUploadIcon,
  Save as SaveIcon,
  Refresh as RefreshIcon,
  Check as CheckIcon,
  PlayArrow as StartIcon
} from '@mui/icons-material';
import { AuthContext } from '../../context/AuthContext';
import brandVoiceService from '../../services/brandVoiceService';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

const personalityTraits = [
  'Innovative', 'Traditional', 'Bold', 'Conservative', 'Playful',
  'Serious', 'Luxurious', 'Minimalist', 'Empathetic', 'Analytical',
  'Inspirational', 'Practical', 'Authentic', 'Sophisticated', 'Approachable',
  'Exclusive', 'Eco-friendly', 'Tech-savvy', 'Artistic', 'Scientific'
];

const BrandVoiceTrainer = () => {
  const { user } = useContext(AuthContext);
  const [activeStep, setActiveStep] = useState(0);
  const [settings, setSettings] = useState({
    enabled: false,
    tone: 'professional',
    customTone: '',
    style: 'conversational',
    customStyle: '',
    vocabulary: 'simple',
    customVocabulary: '',
    brandPersonality: [],
    avoidWords: [],
    preferredWords: [],
    customInstructions: ''
  });
  const [samples, setSamples] = useState([]);
  const [newSample, setNewSample] = useState({
    title: '',
    content: '',
    contentType: 'text'
  });
  const [trainingStatus, setTrainingStatus] = useState('not_started');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newWord, setNewWord] = useState('');
  const [newPreferredWord, setNewPreferredWord] = useState('');
  
  // Fetch settings and samples on component mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const settingsData = await brandVoiceService.getBrandVoiceSettings();
        setSettings(settingsData);
        
        const samplesData = await brandVoiceService.getSampleContent();
        setSamples(samplesData);
        
        const statusData = await brandVoiceService.getTrainingStatus();
        setTrainingStatus(statusData.status);
      } catch (err) {
        setError('Failed to load brand voice data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);
  
  // Poll for training status when in progress
  useEffect(() => {
    let interval;
    if (trainingStatus === 'in_progress') {
      interval = setInterval(async () => {
        try {
          const statusData = await brandVoiceService.getTrainingStatus();
          setTrainingStatus(statusData.status);
          
          if (statusData.status === 'completed') {
            setSuccess('Brand voice training completed successfully!');
            // Refresh settings to get the updated voice profile
            const settingsData = await brandVoiceService.getBrandVoiceSettings();
            setSettings(settingsData);
          } else if (statusData.status === 'failed') {
            setError('Brand voice training failed. Please try again.');
          }
        } catch (err) {
          console.error('Error checking training status:', err);
        }
      }, 5000); // Check every 5 seconds
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [trainingStatus]);
  
  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };
  
  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };
  
  const handleSettingsChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handlePersonalityChange = (event) => {
    const { value } = event.target;
    setSettings(prev => ({
      ...prev,
      brandPersonality: value
    }));
  };
  
  const handleAddAvoidWord = () => {
    if (newWord && !settings.avoidWords.includes(newWord)) {
      setSettings(prev => ({
        ...prev,
        avoidWords: [...prev.avoidWords, newWord]
      }));
      setNewWord('');
    }
  };
  
  const handleRemoveAvoidWord = (word) => {
    setSettings(prev => ({
      ...prev,
      avoidWords: prev.avoidWords.filter(w => w !== word)
    }));
  };
  
  const handleAddPreferredWord = () => {
    if (newPreferredWord && !settings.preferredWords.includes(newPreferredWord)) {
      setSettings(prev => ({
        ...prev,
        preferredWords: [...prev.preferredWords, newPreferredWord]
      }));
      setNewPreferredWord('');
    }
  };
  
  const handleRemovePreferredWord = (word) => {
    setSettings(prev => ({
      ...prev,
      preferredWords: prev.preferredWords.filter(w => w !== word)
    }));
  };
  
  const handleSaveSettings = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      await brandVoiceService.updateBrandVoiceSettings(settings);
      setSuccess('Brand voice settings saved successfully!');
    } catch (err) {
      setError('Failed to save brand voice settings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSampleChange = (e) => {
    const { name, value } = e.target;
    setNewSample(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleAddSample = async () => {
    if (!newSample.title || !newSample.content) {
      setError('Title and content are required');
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const addedSample = await brandVoiceService.addSampleContent(newSample);
      setSamples(prev => [...prev, addedSample]);
      setNewSample({
        title: '',
        content: '',
        contentType: 'text'
      });
      setSuccess('Sample content added successfully!');
    } catch (err) {
      setError('Failed to add sample content');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteSample = async (sampleId) => {
    setLoading(true);
    setError('');
    
    try {
      await brandVoiceService.deleteSampleContent(sampleId);
      setSamples(prev => prev.filter(sample => sample._id !== sampleId));
      setSuccess('Sample deleted successfully!');
    } catch (err) {
      setError('Failed to delete sample');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleStartTraining = async () => {
    if (samples.length < 3) {
      setError('You need at least 3 content samples to train your brand voice');
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const result = await brandVoiceService.trainBrandVoice();
      setTrainingStatus('in_progress');
      setSuccess('Brand voice training started!');
    } catch (err) {
      setError('Failed to start brand voice training');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Brand Voice Settings
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Tone</InputLabel>
                  <Select
                    name="tone"
                    value={settings.tone}
                    onChange={handleSettingsChange}
                    label="Tone"
                  >
                    <MenuItem value="professional">Professional</MenuItem>
                    <MenuItem value="casual">Casual</MenuItem>
                    <MenuItem value="friendly">Friendly</MenuItem>
                    <MenuItem value="authoritative">Authoritative</MenuItem>
                    <MenuItem value="humorous">Humorous</MenuItem>
                    <MenuItem value="formal">Formal</MenuItem>
                    <MenuItem value="custom">Custom</MenuItem>
                  </Select>
                </FormControl>
                
                {settings.tone === 'custom' && (
                  <TextField
                    fullWidth
                    margin="normal"
                    name="customTone"
                    label="Custom Tone Description"
                    value={settings.customTone}
                    onChange={handleSettingsChange}
                    placeholder="Describe your custom tone..."
                  />
                )}
              </Grid>
              
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Style</InputLabel>
                  <Select
                    name="style"
                    value={settings.style}
                    onChange={handleSettingsChange}
                    label="Style"
                  >
                    <MenuItem value="concise">Concise</MenuItem>
                    <MenuItem value="detailed">Detailed</MenuItem>
                    <MenuItem value="conversational">Conversational</MenuItem>
                    <MenuItem value="technical">Technical</MenuItem>
                    <MenuItem value="storytelling">Storytelling</MenuItem>
                    <MenuItem value="persuasive">Persuasive</MenuItem>
                    <MenuItem value="custom">Custom</MenuItem>
                  </Select>
                </FormControl>
                
                {settings.style === 'custom' && (
                  <TextField
                    fullWidth
                    margin="normal"
                    name="customStyle"
                    label="Custom Style Description"
                    value={settings.customStyle}
                    onChange={handleSettingsChange}
                    placeholder="Describe your custom style..."
                  />
                )}
              </Grid>
              
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Vocabulary Level</InputLabel>
                  <Select
                    name="vocabulary"
                    value={settings.vocabulary}
                    onChange={handleSettingsChange}
                    label="Vocabulary Level"
                  >
                    <MenuItem value="simple">Simple</MenuItem>
                    <MenuItem value="advanced">Advanced</MenuItem>
                    <MenuItem value="technical">Technical</MenuItem>
                    <MenuItem value="industry-specific">Industry-Specific</MenuItem>
                    <MenuItem value="custom">Custom</MenuItem>
                  </Select>
                </FormControl>
                
                {settings.vocabulary === 'custom' && (
                  <TextField
                    fullWidth
                    margin="normal"
                    name="customVocabulary"
                    label="Custom Vocabulary Description"
                    value={settings.customVocabulary}
                    onChange={handleSettingsChange}
                    placeholder="Describe your custom vocabulary..."
                  />
                )}
              </Grid>
              
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Brand Personality</InputLabel>
                  <Select
                    multiple
                    name="brandPersonality"
                    value={settings.brandPersonality}
                    onChange={handlePersonalityChange}
                    input={<OutlinedInput label="Brand Personality" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip key={value} label={value} />
                        ))}
                      </Box>
                    )}
                    MenuProps={MenuProps}
                  >
                    {personalityTraits.map((trait) => (
                      <MenuItem key={trait} value={trait}>
                        {trait}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>Select up to 5 traits that define your brand</FormHelperText>
                </FormControl>
              </Grid>
              
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle1" gutterBottom>
                  Word Preferences
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Words to Avoid
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TextField
                    size="small"
                    value={newWord}
                    onChange={(e) => setNewWord(e.target.value)}
                    placeholder="Enter word to avoid"
                    sx={{ mr: 1 }}
                  />
                  <Button
                    variant="contained"
                    size="small"
                    onClick={handleAddAvoidWord}
                    startIcon={<AddIcon />}
                  >
                    Add
                  </Button>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {settings.avoidWords.map((word) => (
                    <Chip
                      key={word}
                      label={word}
                      onDelete={() => handleRemoveAvoidWord(word)}
                      color="error"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Preferred Words
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TextField
                    size="small"
                    value={newPreferredWord}
                    onChange={(e) => setNewPreferredWord(e.target.value)}
                    placeholder="Enter preferred word"
                    sx={{ mr: 1 }}
                  />
                  <Button
                    variant="contained"
                    size="small"
                    onClick={handleAddPreferredWord}
                    startIcon={<AddIcon />}
                  >
                    Add
                  </Button>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {settings.preferredWords.map((word) => (
                    <Chip
                      key={word}
                      label={word}
                      onDelete={() => handleRemovePreferredWord(word)}
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  margin="normal"
                  name="customInstructions"
                  label="Custom Instructions"
                  value={settings.customInstructions}
                  onChange={handleSettingsChange}
                  placeholder="Add any additional instructions for your brand voice..."
                  helperText="These instructions will be used to further refine your brand voice"
                />
              </Grid>
              
              <Grid item xs={12}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleSaveSettings}
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                >
                  Save Settings
                </Button>
              </Grid>
            </Grid>
          </Box>
        );
        
      case 1:
        return (
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Content Samples
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Add at least 3 content samples that represent your brand voice. These will be used to train the AI to match your style.
            </Typography>
            
            <Paper elevation={0} variant="outlined" sx={{ p: 2, mb: 3 }}>
              <Typography variant="subtitle1" gutterBottom>
                Add New Sample
              </Typography>
              <TextField
                fullWidth
                margin="normal"
                name="title"
                label="Title"
                value={newSample.title}
                onChange={handleSampleChange}
                placeholder="Sample title"
              />
              <FormControl fullWidth margin="normal">
                <InputLabel>Content Type</InputLabel>
                <Select
                  name="contentType"
                  value={newSample.contentType}
                  onChange={handleSampleChange}
                  label="Content Type"
                >
                  <MenuItem value="text">General Text</MenuItem>
                  <MenuItem value="article">Article/Blog Post</MenuItem>
                  <MenuItem value="social">Social Media Post</MenuItem>
                  <MenuItem value="email">Email</MenuItem>
                  <MenuItem value="ad">Advertisement</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
              <TextField
                fullWidth
                multiline
                rows={6}
                margin="normal"
                name="content"
                label="Content"
                value={newSample.content}
                onChange={handleSampleChange}
                placeholder="Paste or write your content sample here..."
              />
              <Button
                variant="contained"
                color="primary"
                onClick={handleAddSample}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <AddIcon />}
                sx={{ mt: 2 }}
              >
                Add Sample
              </Button>
            </Paper>
            
            <Typography variant="subtitle1" gutterBottom>
              Your Samples ({samples.length})
            </Typography>
            
            {samples.length === 0 ? (
              <Alert severity="info">
                You haven't added any content samples yet. Add at least 3 samples to train your brand voice.
              </Alert>
            ) : (
              <Grid container spacing={2}>
                {samples.map((sample) => (
                  <Grid item xs={12} key={sample._id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Box>
                            <Typography variant="h6">{sample.title}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {sample.contentType.charAt(0).toUpperCase() + sample.contentType.slice(1)} • 
                              {new Date(sample.createdAt).toLocaleDateString()}
                            </Typography>
                          </Box>
                          <IconButton 
                            color="error" 
                            onClick={() => handleDeleteSample(sample._id)}
                            disabled={loading}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                        <Typography variant="body2" sx={{ mt: 2, whiteSpace: 'pre-wrap' }}>
                          {sample.content.length > 200 
                            ? `${sample.content.substring(0, 200)}...` 
                            : sample.content}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        );
        
      case 2:
        return (
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Train Your Brand Voice
            </Typography>
            
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body2">
                Training your brand voice will analyze your settings and content samples to create a unique voice profile.
                This process may take a few minutes to complete.
              </Typography>
            </Alert>
            
            <Paper elevation={0} variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
              {trainingStatus === 'not_started' && (
                <>
                  <Typography variant="subtitle1" gutterBottom>
                    Ready to Train
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    You have {samples.length} content samples. {samples.length < 3 && 'You need at least 3 samples to train.'}
                  </Typography>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleStartTraining}
                    disabled={loading || samples.length < 3}
                    startIcon={loading ? <CircularProgress size={20} /> : <StartIcon />}
                    size="large"
                  >
                    Start Training
                  </Button>
                </>
              )}
              
              {trainingStatus === 'in_progress' && (
                <>
                  <CircularProgress size={60} sx={{ mb: 2 }} />
                  <Typography variant="subtitle1" gutterBottom>
                    Training in Progress
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    This may take a few minutes. You can leave this page and come back later.
                  </Typography>
                </>
              )}
              
              {trainingStatus === 'completed' && (
                <>
                  <CheckIcon color="success" sx={{ fontSize: 60, mb: 2 }} />
                  <Typography variant="subtitle1" gutterBottom>
                    Training Complete
                  </Typography>
                  <Typography variant="body2" paragraph>
                    Your brand voice has been successfully trained and is ready to use.
                  </Typography>
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={handleStartTraining}
                    startIcon={<RefreshIcon />}
                  >
                    Retrain
                  </Button>
                </>
              )}
              
              {trainingStatus === 'failed' && (
                <>
                  <Typography variant="subtitle1" color="error" gutterBottom>
                    Training Failed
                  </Typography>
                  <Typography variant="body2" paragraph>
                    There was an error training your brand voice. Please try again.
                  </Typography>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleStartTraining}
                    startIcon={<RefreshIcon />}
                  >
                    Try Again
                  </Button>
                </>
              )}
            </Paper>
          </Box>
        );
        
      default:
        return 'Unknown step';
    }
  };
  
  return (
    <Box sx={{ width: '100%', p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Brand Voice Training
      </Typography>
      <Typography variant="body1" paragraph>
        Train the AI to write content that matches your unique brand voice and style.
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}
      
      <Paper elevation={1} sx={{ mb: 4 }}>
        <Stepper activeStep={activeStep} sx={{ p: 3 }}>
          <Step>
            <StepLabel>Configure Settings</StepLabel>
          </Step>
          <Step>
            <StepLabel>Add Content Samples</StepLabel>
          </Step>
          <Step>
            <StepLabel>Train Brand Voice</StepLabel>
          </Step>
        </Stepper>
        
        {getStepContent(activeStep)}
        
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 2 }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            sx={{ mr: 1 }}
          >
            Back
          </Button>
          <Button
            variant="contained"
            onClick={handleNext}
            disabled={activeStep === 2}
          >
            {activeStep === 2 ? 'Finish' : 'Next'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default BrandVoiceTrainer;