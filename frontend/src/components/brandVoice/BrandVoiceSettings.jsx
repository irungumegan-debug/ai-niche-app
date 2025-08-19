import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  FormHelperText,
  Button,
  Alert,
  CircularProgress,
  Switch,
  FormControlLabel,
  Divider
} from '@mui/material';
import {
  Save as SaveIcon,
  Add as AddIcon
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

const BrandVoiceSettings = () => {
  const { user } = useContext(AuthContext);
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newWord, setNewWord] = useState('');
  const [newPreferredWord, setNewPreferredWord] = useState('');
  
  // Fetch settings on component mount
  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const settingsData = await brandVoiceService.getBrandVoiceSettings();
        setSettings(settingsData);
      } catch (err) {
        setError('Failed to load brand voice settings');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSettings();
  }, []);
  
  const handleSettingsChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleSwitchChange = (e) => {
    const { name, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: checked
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
  
  return (
    <Box sx={{ width: '100%', p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Brand Voice Settings
      </Typography>
      <Typography variant="body1" paragraph>
        Configure how your brand voice should sound across all generated content.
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
      
      <Paper elevation={1} sx={{ p: 3, mb: 4 }}>
        <FormControlLabel
          control={
            <Switch
              checked={settings.enabled}
              onChange={handleSwitchChange}
              name="enabled"
              color="primary"
            />
          }
          label="Enable Brand Voice"
          sx={{ mb: 2 }}
        />
        
        <Typography variant="body2" color="text.secondary" paragraph>
          When enabled, all generated content will use your brand voice settings.
          {!settings.enabled && ' Currently disabled, content will be generated with standard settings.'}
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
                disabled={!settings.enabled}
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
                disabled={!settings.enabled}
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
                disabled={!settings.enabled}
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
                disabled={!settings.enabled}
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
                disabled={!settings.enabled}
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
                disabled={!settings.enabled}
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
                disabled={!settings.enabled}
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
                disabled={!settings.enabled}
              />
              <Button
                variant="contained"
                size="small"
                onClick={handleAddAvoidWord}
                startIcon={<AddIcon />}
                disabled={!settings.enabled}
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
                  disabled={!settings.enabled}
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
                disabled={!settings.enabled}
              />
              <Button
                variant="contained"
                size="small"
                onClick={handleAddPreferredWord}
                startIcon={<AddIcon />}
                disabled={!settings.enabled}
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
                  disabled={!settings.enabled}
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
              disabled={!settings.enabled}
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
      </Paper>
    </Box>
  );
};

export default BrandVoiceSettings;