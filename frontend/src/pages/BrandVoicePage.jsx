import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Tabs,
  Tab,
  Paper,
  Alert,
  Button
} from '@mui/material';
import {
  Settings as SettingsIcon,
  School as TrainingIcon,
  Analytics as AnalyticsIcon,
  Help as HelpIcon
} from '@mui/icons-material';
import BrandVoiceSettings from '../components/brandVoice/BrandVoiceSettings';
import BrandVoiceTrainer from '../components/brandVoice/BrandVoiceTrainer';
import BrandVoiceAnalysis from '../components/brandVoice/BrandVoiceAnalysis';

const BrandVoicePage = () => {
  const [activeTab, setActiveTab] = useState(0);
  
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };
  
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" gutterBottom>
          Brand Voice
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Train the AI to write in your unique brand voice and style. Create content that consistently reflects your brand identity.
        </Typography>
      </Box>
      
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="fullWidth"
          indicatorColor="primary"
          textColor="primary"
          aria-label="brand voice tabs"
        >
          <Tab icon={<SettingsIcon />} label="Settings" />
          <Tab icon={<TrainingIcon />} label="Training" />
          <Tab icon={<AnalyticsIcon />} label="Analysis" />
        </Tabs>
      </Paper>
      
      {activeTab === 0 && <BrandVoiceSettings />}
      {activeTab === 1 && <BrandVoiceTrainer />}
      {activeTab === 2 && <BrandVoiceAnalysis />}
      
      <Paper sx={{ p: 3, mt: 4, bgcolor: '#f5f5f5' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
          <HelpIcon color="info" sx={{ mr: 2, mt: 0.5 }} />
          <Box>
            <Typography variant="h6" gutterBottom>
              How Brand Voice Training Works
            </Typography>
            <Typography variant="body2" paragraph>
              Our AI analyzes your content samples to understand your unique writing style, tone, vocabulary, and patterns.
              The more quality samples you provide, the better the AI can match your brand voice.
            </Typography>
            <Typography variant="body2">
              For best results:
            </Typography>
            <ul>
              <li>
                <Typography variant="body2">
                  Provide at least 5-10 high-quality content samples that represent your ideal brand voice
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  Include a variety of content types (articles, social posts, emails) that use your brand voice
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  Be specific in your settings and custom instructions about what makes your voice unique
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  Retrain your brand voice periodically as your style evolves
                </Typography>
              </li>
            </ul>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default BrandVoicePage;