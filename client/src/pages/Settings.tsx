import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Switch,
  FormControlLabel,
  Button,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Avatar,
  IconButton,
  Alert,
  Divider,
} from '@mui/material';
import {
  PhotoCamera as PhotoIcon,
  Save as SaveIcon,
  RestoreOutlined as ResetIcon,
} from '@mui/icons-material';
import { useApi, api } from '../hooks/useApi';
import { Settings as SettingsType } from '../types';

export default function Settings() {
  const { data: settings, loading, refetch } = useApi<SettingsType>('/settings');
  const [formData, setFormData] = useState<SettingsType>({
    receipt_font_size: 12,
    receipt_margin: 10,
    currency: 'EUR',
    allow_negative_stock: false,
    stock_alert_enabled: true,
    stock_alert_threshold: 5,
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (settings) {
      setFormData(settings);
      if (settings.receipt_logo) {
        setLogoPreview(`http://localhost:5000${settings.receipt_logo}`);
      }
    }
  }, [settings]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseInt(value) || 0 : value,
    }));
  };

  const handleSelectChange = (name: string) => (e: any) => {
    setFormData(prev => ({
      ...prev,
      [name]: e.target.value,
    }));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      setError('');
      
      const formDataToSend = new FormData();
      formDataToSend.append('receipt_font_size', formData.receipt_font_size.toString());
      formDataToSend.append('receipt_margin', formData.receipt_margin.toString());
      formDataToSend.append('currency', formData.currency);
      formDataToSend.append('allow_negative_stock', formData.allow_negative_stock ? '1' : '0');
      formDataToSend.append('stock_alert_enabled', formData.stock_alert_enabled ? '1' : '0');
      formDataToSend.append('stock_alert_threshold', formData.stock_alert_threshold.toString());
      
      if (logoFile) {
        formDataToSend.append('receipt_logo', logoFile);
      }

      await api.put('/settings', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setSuccess('Paramètres sauvegardés avec succès');
      setLogoFile(null);
      refetch();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors de la sauvegarde');
    }
  };

  const handleReset = () => {
    if (settings) {
      setFormData(settings);
      if (settings.receipt_logo) {
        setLogoPreview(`http://localhost:5000${settings.receipt_logo}`);
      } else {
        setLogoPreview('');
      }
      setLogoFile(null);
    }
  };

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  if (loading) {
    return <Typography>Chargement...</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Paramètres du Système
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={clearMessages}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={clearMessages}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Receipt Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Paramètres du Reçu" />
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <TextField
                  name="receipt_font_size"
                  label="Taille de police"
                  type="number"
                  value={formData.receipt_font_size}
                  onChange={handleInputChange}
                  fullWidth
                  inputProps={{ min: 8, max: 24 }}
                  helperText="Taille de police pour l'impression (8-24px)"
                />

                <TextField
                  name="receipt_margin"
                  label="Marge"
                  type="number"
                  value={formData.receipt_margin}
                  onChange={handleInputChange}
                  fullWidth
                  inputProps={{ min: 0, max: 50 }}
                  helperText="Marge d'impression en pixels (0-50px)"
                />

                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Logo du reçu
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <input
                      accept="image/*"
                      style={{ display: 'none' }}
                      id="logo-upload"
                      type="file"
                      onChange={handleLogoChange}
                    />
                    <label htmlFor="logo-upload">
                      <IconButton
                        color="primary"
                        aria-label="upload logo"
                        component="span"
                      >
                        <PhotoIcon />
                      </IconButton>
                    </label>
                    <Typography variant="body2">
                      Choisir un logo
                    </Typography>
                  </Box>
                  
                  {logoPreview && (
                    <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                      <Avatar
                        src={logoPreview}
                        sx={{ width: 100, height: 100 }}
                        variant="square"
                      />
                    </Box>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* General Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Paramètres Généraux" />
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <FormControl fullWidth>
                  <InputLabel>Devise</InputLabel>
                  <Select
                    name="currency"
                    value={formData.currency}
                    label="Devise"
                    onChange={handleSelectChange('currency')}
                  >
                    <MenuItem value="EUR">Euro (EUR)</MenuItem>
                    <MenuItem value="USD">Dollar américain (USD)</MenuItem>
                    <MenuItem value="GBP">Livre sterling (GBP)</MenuItem>
                    <MenuItem value="CHF">Franc suisse (CHF)</MenuItem>
                    <MenuItem value="CAD">Dollar canadien (CAD)</MenuItem>
                  </Select>
                </FormControl>

                <Divider />

                <FormControlLabel
                  control={
                    <Switch
                      name="allow_negative_stock"
                      checked={formData.allow_negative_stock}
                      onChange={handleInputChange}
                    />
                  }
                  label="Autoriser les stocks négatifs"
                />

                <Typography variant="caption" color="text.secondary">
                  Permet de vendre des produits même quand le stock est à zéro
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Stock Alert Settings */}
        <Grid item xs={12}>
          <Card>
            <CardHeader title="Alertes de Stock" />
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <FormControlLabel
                  control={
                    <Switch
                      name="stock_alert_enabled"
                      checked={formData.stock_alert_enabled}
                      onChange={handleInputChange}
                    />
                  }
                  label="Activer les alertes de stock"
                />

                {formData.stock_alert_enabled && (
                  <TextField
                    name="stock_alert_threshold"
                    label="Seuil d'alerte"
                    type="number"
                    value={formData.stock_alert_threshold}
                    onChange={handleInputChange}
                    inputProps={{ min: 1, max: 100 }}
                    helperText="Nombre de produits en dessous duquel une alerte sera affichée"
                    sx={{ maxWidth: 200 }}
                  />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Action Buttons */}
      <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          onClick={handleReset}
          startIcon={<ResetIcon />}
        >
          Annuler
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          startIcon={<SaveIcon />}
        >
          Sauvegarder
        </Button>
      </Box>
    </Box>
  );
}