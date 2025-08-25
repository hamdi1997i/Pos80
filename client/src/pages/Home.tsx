import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  Print as PrintIcon,
  ShoppingCart as CartIcon,
} from '@mui/icons-material';
import { useApi, api } from '../hooks/useApi';
import { Product, CartItem, Settings } from '../types';

export default function Home() {
  const { data: products, loading, refetch } = useApi<Product[]>('/products');
  const { data: settings } = useApi<Settings>('/settings');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [receiptDialogOpen, setReceiptDialogOpen] = useState(false);
  const [lastSale, setLastSale] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const addToCart = (product: Product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        if (existingItem.quantity < product.stock || settings?.allow_negative_stock) {
          return prevCart.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          setError(`Stock insuffisant pour ${product.name}`);
          return prevCart;
        }
      } else {
        if (product.stock > 0 || settings?.allow_negative_stock) {
          return [...prevCart, { ...product, quantity: 1 }];
        } else {
          setError(`Produit ${product.name} en rupture de stock`);
          return prevCart;
        }
      }
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === productId);
      if (existingItem && existingItem.quantity > 1) {
        return prevCart.map(item =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      } else {
        return prevCart.filter(item => item.id !== productId);
      }
    });
  };

  const deleteFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setError('Le panier est vide');
      return;
    }

    try {
      const sale = {
        items: cart,
        total: getTotalPrice()
      };

      const response = await api.post('/sales', sale);
      setLastSale({ ...sale, id: response.data.id, created_at: new Date().toISOString() });
      setCart([]);
      setReceiptDialogOpen(true);
      refetch(); // Refresh products to update stock
      setError('');
    } catch (err: any) {
      setError('Erreur lors de l\'enregistrement de la vente');
    }
  };

  const printReceipt = () => {
    if (!lastSale) return;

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
            <p>Date: ${new Date(lastSale.created_at).toLocaleString('fr-FR')}</p>
            <p>N° ${lastSale.id}</p>
          </div>
          
          <div class="items">
            ${lastSale.items.map((item: CartItem) => `
              <div class="item">
                <span>${item.name} x${item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)} ${settings?.currency || 'EUR'}</span>
              </div>
            `).join('')}
          </div>
          
          <div class="total">
            <div class="item">
              <span>TOTAL</span>
              <span>${lastSale.total.toFixed(2)} ${settings?.currency || 'EUR'}</span>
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

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  if (loading) {
    return <Typography>Chargement...</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Accueil - Point de Vente
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Products Section */}
        <Grid item xs={12} md={8}>
          <Typography variant="h6" gutterBottom>
            Produits
          </Typography>
          <Grid container spacing={2}>
            {products?.map((product) => (
              <Grid item xs={12} sm={6} md={4} lg={2.4} key={product.id}>
                <Card>
                  <CardMedia
                    component="img"
                    height="140"
                    image={product.image ? `http://localhost:5000${product.image}` : '/placeholder.svg'}
                    alt={product.name}
                    sx={{ objectFit: 'cover' }}
                  />
                  <CardContent sx={{ pb: 1 }}>
                    <Typography gutterBottom variant="h6" component="div" noWrap>
                      {product.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {product.price.toFixed(2)} {settings?.currency || 'EUR'}
                    </Typography>
                    <Typography variant="caption" color={product.stock <= (settings?.stock_alert_threshold || 5) ? 'error' : 'text.secondary'}>
                      Stock: {product.stock}
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <Button 
                      size="small" 
                      onClick={() => addToCart(product)}
                      disabled={product.stock === 0 && !settings?.allow_negative_stock}
                      startIcon={<AddIcon />}
                    >
                      Ajouter
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* Shopping Cart Section */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              <CartIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Panier ({cart.length} articles)
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            {cart.length === 0 ? (
              <Typography color="text.secondary">
                Le panier est vide
              </Typography>
            ) : (
              <>
                <List dense>
                  {cart.map((item) => (
                    <ListItem key={item.id}>
                      <ListItemText
                        primary={item.name}
                        secondary={`${item.price.toFixed(2)} ${settings?.currency || 'EUR'} x ${item.quantity}`}
                      />
                      <ListItemSecondaryAction>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <IconButton size="small" onClick={() => removeFromCart(item.id)}>
                            <RemoveIcon />
                          </IconButton>
                          <Typography>{item.quantity}</Typography>
                          <IconButton size="small" onClick={() => addToCart(item)}>
                            <AddIcon />
                          </IconButton>
                          <IconButton size="small" onClick={() => deleteFromCart(item.id)} color="error">
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
                
                <Divider sx={{ my: 2 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">
                    Total: {getTotalPrice().toFixed(2)} {settings?.currency || 'EUR'}
                  </Typography>
                </Box>
                
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleCheckout}
                  size="large"
                >
                  Valider la vente
                </Button>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Receipt Dialog */}
      <Dialog open={receiptDialogOpen} onClose={() => setReceiptDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Vente enregistrée avec succès!</DialogTitle>
        <DialogContent>
          {lastSale && (
            <Box>
              <Typography variant="body2" gutterBottom>
                N° de vente: {lastSale.id}
              </Typography>
              <Typography variant="body2" gutterBottom>
                Date: {new Date(lastSale.created_at).toLocaleString('fr-FR')}
              </Typography>
              <Typography variant="h6" gutterBottom>
                Total: {lastSale.total.toFixed(2)} {settings?.currency || 'EUR'}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReceiptDialogOpen(false)}>
            Fermer
          </Button>
          <Button onClick={printReceipt} variant="contained" startIcon={<PrintIcon />}>
            Imprimer le reçu
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}