import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
} from '@mui/material';
import {
  Search as SearchIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { useApi } from '../hooks/useApi';
import { Product, Settings } from '../types';

export default function Stock() {
  const { data: products, loading } = useApi<Product[]>('/products');
  const { data: settings } = useApi<Settings>('/settings');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const getStockStatus = (stock: number, threshold: number) => {
    if (stock === 0) return 'out';
    if (stock <= threshold) return 'low';
    return 'ok';
  };

  const getStockStatusLabel = (status: string) => {
    switch (status) {
      case 'out': return 'Rupture';
      case 'low': return 'Stock faible';
      case 'ok': return 'Stock correct';
      default: return '';
    }
  };

  const getStockStatusColor = (status: string) => {
    switch (status) {
      case 'out': return 'error';
      case 'low': return 'warning';
      case 'ok': return 'success';
      default: return 'default';
    }
  };

  const getStockStatusIcon = (status: string) => {
    switch (status) {
      case 'out': return <ErrorIcon />;
      case 'low': return <WarningIcon />;
      case 'ok': return <CheckCircleIcon />;
      default: return null;
    }
  };

  const filteredProducts = products?.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchesSearch) return false;
    
    if (filterStatus === 'all') return true;
    
    const threshold = settings?.stock_alert_threshold || 5;
    const status = getStockStatus(product.stock, threshold);
    
    return status === filterStatus;
  }) || [];

  const stockStats = {
    total: products?.length || 0,
    outOfStock: products?.filter(p => p.stock === 0).length || 0,
    lowStock: products?.filter(p => p.stock > 0 && p.stock <= (settings?.stock_alert_threshold || 5)).length || 0,
    okStock: products?.filter(p => p.stock > (settings?.stock_alert_threshold || 5)).length || 0,
  };

  const totalStockValue = products?.reduce((total, product) => total + (product.price * product.stock), 0) || 0;

  if (loading) {
    return <Typography>Chargement...</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Gestion du Stock
      </Typography>

      {/* Stock Alerts */}
      {settings?.stock_alert_enabled && stockStats.outOfStock > 0 && (
        <Alert severity="error" sx={{ mb: 2 }} icon={<ErrorIcon />}>
          {stockStats.outOfStock} produit(s) en rupture de stock nécessite(nt) une attention immédiate
        </Alert>
      )}

      {settings?.stock_alert_enabled && stockStats.lowStock > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }} icon={<WarningIcon />}>
          {stockStats.lowStock} produit(s) avec un stock faible (≤ {settings.stock_alert_threshold})
        </Alert>
      )}

      {/* Stock Summary */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Résumé du Stock
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip 
            label={`Total: ${stockStats.total} produits`} 
            variant="outlined" 
          />
          <Chip 
            label={`Rupture: ${stockStats.outOfStock}`} 
            color="error" 
            variant={stockStats.outOfStock > 0 ? "filled" : "outlined"}
          />
          <Chip 
            label={`Stock faible: ${stockStats.lowStock}`} 
            color="warning" 
            variant={stockStats.lowStock > 0 ? "filled" : "outlined"}
          />
          <Chip 
            label={`Stock correct: ${stockStats.okStock}`} 
            color="success" 
            variant={stockStats.okStock > 0 ? "filled" : "outlined"}
          />
          <Chip 
            label={`Valeur totale: ${totalStockValue.toFixed(2)} ${settings?.currency || 'EUR'}`} 
            color="primary" 
            variant="filled"
          />
        </Box>
      </Paper>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField
            placeholder="Rechercher un produit..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ flexGrow: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Statut du stock</InputLabel>
            <Select
              value={filterStatus}
              label="Statut du stock"
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <MenuItem value="all">Tous</MenuItem>
              <MenuItem value="out">Rupture de stock</MenuItem>
              <MenuItem value="low">Stock faible</MenuItem>
              <MenuItem value="ok">Stock correct</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Stock Table */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Produit</TableCell>
                <TableCell>Nom</TableCell>
                <TableCell align="right">Prix unitaire</TableCell>
                <TableCell align="right">Stock</TableCell>
                <TableCell align="center">Statut</TableCell>
                <TableCell align="right">Valeur stock</TableCell>
                <TableCell>Dernière MAJ</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredProducts.map((product) => {
                const threshold = settings?.stock_alert_threshold || 5;
                const status = getStockStatus(product.stock, threshold);
                const stockValue = product.price * product.stock;
                
                return (
                  <TableRow key={product.id} hover>
                    <TableCell>
                      <Avatar
                        src={product.image ? `http://localhost:5000${product.image}` : undefined}
                        variant="square"
                        sx={{ width: 50, height: 50 }}
                      >
                        {product.name.charAt(0)}
                      </Avatar>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle1" fontWeight="medium">
                        {product.name}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      {product.price.toFixed(2)} {settings?.currency || 'EUR'}
                    </TableCell>
                    <TableCell align="right">
                      <Typography 
                        variant="h6" 
                        color={status === 'out' ? 'error' : status === 'low' ? 'warning.main' : 'text.primary'}
                        fontWeight="bold"
                      >
                        {product.stock}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        icon={getStockStatusIcon(status)}
                        label={getStockStatusLabel(status)}
                        color={getStockStatusColor(status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium">
                        {stockValue.toFixed(2)} {settings?.currency || 'EUR'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {product.updated_at 
                          ? new Date(product.updated_at).toLocaleDateString('fr-FR')
                          : new Date(product.created_at || '').toLocaleDateString('fr-FR')
                        }
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        
        {filteredProducts.length === 0 && (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary">
              {searchTerm || filterStatus !== 'all' 
                ? 'Aucun produit ne correspond aux critères de recherche'
                : 'Aucun produit en stock'
              }
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
}