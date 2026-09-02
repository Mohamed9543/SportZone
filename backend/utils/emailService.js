const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: `"SportZone" <${process.env.EMAIL_USER}>`,
      to: options.email,
      subject: options.subject,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email envoyé:', info.messageId);
    return true;
  } catch (error) {
    console.error('Erreur envoi email:', error);
    return false;
  }
};

const sendWelcomeEmail = async (user) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #3B82F6;">Bienvenue chez SportZone!</h1>
      <p>Bonjour ${user.firstName},</p>
      <p>Merci de vous être inscrit sur notre plateforme. Votre compte a été créé avec succès.</p>
      <p>Vous pouvez maintenant découvrir nos produits et commencer vos achats.</p>
      <a href="${process.env.FRONTEND_URL}/shop" 
         style="display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">
        Découvrir la boutique
      </a>
      <p style="margin-top: 30px; color: #6B7280;">
        Cordialement,<br>
        L'équipe SportZone
      </p>
    </div>
  `;

  return sendEmail({
    email: user.email,
    subject: 'Bienvenue sur SportZone',
    html,
  });
};

const sendOrderConfirmation = async (order, user) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #3B82F6;">Confirmation de commande</h1>
      <p>Bonjour ${user.firstName},</p>
      <p>Votre commande <strong>${order.orderNumber}</strong> a été reçue avec succès.</p>
      
      <h3>Détails de la commande :</h3>
      <ul>
        ${order.items.map(item => `
          <li>${item.name} - ${item.quantity} x ${item.price} DT</li>
        `).join('')}
      </ul>
      
      <p><strong>Total : ${order.total} DT</strong></p>
      <p><strong>Statut : ${order.status}</strong></p>
      
      <p>Vous pouvez suivre votre commande depuis votre espace client.</p>
      
      <a href="${process.env.FRONTEND_URL}/profile" 
         style="display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">
        Voir mon profil
      </a>
      
      <p style="margin-top: 30px; color: #6B7280;">
        Merci pour votre confiance,<br>
        L'équipe SportZone
      </p>
    </div>
  `;

  return sendEmail({
    email: user.email,
    subject: `Confirmation de commande #${order.orderNumber}`,
    html,
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendOrderConfirmation,
};