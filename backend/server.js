import express from 'express';

import cors from 'cors';

import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();



const app = express();
app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
    res.send('Servidor Mercado pago Pix ativo.');
});

app.post('/create-pix', async (req, res) => {
    try {
        const { amount, description } = req.body;

        const response = await axios.post(
            'https://api.mercadopago.com/v1/payments', 
            {
                transaction_amount: Number(amount),
                description,
                payment_method_id: 'pix',
                payer: {
                    email: 'melosilvadouglas7@gmail.com'
                },
            },

            {
                headers: {
                    Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        res.json({
            id: response.data.id,
            status: response.data.status,
            qr_code: response.data.point_of_interaction.transaction_data.qr_code,
            qr_code_base64: response.data.point_of_interaction.transaction_data.qr_code_base64,
            expiration_date: response.data.date_of_expiration,
        });

    } catch (error) {
        console.error('Erro ao criar Pix:', error.response?.data || error.message);
        res.status(500).json({ error: 'Erro ao gerar pagamento Pix.' });
    }
});


// Rota para consultar status do Pix pelo ID do pagamento
app.get('/pix-status/:paymentId', async (req, res) => {
    try {
        const { paymentId } = req.params;

        const response = await axios.get(
            `https://api.mercadopago.com/v1/payments/${paymentId}`,
            {
                headers: {
                    Authorization: `Beares ${process.env.MERCADOPAGO_ACCESS_TOKEN}`
                }
            }
        );

        res.json({
            id: response.data.id,
            status: response.data.status, // ex.: 'pending', 'approved', rejected
            transaction_amount: response.data.transaction_amount,
            description: response.data.description,
        });


    } catch (error) {
        console.error('Erro ao consultar Pix:', error.response?.data || error.message);
        res.status(500).json({ error: 'Não foi possível consultar o pagamento Pix.' });
    }
});


app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000.');
});