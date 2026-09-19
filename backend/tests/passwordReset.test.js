// Le service d'email est simulé : le test récupère le code OTP « envoyé » sans appeler Resend.
jest.mock('../utils/emailService', () => ({
  sendEmail: jest.fn().mockResolvedValue(true),
  sendWelcomeEmail: jest.fn().mockResolvedValue(true),
  sendOrderConfirmation: jest.fn().mockResolvedValue(true),
  sendPasswordResetOtpEmail: jest.fn().mockResolvedValue(true),
}));

const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const PasswordResetOTP = require('../models/PasswordResetOTP');
const emailService = require('../utils/emailService');
const { hashOtp } = require('../utils/otp');

const USER = { firstName: 'Jean', lastName: 'Dupont', email: 'jean.dupont@example.com', password: 'ancienMotDePasse1' };
const GENERIC = 'Si cette adresse correspond à un compte, un code de vérification a été envoyé.';

const registerUser = () => request(app).post('/api/auth/register').send(USER);
const forgot = (email = USER.email) => request(app).post('/api/auth/forgot-password').send({ email });
const verify = (otp, email = USER.email) => request(app).post('/api/auth/verify-otp').send({ email, otp });
const reset = (body) => request(app).post('/api/auth/reset-password').send(body);
const lastOtp = () => {
  const calls = emailService.sendPasswordResetOtpEmail.mock.calls;
  return calls[calls.length - 1][1];
};
// Rend le délai anti-renvoi échu (sans attendre 60 s).
const expireCooldown = (email = USER.email) => PasswordResetOTP.updateOne({ email }, { lastSentAt: new Date(Date.now() - 61 * 1000) });

beforeEach(() => emailService.sendPasswordResetOtpEmail.mockClear());

