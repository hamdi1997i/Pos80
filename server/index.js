const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const moment = require('moment');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Create uploads directory
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Multer configuration for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({ 
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Seuls les fichiers image sont autorisés'), false);
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// Database initialization
const db = new sqlite3.Database('pos_caisse.db', (err) => {
    if (err) {
        console.error('Erreur de connexion à la base de données:', err.message);
    } else {
        console.log('Connecté à la base de données SQLite.');
        initDatabase();
    }
});

function initDatabase() {
    // Products table
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        image TEXT,
        stock INTEGER NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Sales table
    db.run(`CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        total REAL NOT NULL,
        items TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Settings table
    db.run(`CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        receipt_font_size INTEGER DEFAULT 12,
        receipt_logo TEXT,
        receipt_margin INTEGER DEFAULT 10,
        currency TEXT DEFAULT 'EUR',
        allow_negative_stock BOOLEAN DEFAULT 0,
        stock_alert_enabled BOOLEAN DEFAULT 1,
        stock_alert_threshold INTEGER DEFAULT 5
    )`);

    // Insert default settings if none exist
    db.get("SELECT COUNT(*) as count FROM settings", (err, row) => {
        if (err) {
            console.error('Erreur lors de la vérification des paramètres:', err);
        } else if (row.count === 0) {
            db.run(`INSERT INTO settings (receipt_font_size, currency, allow_negative_stock, stock_alert_enabled, stock_alert_threshold) 
                    VALUES (12, 'EUR', 0, 1, 5)`);
        }
    });
}

// API Routes

// Products
app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products ORDER BY created_at DESC", (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(rows);
        }
    });
});

app.post('/api/products', upload.single('image'), (req, res) => {
    const { name, price, stock } = req.body;
    const id = uuidv4();
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    db.run(
        "INSERT INTO products (id, name, price, image, stock) VALUES (?, ?, ?, ?, ?)",
        [id, name, parseFloat(price), image, parseInt(stock)],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json({ 
                    id, 
                    name, 
                    price: parseFloat(price), 
                    image, 
                    stock: parseInt(stock) 
                });
            }
        }
    );
});

app.put('/api/products/:id', upload.single('image'), (req, res) => {
    const { name, price, stock } = req.body;
    const { id } = req.params;
    
    let updateQuery = "UPDATE products SET name = ?, price = ?, stock = ?, updated_at = CURRENT_TIMESTAMP";
    let params = [name, parseFloat(price), parseInt(stock)];
    
    if (req.file) {
        updateQuery += ", image = ?";
        params.push(`/uploads/${req.file.filename}`);
    }
    
    updateQuery += " WHERE id = ?";
    params.push(id);

    db.run(updateQuery, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ message: 'Produit mis à jour avec succès' });
        }
    });
});

app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;
    
    db.run("DELETE FROM products WHERE id = ?", [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ message: 'Produit supprimé avec succès' });
        }
    });
});

// Sales
app.post('/api/sales', (req, res) => {
    const { items, total } = req.body;
    const id = uuidv4();

    db.serialize(() => {
        db.run("BEGIN TRANSACTION");
        
        // Insert sale
        db.run(
            "INSERT INTO sales (id, total, items) VALUES (?, ?, ?)",
            [id, total, JSON.stringify(items)],
            function(err) {
                if (err) {
                    db.run("ROLLBACK");
                    res.status(500).json({ error: err.message });
                    return;
                }
                
                // Update stock for each item
                let stockUpdatePromises = items.map(item => {
                    return new Promise((resolve, reject) => {
                        db.run(
                            "UPDATE products SET stock = stock - ? WHERE id = ?",
                            [item.quantity, item.id],
                            function(err) {
                                if (err) reject(err);
                                else resolve();
                            }
                        );
                    });
                });
                
                Promise.all(stockUpdatePromises)
                    .then(() => {
                        db.run("COMMIT");
                        res.json({ id, message: 'Vente enregistrée avec succès' });
                    })
                    .catch((err) => {
                        db.run("ROLLBACK");
                        res.status(500).json({ error: err.message });
                    });
            }
        );
    });
});

app.get('/api/sales', (req, res) => {
    db.all("SELECT * FROM sales ORDER BY created_at DESC", (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            const salesWithParsedItems = rows.map(sale => ({
                ...sale,
                items: JSON.parse(sale.items)
            }));
            res.json(salesWithParsedItems);
        }
    });
});

// Reports
app.get('/api/reports/sales-summary', (req, res) => {
    const { period } = req.query; // day, week, month, year
    
    let dateFilter = '';
    switch(period) {
        case 'day':
            dateFilter = "WHERE DATE(created_at) = DATE('now')";
            break;
        case 'week':
            dateFilter = "WHERE DATE(created_at) >= DATE('now', '-7 days')";
            break;
        case 'month':
            dateFilter = "WHERE DATE(created_at) >= DATE('now', 'start of month')";
            break;
        case 'year':
            dateFilter = "WHERE DATE(created_at) >= DATE('now', 'start of year')";
            break;
        default:
            dateFilter = '';
    }

    const query = `
        SELECT 
            COUNT(*) as total_sales,
            SUM(total) as total_revenue,
            AVG(total) as average_sale
        FROM sales 
        ${dateFilter}
    `;

    db.get(query, (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(row);
        }
    });
});

app.get('/api/reports/stock-value', (req, res) => {
    db.get(
        "SELECT SUM(price * stock) as total_stock_value FROM products",
        (err, row) => {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json(row);
            }
        }
    );
});

app.get('/api/reports/sales-chart', (req, res) => {
    const { period } = req.query; // day, week, month, quarter, year
    
    let groupBy = '';
    let dateFormat = '';
    
    switch(period) {
        case 'day':
            groupBy = "DATE(created_at)";
            dateFormat = "DATE(created_at)";
            break;
        case 'week':
            groupBy = "strftime('%Y-%W', created_at)";
            dateFormat = "strftime('%Y Semaine %W', created_at)";
            break;
        case 'month':
            groupBy = "strftime('%Y-%m', created_at)";
            dateFormat = "strftime('%Y-%m', created_at)";
            break;
        case 'quarter':
            groupBy = "strftime('%Y-Q%m', created_at)";
            dateFormat = "strftime('%Y-Q%m', created_at)";
            break;
        case 'year':
            groupBy = "strftime('%Y', created_at)";
            dateFormat = "strftime('%Y', created_at)";
            break;
        default:
            groupBy = "DATE(created_at)";
            dateFormat = "DATE(created_at)";
    }

    const query = `
        SELECT 
            ${dateFormat} as period,
            COUNT(*) as sales_count,
            SUM(total) as total_revenue
        FROM sales 
        GROUP BY ${groupBy}
        ORDER BY period DESC
        LIMIT 20
    `;

    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(rows);
        }
    });
});

// Settings
app.get('/api/settings', (req, res) => {
    db.get("SELECT * FROM settings LIMIT 1", (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(row);
        }
    });
});

app.put('/api/settings', upload.single('receipt_logo'), (req, res) => {
    const { 
        receipt_font_size, 
        receipt_margin, 
        currency, 
        allow_negative_stock, 
        stock_alert_enabled, 
        stock_alert_threshold 
    } = req.body;
    
    let updateQuery = `UPDATE settings SET 
        receipt_font_size = ?, 
        receipt_margin = ?, 
        currency = ?, 
        allow_negative_stock = ?, 
        stock_alert_enabled = ?, 
        stock_alert_threshold = ?`;
    
    let params = [
        parseInt(receipt_font_size),
        parseInt(receipt_margin),
        currency,
        parseInt(allow_negative_stock),
        parseInt(stock_alert_enabled),
        parseInt(stock_alert_threshold)
    ];
    
    if (req.file) {
        updateQuery += ", receipt_logo = ?";
        params.push(`/uploads/${req.file.filename}`);
    }

    db.run(updateQuery, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ message: 'Paramètres mis à jour avec succès' });
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});

process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Connexion à la base de données fermée.');
        process.exit(0);
    });
});