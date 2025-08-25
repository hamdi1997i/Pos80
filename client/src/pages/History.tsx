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
  Card,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Collapse,
  IconButton,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Print as PrintIcon,
} from '@mui/icons-material';
import { useApi } from '../hooks/useApi';
import { Sale, SalesSummary, Settings } from '../types';

export default function History() {
  const { data: sales, loading } = useApi<Sale[]>('/sales');
  const { data: settings } = useApi<Settings>('/settings');
  const [summaryPeriod, setSummaryPeriod] = useState('day');
  const [expandedSale, setExpandedSale] = useState<string | null>(null);
  
  const { data: summary } = useApi<SalesSummary>(`/reports/sales-summary?period=${summaryPeriod}`, [summaryPeriod]);

  const handleExpandClick = (saleId: string) => {
    setExpandedSale(expandedSale === saleId ? null : saleId);
  };

  const printReceipt = (sale: Sale) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const receiptHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Reçu de vente</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              font-size: ${settings?.receipt_font_size || 12}px;
              margin: ${settings?.receipt_margin || 10}px;
              width: 80mm;
            }
            .header {
              text-align: center;
              margin-bottom: 20px;
            }
            .logo {
              max-width: 100px;
              height: auto;
            }
            .item {
              display: flex;
              justify-content: space-between;
              margin-bottom: 5px;
            }
            .total {
              border-top: 2px solid #000;
              margin-top: 10px;
              padding-top: 10px;
              font-weight: bold;
            }
            .footer {
              text-align: center;
              margin-top: 20px;
              font-size: 10px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            ${settings?.receipt_logo ? `<img src="${settings.receipt_logo}" class="logo" alt="Logo">` : ''}
            <h2>Reçu de vente</h2>
            <p>Date: ${new Date(sale.created_at).toLocaleString('fr-FR')}</p>
            <p>N° ${sale.id}</p>
          </div>
          
          <div class="items">
            ${sale.items.map(item => `
              <div class="item">
                <span>${item.name} x${item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)} ${settings?.currency || 'EUR'}</span>
              </div>
            `).join('')}
          </div>
          
          <div class="total">
            <div class="item">
              <span>TOTAL</span>
              <span>${sale.total.toFixed(2)} ${settings?.currency || 'EUR'}</span>
            </div>
          </div>
          
          <div class="footer">
            <p>Merci pour votre achat!</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(receiptHtml);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const getPeriodLabel = (period: string) => {
    switch (period) {
      case 'day': return 'du jour';
      case 'week': return 'de la semaine';
      case 'month': return 'du mois';
      case 'year': return 'de l\'année';
      default: return '';
    }
  };

  if (loading) {
    return <Typography>Chargement...</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Historique des Ventes
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel>Période</InputLabel>
            <Select
              value={summaryPeriod}
              label="Période"
              onChange={(e) => setSummaryPeriod(e.target.value)}
            >
              <MenuItem value="day">Aujourd'hui</MenuItem>
              <MenuItem value="week">Cette semaine</MenuItem>
              <MenuItem value="month">Ce mois</MenuItem>
              <MenuItem value="year">Cette année</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Nombre de ventes {getPeriodLabel(summaryPeriod)}
              </Typography>
              <Typography variant="h5" component="div">
                {summary?.total_sales || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Chiffre d'affaires {getPeriodLabel(summaryPeriod)}
              </Typography>
              <Typography variant="h5" component="div">
                {(summary?.total_revenue || 0).toFixed(2)} {settings?.currency || 'EUR'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Panier moyen {getPeriodLabel(summaryPeriod)}
              </Typography>
              <Typography variant="h5" component="div">
                {(summary?.average_sale || 0).toFixed(2)} {settings?.currency || 'EUR'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Sales Table */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>N° de vente</TableCell>
                <TableCell align="right">Articles</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sales?.map((sale) => (
                <React.Fragment key={sale.id}>
                  <TableRow hover>
                    <TableCell>
                      {new Date(sale.created_at).toLocaleString('fr-FR')}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                        {sale.id.substring(0, 8)}...
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Chip 
                        label={sale.items.reduce((total, item) => total + item.quantity, 0)} 
                        size="small" 
                        color="primary"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1" fontWeight="bold">
                        {sale.total.toFixed(2)} {settings?.currency || 'EUR'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        aria-label="expand row"
                        size="small"
                        onClick={() => handleExpandClick(sale.id)}
                      >
                        {expandedSale === sale.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      </IconButton>
                      <IconButton
                        aria-label="print receipt"
                        size="small"
                        onClick={() => printReceipt(sale)}
                        color="primary"
                      >
                        <PrintIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
                      <Collapse in={expandedSale === sale.id} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 1 }}>
                          <Typography variant="h6" gutterBottom component="div">
                            Détail de la vente
                          </Typography>
                          <List dense>
                            {sale.items.map((item, index) => (
                              <ListItem key={index}>
                                <ListItemText
                                  primary={`${item.name} × ${item.quantity}`}
                                  secondary={`Prix unitaire: ${item.price.toFixed(2)} ${settings?.currency || 'EUR'}`}
                                />
                                <Typography variant="body2" fontWeight="bold">
                                  {(item.price * item.quantity).toFixed(2)} {settings?.currency || 'EUR'}
                                </Typography>
                              </ListItem>
                            ))}
                          </List>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        
        {(!sales || sales.length === 0) && (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary">
              Aucune vente enregistrée
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
}