describe('Mot de passe oublié — OTP', () => {
  describe('POST /api/auth/forgot-password', () => {
    it('envoie un code à 6 chiffres pour un compte existant', async () => {
      await registerUser();
      const res = await forgot();
      expect(res.status).toBe(200);
      expect(res.body.message).toBe(GENERIC);
      expect(emailService.sendPasswordResetOtpEmail).toHaveBeenCalledTimes(1);
      expect(lastOtp()).toMatch(/^\d{6}$/);
    });

    it('répond de façon identique pour un email inexistant (pas d\'énumération) et n\'envoie rien', async () => {
      const res = await forgot('inconnu@example.com');
      expect(res.status).toBe(200);
      expect(res.body.message).toBe(GENERIC);
      expect(emailService.sendPasswordResetOtpEmail).not.toHaveBeenCalled();
    });

    it('refuse un email invalide', async () => {
      const res = await forgot('pas-un-email');
      expect(res.status).toBe(400);
    });

    it('ne stocke jamais le code en clair', async () => {
      await registerUser();
      await forgot();
      const record = await PasswordResetOTP.findOne({ email: USER.email });
      expect(record.otpHash).not.toBe(lastOtp());
      expect(record.otpHash).toBe(hashOtp(USER.email, lastOtp()));
      expect(record.expiresAt.getTime()).toBeGreaterThan(Date.now());
    });

    it('impose un délai avant de renvoyer un code, puis autorise le renvoi', async () => {
      await registerUser();
      await forgot();
      const tooSoon = await forgot();
      expect(tooSoon.status).toBe(429);
      expect(tooSoon.body.code).toBe('OTP_COOLDOWN');
      expect(tooSoon.body.retryAfter).toBeGreaterThan(0);

      await expireCooldown();
      const firstCode = lastOtp();
      const again = await forgot();
      expect(again.status).toBe(200);
      expect(emailService.sendPasswordResetOtpEmail).toHaveBeenCalledTimes(2);
      // L'ancien code est remplacé
      const old = await verify(firstCode);
      if (lastOtp() !== firstCode) expect(old.status).toBe(400);
    });

    it('applique aussi le délai aux emails inconnus (même comportement observable)', async () => {
      await forgot('inconnu@example.com');
      const res = await forgot('inconnu@example.com');
      expect(res.status).toBe(429);
    });
  });

  describe('POST /api/auth/verify-otp', () => {
    it('accepte le bon code et renvoie un jeton de réinitialisation', async () => {
      await registerUser();
      await forgot();
      const res = await verify(lastOtp());
      expect(res.status).toBe(200);
      expect(res.body.resetToken).toBeDefined();
    });

    it('refuse un code incorrect et décompte les tentatives', async () => {
      await registerUser();
      await forgot();
      const wrong = lastOtp() === '000000' ? '111111' : '000000';
      const res = await verify(wrong);
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('OTP_INVALID');
      expect(res.body.attemptsRemaining).toBe(4);
    });

    it('bloque après 5 tentatives échouées, même avec le bon code ensuite', async () => {
      await registerUser();
      await forgot();
      const good = lastOtp();
      const wrong = good === '000000' ? '111111' : '000000';
      let last;
      for (let i = 0; i < 5; i += 1) last = await verify(wrong);
      expect(last.status).toBe(429);
      expect(last.body.code).toBe('OTP_TOO_MANY_ATTEMPTS');
      const withGood = await verify(good);
      expect(withGood.status).toBe(429);
    });

    it('refuse un code expiré', async () => {
      await registerUser();
      await forgot();
      await PasswordResetOTP.updateOne({ email: USER.email }, { expiresAt: new Date(Date.now() - 1000) });
      const res = await verify(lastOtp());
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('OTP_EXPIRED');
    });

    it('refuse un code déjà utilisé (usage unique)', async () => {
      await registerUser();
      await forgot();
      const code = lastOtp();
      expect((await verify(code)).status).toBe(200);
      const second = await verify(code);
      expect(second.status).toBe(400);
      expect(second.body.code).toBe('OTP_USED');
    });

    it('refuse un code mal formé', async () => {
      const res = await verify('12ab56');
      expect(res.status).toBe(400);
    });

    it('répond « Code incorrect » pour un email inconnu (pas de fuite)', async () => {
      await forgot('inconnu@example.com');
      const res = await verify('123456', 'inconnu@example.com');
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('OTP_INVALID');
    });
  });

  describe('POST /api/auth/reset-password', () => {
    const flow = async () => {
      await registerUser();
      await forgot();
      const v = await verify(lastOtp());
      return v.body.resetToken;
    };

    it('réinitialise le mot de passe : l\'ancien est refusé, le nouveau accepté', async () => {
      const resetToken = await flow();
      const res = await reset({ resetToken, newPassword: 'nouveauMotDePasse9', confirmPassword: 'nouveauMotDePasse9' });
      expect(res.status).toBe(200);

      const old = await request(app).post('/api/auth/login').send({ email: USER.email, password: USER.password });
      expect(old.status).toBe(401);
      const fresh = await request(app).post('/api/auth/login').send({ email: USER.email, password: 'nouveauMotDePasse9' });
      expect(fresh.status).toBe(200);
      expect(fresh.body.user.role).toBe('user');
    });

    it('refuse sans preuve de vérification OTP (email + mot de passe seuls)', async () => {
      await registerUser();
      const res = await reset({ email: USER.email, newPassword: 'nouveauMotDePasse9' });
      expect(res.status).toBe(400);
    });

    it('refuse un jeton falsifié', async () => {
      await registerUser();
      const res = await reset({ resetToken: 'faux.jeton.ici', newPassword: 'nouveauMotDePasse9' });
      expect(res.status).toBe(401);
    });

    it('refuse un jeton d\'authentification classique (mauvais usage)', async () => {
      const reg = await registerUser();
      const res = await reset({ resetToken: reg.body.token, newPassword: 'nouveauMotDePasse9' });
      expect(res.status).toBe(401);
    });

    it('refuse une confirmation différente', async () => {
      const resetToken = await flow();
      const res = await reset({ resetToken, newPassword: 'nouveauMotDePasse9', confirmPassword: 'autreChose99' });
      expect(res.status).toBe(400);
    });

    it('refuse un mot de passe trop faible (règle existante : 6 caractères minimum)', async () => {
      const resetToken = await flow();
      const res = await reset({ resetToken, newPassword: '123' });
      expect(res.status).toBe(400);
    });

    it('le jeton est à usage unique', async () => {
      const resetToken = await flow();
      expect((await reset({ resetToken, newPassword: 'nouveauMotDePasse9' })).status).toBe(200);
      const again = await reset({ resetToken, newPassword: 'encoreUnAutre88' });
      expect(again.status).toBe(401);
    });
  });

  it('parcours complet : login → mot de passe oublié → OTP → nouveau mot de passe → login', async () => {
    await registerUser();
    expect((await request(app).post('/api/auth/login').send({ email: USER.email, password: 'mauvais' })).status).toBe(401);
    expect((await forgot()).status).toBe(200);
    const v = await verify(lastOtp());
    expect(v.status).toBe(200);
    expect((await reset({ resetToken: v.body.resetToken, newPassword: 'MotDePasseFinal7', confirmPassword: 'MotDePasseFinal7' })).status).toBe(200);
    const login = await request(app).post('/api/auth/login').send({ email: USER.email, password: 'MotDePasseFinal7' });
    expect(login.status).toBe(200);
    expect(login.body.token).toBeDefined();
  });

  it('un compte bloqué ne reçoit aucun code', async () => {
    await registerUser();
    await User.updateOne({ email: USER.email }, { isBlocked: true });
    await forgot();
    expect(emailService.sendPasswordResetOtpEmail).not.toHaveBeenCalled();
  });
});
