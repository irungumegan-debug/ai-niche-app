import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tabs,
  Tab,
  Paper,
  Alert,
  CircularProgress,
  Chip
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Settings as SettingsIcon,
  CreditCard as PaymentIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Settings = () => {
  const { userProfile, subscription, updateSubscription, loading, error } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState(subscription?.type || 'free');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Reset success message after 5 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);
  
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };
  
  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
  };
  
  const handleSubscriptionUpdate = async () => {
    try {
      await updateSubscription({ type: selectedPlan });
      setSuccessMessage(`Successfully updated to ${selectedPlan.toUpperCase()} plan!`);
    } catch (err) {
      // Error is handled by the AuthContext
      console.error('Failed to update subscription:', err);
    }
  };
  
  const plans = [
    {
      name: 'Free',
      value: 'free',
      price: '$0',
      period: 'forever',
      features: [
        { text: '10 AI content generations per month', included: true },
        { text: 'Basic analytics', included: true },
        { text: 'Standard templates', included: true },
        { text: 'Single niche market', included: true },
        { text: 'Brand voice training (limited)', included: false },
        { text: 'Advanced SEO tools', included: false },
        { text: 'Priority support', included: false },
      ],
      buttonText: subscription?.type === 'free' ? 'Current Plan' : 'Select Plan',
      buttonVariant: subscription?.type === 'free' ? 'outlined' : 'contained',
      buttonDisabled: subscription?.type === 'free',
    },
    {
      name: 'Pro',
      value: 'pro',
      price: '$29',
      period: 'per month',
      features: [
        { text: '100 AI content generations per month', included: true },
        { text: 'Advanced analytics', included: true },
        { text: 'Premium templates', included: true },
        { text: 'Multiple niche markets', included: true },
        { text: 'Brand voice training', included: true },
        { text: 'Advanced SEO tools', included: true },
        { text: 'Priority support', included: false },
      ],
      buttonText: subscription?.type === 'pro' ? 'Current Plan' : 'Select Plan',
      buttonVariant: subscription?.type === 'pro' ? 'outlined' : 'contained',
      buttonDisabled: subscription?.type === 'pro',
      recommended: true,
    },
    {
      name: 'Enterprise',
      value: 'enterprise',
      price: '$99',
      period: 'per month',
      features: [
        { text: 'Unlimited AI content generations', included: true },
        { text: 'Comprehensive analytics', included: true },
        { text: 'All templates + custom templates', included: true },
        { text: 'Unlimited niche markets', included: true },
        { text: 'Advanced brand voice training', included: true },
        { text: 'Enterprise SEO tools', included: true },
        { text: 'Priority support', included: true },
      ],
      buttonText: subscription?.type === 'enterprise' ? 'Current Plan' : 'Select Plan',
      buttonVariant: subscription?.type === 'enterprise' ? 'outlined' : 'contained',
      buttonDisabled: subscription?.type === 'enterprise',
    },
  ];
  
  const tabContent = [
    // Subscription tab
    <Box key="subscription" sx={{ mt: 3 }}>
      <Typography variant="h5" gutterBottom>
        Subscription Plans
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Choose the plan that works best for your content creation needs.
      </Typography>
      
      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {successMessage}
        </Alert>
      )}
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      
      <Grid container spacing={4} alignItems="flex-start">
        {plans.map((plan) => (
          <Grid item key={plan.name} xs={12} sm={6} md={4}>
            <Card 
              raised={selectedPlan === plan.value}
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-5px)'
                },
                border: selectedPlan === plan.value ? '2px solid' : 'none',
                borderColor: 'primary.main',
              }}
            >
              {plan.recommended && (
                <Chip 
                  label="Recommended" 
                  color="primary" 
                  size="small"
                  sx={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                  }}
                />
              )}
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h5" component="h2" gutterBottom>
                  {plan.name}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'baseline', mb: 2 }}>
                  <Typography component="h3" variant="h4">
                    {plan.price}
                  </Typography>
                  <Typography variant="subtitle1" color="text.secondary" sx={{ ml: 1 }}>
                    {plan.period}
                  </Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                <List dense>
                  {plan.features.map((feature, index) => (
                    <ListItem key={index} disableGutters>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {feature.included ? (
                          <CheckIcon color="success" />
                        ) : (
                          <CancelIcon color="disabled" />
                        )}
                      </ListItemIcon>
                      <ListItemText 
                        primary={feature.text}
                        primaryTypographyProps={{
                          variant: 'body2',
                          color: feature.included ? 'text.primary' : 'text.secondary',
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
              <CardActions sx={{ p: 2, pt: 0 }}>
                <Button
                  fullWidth
                  variant={plan.buttonVariant}
                  color="primary"
                  disabled={plan.buttonDisabled}
                  onClick={() => handlePlanSelect(plan.value)}
                >
                  {plan.buttonText}
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
      
      {selectedPlan !== subscription?.type && (
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={handleSubscriptionUpdate}
            disabled={loading}
            startIcon={loading && <CircularProgress size={20} color="inherit" />}
          >
            Upgrade to {selectedPlan.toUpperCase()} Plan
          </Button>
        </Box>
      )}
    </Box>,
    
    // Payment Methods tab (placeholder)
    <Box key="payment" sx={{ mt: 3 }}>
      <Typography variant="h5" gutterBottom>
        Payment Methods
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Manage your payment methods and billing information.
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="body1">
          Payment method management will be implemented in a future update.
        </Typography>
      </Paper>
    </Box>,
    
    // Account Settings tab (placeholder)
    <Box key="account" sx={{ mt: 3 }}>
      <Typography variant="h5" gutterBottom>
        Account Settings
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Manage your account preferences and security settings.
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="body1">
          Account settings management will be implemented in a future update.
        </Typography>
      </Paper>
    </Box>,
    
    // Notifications tab (placeholder)
    <Box key="notifications" sx={{ mt: 3 }}>
      <Typography variant="h5" gutterBottom>
        Notification Preferences
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Manage how and when you receive notifications.
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="body1">
          Notification preferences will be implemented in a future update.
        </Typography>
      </Paper>
    </Box>,
  ];
  
  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your subscription, payment methods, and account settings.
        </Typography>
      </Box>
      
      <Paper sx={{ width: '100%' }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab icon={<PaymentIcon />} label="Subscription" />
          <Tab icon={<CreditCard />} label="Payment Methods" />
          <Tab icon={<SettingsIcon />} label="Account" />
          <Tab icon={<NotificationsIcon />} label="Notifications" />
        </Tabs>
        
        <Box sx={{ p: 3 }}>
          {tabContent[activeTab]}
        </Box>
      </Paper>
    </Container>
  );
};

export default Settings;