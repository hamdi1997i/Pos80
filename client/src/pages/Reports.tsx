import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useApi } from '../hooks/useApi';
import { ChartData, StockValue, Settings } from '../types';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function Reports() {
  const { data: settings } = useApi<Settings>('/settings');
  const [chartPeriod, setChartPeriod] = useState('day');
  const [chartType, setChartType] = useState('bar');
  
  const { data: chartData } = useApi<ChartData[]>(`/reports/sales-chart?period=${chartPeriod}`, [chartPeriod]);
  const { data: stockValue } = useApi<StockValue>('/reports/stock-value');

  const formatPeriod = (period: string) => {
    switch (chartPeriod) {
      case 'day':
        return new Date(period).toLocaleDateString('fr-FR');
      case 'week':
        return period.replace(/(\d{4})-W(\d+)/, 'Semaine $2 - $1');
      case 'month':
        return period.replace(/(\d{4})-(\d{2})/, '$2/$1');
      case 'quarter':
        return period.replace(/(\d{4})-Q(\d+)/, 'T$2 $1');
      case 'year':
        return period;
      default:
        return period;
    }
  };

  const preparedChartData = chartData?.map(item => ({
    ...item,
    period: formatPeriod(item.period),
    total_revenue: parseFloat(item.total_revenue.toFixed(2)),
  })).reverse() || [];

  const totalRevenue = preparedChartData.reduce((sum, item) => sum + item.total_revenue, 0);
  const totalSales = preparedChartData.reduce((sum, item) => sum + item.sales_count, 0);
  const averageOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;

  const pieData = preparedChartData.slice(0, 5).map((item, index) => ({
    name: item.period,
    value: item.total_revenue,
    fill: COLORS[index % COLORS.length],
  }));

  const getPeriodLabel = (period: string) => {
    switch (period) {
      case 'day': return 'journalières';
      case 'week': return 'hebdomadaires';
      case 'month': return 'mensuelles';
      case 'quarter': return 'trimestrielles';
      case 'year': return 'annuelles';
      default: return '';
    }
  };

  const renderChart = () => {
    if (!preparedChartData || preparedChartData.length === 0) {
      return (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            Aucune donnée disponible pour la période sélectionnée
          </Typography>
        </Box>
      );
    }

    switch (chartType) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={preparedChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="period" 
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [
                  name === 'total_revenue' 
                    ? `${value} ${settings?.currency || 'EUR'}`
                    : value,
                  name === 'total_revenue' ? 'Chiffre d\'affaires' : 'Nombre de ventes'
                ]}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="total_revenue" 
                stroke="#8884d8" 
                name="Chiffre d'affaires"
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="sales_count" 
                stroke="#82ca9d" 
                name="Nombre de ventes"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        );
      
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => [`${value} ${settings?.currency || 'EUR'}`, 'Chiffre d\'affaires']}
              />
            </PieChart>
          </ResponsiveContainer>
        );
      
      default: // bar
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={preparedChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="period" 
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [
                  name === 'total_revenue' 
                    ? `${value} ${settings?.currency || 'EUR'}`
                    : value,
                  name === 'total_revenue' ? 'Chiffre d\'affaires' : 'Nombre de ventes'
                ]}
              />
              <Legend />
              <Bar dataKey="total_revenue" fill="#8884d8" name="Chiffre d'affaires" />
              <Bar dataKey="sales_count" fill="#82ca9d" name="Nombre de ventes" />
            </BarChart>
          </ResponsiveContainer>
        );
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Rapports et Analyses
      </Typography>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Valeur du stock
              </Typography>
              <Typography variant="h5" component="div">
                {(stockValue?.total_stock_value || 0).toFixed(2)} {settings?.currency || 'EUR'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Chiffre d'affaires total
              </Typography>
              <Typography variant="h5" component="div">
                {totalRevenue.toFixed(2)} {settings?.currency || 'EUR'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Nombre de ventes
              </Typography>
              <Typography variant="h5" component="div">
                {totalSales}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Panier moyen
              </Typography>
              <Typography variant="h5" component="div">
                {averageOrderValue.toFixed(2)} {settings?.currency || 'EUR'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Chart Controls */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Période</InputLabel>
              <Select
                value={chartPeriod}
                label="Période"
                onChange={(e) => setChartPeriod(e.target.value)}
              >
                <MenuItem value="day">Journalière</MenuItem>
                <MenuItem value="week">Hebdomadaire</MenuItem>
                <MenuItem value="month">Mensuelle</MenuItem>
                <MenuItem value="quarter">Trimestrielle</MenuItem>
                <MenuItem value="year">Annuelle</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Type de graphique</InputLabel>
              <Select
                value={chartType}
                label="Type de graphique"
                onChange={(e) => setChartType(e.target.value)}
              >
                <MenuItem value="bar">Barres</MenuItem>
                <MenuItem value="line">Courbes</MenuItem>
                <MenuItem value="pie">Camembert</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Sales Chart */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Évolution des ventes {getPeriodLabel(chartPeriod)}
        </Typography>
        {renderChart()}
      </Paper>

      {/* Data Table */}
      <Paper>
        <Typography variant="h6" sx={{ p: 2 }}>
          Données détaillées
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Période</TableCell>
                <TableCell align="right">Nombre de ventes</TableCell>
                <TableCell align="right">Chiffre d'affaires</TableCell>
                <TableCell align="right">Panier moyen</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {preparedChartData.map((item, index) => (
                <TableRow key={index} hover>
                  <TableCell>{item.period}</TableCell>
                  <TableCell align="right">{item.sales_count}</TableCell>
                  <TableCell align="right">
                    {item.total_revenue.toFixed(2)} {settings?.currency || 'EUR'}
                  </TableCell>
                  <TableCell align="right">
                    {item.sales_count > 0 
                      ? (item.total_revenue / item.sales_count).toFixed(2)
                      : '0.00'
                    } {settings?.currency || 'EUR'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {(!preparedChartData || preparedChartData.length === 0) && (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary">
              Aucune donnée disponible pour la période sélectionnée
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
}