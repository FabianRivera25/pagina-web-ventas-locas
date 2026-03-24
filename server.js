const express = require('express');
const cors = require('cors');
const { sql, poolPromise } = require('./database');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Authentication Endpoints Removed

// Endpoint to Checkout (Save Order to DB)
app.post('/api/checkout', async (req, res) => {
    const { user_id, items, total } = req.body;

    if (!user_id || !items || items.length === 0) {
        return res.status(400).json({ error: 'Faltan datos o el carrito está vacío.' });
    }

    const date = new Date().toISOString();
    const itemsJson = JSON.stringify(items);

    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('user_id', sql.Int, user_id)
            .input('total', sql.Decimal(10, 2), total)
            .input('date', sql.DateTime, new Date(date))
            .input('items', sql.NVarChar, itemsJson)
            .query(`
                INSERT INTO orders (user_id, total, date, items)
                OUTPUT INSERTED.id
                VALUES (@user_id, @total, @date, @items)
            `);
        
        res.json({ message: '¡Gracias por comprar con VentasLocas! Tu compra ha sido guardada con éxito.', orderId: result.recordset[0].id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Endpoint to Get Purchase History by User ID
app.get('/api/history/:userId', async (req, res) => {
    const { userId } = req.params;

    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('userId', sql.Int, userId)
            .query(`SELECT * FROM orders WHERE user_id = @userId ORDER BY id DESC`);
        
        const formattedOrders = result.recordset.map(order => ({
            ...order,
            items: JSON.parse(order.items)
        }));
        
        res.json({ history: formattedOrders });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
