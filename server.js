// Carga las variables de entorno del archivo .env
require('dotenv').config();

const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors'); // Para permitir solicitudes desde tu frontend

const app = express();
const port = process.env.PORT || 3000; // El puerto en el que escuchará tu servidor Node.js

// Middleware
// Habilita CORS para permitir que tu frontend (que puede estar en un origen diferente)
// envíe solicitudes a este backend.
// En producción, es recomendable restringir esto a tu dominio específico (ej. origin: 'https://tu-dominio.com')
app.use(cors());

// Permite que Express lea los cuerpos de las solicitudes en formato JSON
app.use(express.json());

// Configuración del transporter de Nodemailer
// Aquí DEBES SUSTITUIR 'TU_CORREO_AQUI@gmail.com' y 'TU_CONTRASENA_AQUI'
// con las credenciales del correo que usará tu servidor para enviar.
// Para Gmail, se recomienda usar una "Contraseña de Aplicación".
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com', // Servidor SMTP de Gmail. Si usas otro proveedor, cámbialo.
    port: 587, // Puerto estándar para STARTTLS
    secure: false, // true para puerto 465 (SSL), false para otros puertos como 587 (TLS/STARTTLS)
    auth: {
        user: process.env.EMAIL_USER, // Tu correo de envío (viene del .env)
        pass: process.env.EMAIL_PASS // Tu contraseña de aplicación/contraseña (viene del .env)
    },
    tls: {
        // No rechazar certificados autofirmados (puede ser necesario en entornos de desarrollo)
        rejectUnauthorized: false
    }
});

// Ruta POST para manejar el envío del formulario de contacto
app.post('/send-email', async (req, res) => {
    // Extrae los datos del cuerpo de la solicitud (enviados desde el formulario)
    const { nombre, email, telefono, asunto, mensaje, referencia, servicios } = req.body;

    // --- Validación básica de datos en el backend (¡CRÍTICO PARA LA SEGURIDAD!) ---
    if (!nombre || !email || !mensaje) {
        return res.status(400).json({ success: false, message: 'Nombre, Email y Mensaje son campos obligatorios.' });
    }
    if (!/[^@\s]+@[^@\s]+\.[^@\s]+/.test(email)) { // Regex simple para validar email
        return res.status(400).json({ success: false, message: 'El formato del email es inválido.' });
    }
    // Puedes añadir más validaciones según sea necesario

    try {
        // Configura las opciones del correo a enviar
        const mailOptions = {
            from: process.env.EMAIL_USER, // Correo desde el que se envía (tu correo configurado en .env)
            to: 'alchemax8@gmail.com', // Correo de destino (el de Alchemax)
            subject: `Mensaje de Contacto desde Alchemax.com: ${asunto || 'Sin Asunto'}`,
            html: `
                <p><strong>De:</strong> ${nombre}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Teléfono:</strong> ${telefono || 'No proporcionado'}</p>
                <p><strong>Asunto:</strong> ${asunto || 'N/A'}</p>
                <p><strong>Mensaje:</strong></p>
                <p>${mensaje}</p>
                <p><strong>Cómo supo de nosotros:</strong> ${referencia || 'No especificado'}</p>
                <p><strong>Servicios de interés:</strong> ${servicios && servicios.length > 0 ? servicios.join(', ') : 'Ninguno'}</p>
                <br>
                <p>Este mensaje fue enviado desde el formulario de contacto de tu sitio web.</p>
            `
        };

        // Envía el correo
        await transporter.sendMail(mailOptions);
        console.log(`[${new Date().toLocaleString()}] Correo enviado exitosamente a alchemax8@gmail.com desde ${email}`);
        res.status(200).json({ success: true, message: '¡Tu mensaje ha sido enviado con éxito!' });

    } catch (error) {
        console.error(`[${new Date().toLocaleString()}] Error al enviar el correo:`, error);
        res.status(500).json({ success: false, message: 'Hubo un problema al enviar tu mensaje. Por favor, inténtalo de nuevo más tarde.' });
    }
});

// Ruta raíz para verificar que el servidor está funcionando (opcional)
app.get('/', (req, res) => {
    res.send('El servidor de backend de Alchemax está funcionando.');
});

// Inicia el servidor
app.listen(port, () => {
    console.log(`Servidor de backend de Alchemax escuchando en http://localhost:${port}`);
    console.log('¡Recuerda iniciar este servidor antes de usar el formulario!');
});