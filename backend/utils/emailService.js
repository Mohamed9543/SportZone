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

// ---------- Resend (envoi des codes OTP) ----------
// La clé RESEND_API_KEY reste exclusivement côté serveur (jamais dans l'application mobile).
const RESEND_URL = 'https://api.resend.com/emails';

const sendViaResend = async ({ to, subject, html, text }) => {
  const from = process.env.EMAIL_FROM || 'SportZone <onboarding@resend.dev>';
  const response = await fetch(RESEND_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Resend ${response.status}: ${detail.slice(0, 300)}`);
  }
  return true;
};

const otpEmailHtml = (firstName, otp, minutes) => `
  <div style="background:#0f0f1e;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#2563eb 0%,#9333ea 100%);padding:28px 32px;">
        <h1 style="margin:0;color:#ffffff;font-size:26px;letter-spacing:-0.5px;">SportZone</h1>
        <p style="margin:6px 0 0;color:#e9d5ff;font-size:14px;">Réinitialisation du mot de passe</p>
      </div>
      <div style="padding:32px;color:#111827;">
        <h2 style="margin:0 0 16px;font-size:20px;">Votre code de vérification</h2>
        <p style="margin:0 0 12px;line-height:1.6;">Bonjour${firstName ? ` ${firstName}` : ''},</p>
        <p style="margin:0 0 24px;line-height:1.6;">Voici votre code de vérification pour réinitialiser votre mot de passe :</p>
        <div style="text-align:center;margin:0 0 24px;">
          <span style="display:inline-block;padding:16px 28px;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:12px;font-size:34px;font-weight:700;letter-spacing:10px;color:#1e3a8a;">${otp}</span>
        </div>
        <p style="margin:0 0 12px;line-height:1.6;">Ce code expire dans <strong>${minutes} minutes</strong> et ne peut être utilisé qu'une seule fois.</p>
        <p style="margin:0;line-height:1.6;color:#6b7280;font-size:14px;">Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email : votre mot de passe ne sera pas modifié.</p>
      </div>
      <div style="padding:20px 32px;background:#f9fafb;color:#6b7280;font-size:13px;border-top:1px solid #e5e7eb;">
        L'équipe SportZone
      </div>
    </div>
  </div>
`;

// Envoie le code OTP de réinitialisation. Retourne true/false (ne lève jamais : la réponse HTTP reste générique).
const sendPasswordResetOtpEmail = async (user, otp, minutes = 10) => {
  const subject = 'Votre code de vérification SportZone';
  const html = otpEmailHtml(user.firstName, otp, minutes);
  const text = `Bonjour${user.firstName ? ` ${user.firstName}` : ''},\n\nVotre code de vérification SportZone : ${otp}\nIl expire dans ${minutes} minutes.\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet email.\n\nL'équipe SportZone`;

  // 1) Resend (clé serveur)  2) sinon SMTP via nodemailer (ex. Gmail + mot de passe d'application)  3) sinon rien (dev : code en console)
  if (process.env.RESEND_API_KEY) {
    try {
      await sendViaResend({ to: user.email, subject, html, text });
      return true;
    } catch (error) {
      console.error('Erreur envoi OTP (Resend):', error.message);
      return false;
    }
  }

  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return sendEmail({ email: user.email, subject, html });
  }

  console.warn('⚠️  Aucun service email configuré (RESEND_API_KEY ou EMAIL_HOST/EMAIL_USER/EMAIL_PASS) : email OTP non envoyé.');
  // En développement uniquement, le code est affiché dans la console du backend pour pouvoir tester le flux.
  if (process.env.NODE_ENV === 'development') console.log(`🔑 [DEV] Code OTP pour ${user.email} : ${otp}`);
  return false;
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendOrderConfirmation,
  sendPasswordResetOtpEmail,
};