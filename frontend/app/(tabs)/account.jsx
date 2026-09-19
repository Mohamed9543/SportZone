import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import api, { errorMessage, resolveImageUrl } from '../../lib/api';
import { useShop } from '../../context/ShopContext';
import Footer from '../../components/Footer';
import { productImage } from '../../components/ProductCard';
import { cellWidth, useLayout, useMeasuredWidth } from '../../components/Layout';
import i18n from '../../lib/i18n';
import { dateLocale } from '../../lib/format';

const dt = (n) => `${Number(n || 0).toLocaleString('en-US')} DT`;
const COUNTRIES = ['Tunisie', 'Algérie', 'Maroc', 'France', 'Autre'];
const EMPTY_ADDRESS = { label: '', fullName: '', phone: '', street: '', city: '', zipCode: '', country: 'Tunisie' };

const formatDate = (d) => {
  if (!d) return i18n.t('acc.notAvailable');
  return new Date(d).toLocaleDateString(dateLocale(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const STATUS = {
  delivered: { key: 'delivered', bg: '#14532d', color: '#86efac' },
  processing: { key: 'processing', bg: '#1e3a8a', color: '#93c5fd' },
  shipped: { key: 'shipped', bg: '#581c87', color: '#d8b4fe' },
  pending: { key: 'pending', bg: '#713f12', color: '#fde047' },
};

const Panel = ({ children, style }) => <View style={[styles.panel, style]}>{children}</View>;

const Field = ({ label, note, style, ...props }) => (
  <View style={[{ marginBottom: 16 }, style]}>
    <Text style={styles.fLabel}>{label}</Text>
    <TextInput placeholderTextColor="#6b7280" {...props} style={[styles.fInput, props.editable === false && { opacity: 0.6 }]} />
    {note ? <Text style={{ color: '#6b7280', fontSize: 12, marginTop: 4 }}>{note}</Text> : null}
  </View>
);

const Row = ({ label, value, icon }) => (
  <View style={{ marginBottom: 12 }}>
    <Text style={{ color: '#9ca3af', fontSize: 14 }}>{label}</Text>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {icon ? <Ionicons name={icon} size={16} color="#6b7280" /> : null}
      <Text style={{ color: '#fff', fontWeight: '500' }}>{value}</Text>
    </View>
  </View>
);

const InfoCard = ({ icon, title, children }) => (
  <View style={styles.info}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      <Ionicons name={icon} size={24} color="#60a5fa" />
      <Text style={{ color: '#e5e7eb', fontSize: 18, fontWeight: '600' }}>{title}</Text>
    </View>
    {children}
  </View>
);

const Btn = ({ label, onPress, bg = '#2563eb', icon, style }) => (
  <Pressable onPress={onPress} style={[styles.btn, { backgroundColor: bg }, style]}>
    {icon ? <Ionicons name={icon} size={16} color="#fff" /> : null}
    <Text style={{ color: '#fff', fontWeight: '500' }}>{label}</Text>
  </Pressable>
);

const GradBtn = ({ label, onPress }) => (
  <Pressable onPress={onPress}>
    <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 24, paddingVertical: 13, borderRadius: 12 }}>
      <Text style={{ color: '#fff', fontWeight: '700' }}>{label}</Text>
    </LinearGradient>
  </Pressable>
);

const Empty = ({ icon, color, title, text, action }) => (
  <View style={{ alignItems: 'center', paddingVertical: 48 }}>
    <Ionicons name={icon} size={88} color={color} style={{ marginBottom: 16 }} />
    <Text style={{ color: '#9ca3af', fontSize: 20, fontWeight: '600', marginBottom: 8 }}>{title}</Text>
    <Text style={{ color: '#6b7280', marginBottom: 24, textAlign: 'center' }}>{text}</Text>
    {action}
  </View>
);

export default function Account() {
  const { t } = useTranslation();
  const router = useRouter();
  const { isWide, isMedium, width } = useLayout();
  const { user: ctxUser, cart, logout, login, addToCart } = useShop();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [tab, setTab] = useState('profile');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [avatarAsset, setAvatarAsset] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });
  const [addrForm, setAddrForm] = useState(EMPTY_ADDRESS);
  const [showAddr, setShowAddr] = useState(false);
  const [notice, setNotice] = useState('');
  const [countryOpen, setCountryOpen] = useState(false);
  const [gridW, onGridLayout] = useMeasuredWidth(Math.max(0, Math.min(width, 1280) - 48 - 60));

  const flash = (m) => { setNotice(m); setTimeout(() => setNotice(''), 3000); };

  const initForm = (u) => {
    setForm({
      firstName: u.firstName || '', lastName: u.lastName || '', email: u.email || '', phone: u.phone || '',
      address: u.address || { street: '', city: '', zipCode: '', country: 'Tunisie' },
    });
    setAvatarPreview(resolveImageUrl(u.avatar) || '');
  };

  const loadAll = useCallback(async () => {
    if (!ctxUser) { setLoading(false); return; }
    try {
      const { data } = await api.get('/auth/profile', { timeout: 5000 });
      if (data.success) {
        setUser(data.user);
        initForm(data.user);
        login(data.user);
        setOffline(false);
      }
    } catch {
      setUser(ctxUser);
      initForm(ctxUser);
      setOffline(true);
    } finally {
      setLoading(false);
    }
    api.get('/orders/my-orders').then(({ data }) => setOrders(data.orders || [])).catch(() => {});
    api.get('/auth/wishlist').then(({ data }) => setWishlist(data.wishlist || [])).catch(() => {});
    api.get('/auth/addresses').then(({ data }) => setAddresses(data.addresses || [])).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctxUser?.id]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const pickAvatar = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) return flash(t('acc.imageTooBig'));
    setAvatarAsset(asset);
    setAvatarPreview(asset.uri);
  };

  const saveProfile = async () => {
    try {
      const body = new FormData();
      ['firstName', 'lastName', 'email', 'phone'].forEach((k) => body.append(k, form[k] ?? ''));
      body.append('address', JSON.stringify(form.address));
      if (avatarAsset) {
        if (Platform.OS === 'web') {
          const blob = await (await fetch(avatarAsset.uri)).blob();
          body.append('avatar', blob, avatarAsset.fileName || 'avatar.jpg');
        } else {
          body.append('avatar', { uri: avatarAsset.uri, name: avatarAsset.fileName || 'avatar.jpg', type: avatarAsset.mimeType || 'image/jpeg' });
        }
      }
      const { data } = await api.put('/auth/profile', body, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (data.success) {
        const updated = { ...user, ...data.user };
        setUser(updated);
        login(updated);
        setEditing(false);
        setAvatarAsset(null);
        flash(t('acc.profileUpdated'));
      }
    } catch (e) {
      flash(t('acc.profileError', { msg: errorMessage(e, '') }));
    }
  };

  const removeWish = async (id) => {
    try {
      await api.delete(`/auth/wishlist/${id}`);
      setWishlist((p) => p.filter((x) => x._id !== id));
    } catch { flash(t('acc.wishRemoveError')); }
  };
  const wishToCart = (p) => {
    addToCart({ id: p._id, name: p.name, price: p.price, image: productImage(p), category: p.category, brand: p.brand }, 1);
    removeWish(p._id);
  };

  const submitPassword = async () => {
    setPwdMsg({ type: '', text: '' });
    if (pwd.newPassword.length < 6) return setPwdMsg({ type: 'error', text: t('val.passwordMin', { min: 6 }) });
    if (pwd.newPassword !== pwd.confirmPassword) return setPwdMsg({ type: 'error', text: t('val.passwordMismatch') });
    try {
      await api.put('/auth/password', { currentPassword: pwd.currentPassword, newPassword: pwd.newPassword });
      setPwdMsg({ type: 'success', text: t('acc.pwUpdated') });
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e) {
      setPwdMsg({ type: 'error', text: errorMessage(e, t('acc.pwChangeError')) });
    }
  };

  const addAddress = async () => {
    const a = addrForm;
    if (!a.label || !a.fullName || !a.phone || !a.city || !a.street) return flash(t('acc.fillRequired'));
    try {
      const { data } = await api.post('/auth/addresses', a);
      setAddresses(data.addresses || []);
      setAddrForm(EMPTY_ADDRESS);
      setShowAddr(false);
    } catch { flash(t('acc.addAddrError')); }
  };
  const deleteAddress = async (id) => {
    try {
      const { data } = await api.delete(`/auth/addresses/${id}`);
      setAddresses(data.addresses || []);
    } catch { flash(t('acc.delAddrError')); }
  };

  const handleLogout = async () => { await logout(); router.replace('/login'); };

  if (loading) {
    return (
      <LinearGradient colors={['#111827', '#1f2937']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={styles.spinner} />
        <Text style={{ color: '#d1d5db', marginTop: 16 }}>{t('acc.loadingProfile')}</Text>
      </LinearGradient>
    );
  }

  if (!user) {
    return (
      <LinearGradient colors={['#111827', '#1f2937']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Panel style={{ alignItems: 'center', maxWidth: 420, width: '100%' }}>
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700', marginBottom: 16 }}>{t('acc.sessionExpired')}</Text>
          <Text style={{ color: '#9ca3af', marginBottom: 24, textAlign: 'center' }}>{t('acc.sessionExpiredText')}</Text>
          <GradBtn label={t('auth.loginBtn')} onPress={() => router.push('/login')} />
        </Panel>
      </LinearGradient>
    );
  }

  const setAddr = (k) => (v) => setForm((f) => ({ ...f, address: { ...f.address, [k]: v } }));
  const totalSpent = orders.reduce((s, o) => s + (o.total || 0), 0);
  const wishCount = user.wishlist?.length || wishlist.length || 0;

  const tabs = [
    ['profile', 'person-outline', t('acc.tabProfile'), null],
    ['orders', 'bag-handle-outline', t('acc.tabOrders'), orders.length || null],
    ['wishlist', 'heart-outline', t('acc.tabWishlist'), wishCount || null],
    ['security', 'shield-outline', t('acc.tabSecurity'), null],
    ['settings', 'settings-outline', t('acc.tabSettings'), null],
  ];

  const cols3 = isWide ? 3 : isMedium ? 2 : 1;
  const wishW = cellWidth(gridW, cols3, 24);

  return (
    <LinearGradient colors={['#111827', '#1f2937']} style={{ flex: 1 }}>
      <ScrollView>
        <View style={{ width: '100%', maxWidth: 1280, alignSelf: 'center', paddingHorizontal: isWide ? 24 : 16, paddingVertical: 32 }}>
          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 16 }}>
              <Text style={{ color: '#fff', fontSize: 36, fontWeight: '700' }}>{t('acc.title')}</Text>
              {offline && <View style={styles.offline}><Text style={{ color: '#fde047', fontSize: 14, fontWeight: '600' }}>{t('acc.offline')}</Text></View>}
            </View>
            <Text style={{ color: '#9ca3af', textAlign: 'center' }}>{t('acc.subtitle')}</Text>
          </View>

          {notice ? <View style={styles.notice}><Text style={{ color: '#4ade80' }}>{notice}</Text></View> : null}

          <View style={isWide ? { flexDirection: 'row', gap: 32, alignItems: 'flex-start' } : { gap: 24 }}>
            {/* Sidebar */}
            <View style={isWide ? { width: '25%', minWidth: 280 } : null}>
              <Panel style={{ marginBottom: 24 }}>
                <View style={{ alignItems: 'center', marginBottom: 32 }}>
                  <View style={styles.avatar}>
                    {avatarPreview ? (
                      <Image source={{ uri: avatarPreview }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                    ) : (
                      <LinearGradient colors={['#2563eb', '#7e22ce']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name="person" size={64} color="#fff" />
                      </LinearGradient>
                    )}
                    {editing && (
                      <Pressable onPress={pickAvatar} style={styles.upload}>
                        <View style={{ padding: 8, backgroundColor: '#2563eb', borderRadius: 20 }}><Ionicons name="cloud-upload-outline" size={24} color="#fff" /></View>
                      </Pressable>
                    )}
                  </View>
                  <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{user.firstName} {user.lastName}</Text>
                  <Text style={{ color: '#9ca3af' }}>{user.email}</Text>
                  <View style={styles.role}><Text style={{ color: '#93c5fd', fontSize: 14, fontWeight: '600' }}>{user.role === 'admin' ? t('acc.roleAdmin') : t('acc.roleMember')}</Text></View>
                  <Text style={{ color: '#9ca3af', fontSize: 14, marginTop: 16 }}>{t('acc.memberSince', { date: formatDate(user.createdAt) })}</Text>
                </View>

                <View style={{ gap: 8 }}>
                  {tabs.map(([key, icon, label, badge]) => (
                    <Pressable key={key} onPress={() => setTab(key)} style={[styles.tab, tab === key && styles.tabActive]}>
                      <Ionicons name={icon} size={20} color={tab === key ? '#60a5fa' : '#d1d5db'} />
                      <Text style={{ color: tab === key ? '#60a5fa' : '#d1d5db', fontSize: 16, flex: 1 }}>{label}</Text>
                      {badge ? <View style={[styles.badge, key === 'wishlist' && { backgroundColor: '#db2777' }]}><Text style={{ color: '#fff', fontSize: 12 }}>{badge}</Text></View> : null}
                    </Pressable>
                  ))}
                </View>

                <Pressable onPress={handleLogout} style={{ marginTop: 32 }}>
                  <LinearGradient colors={['#b91c1c', '#991b1b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.logout}>
                    <Ionicons name="log-out-outline" size={20} color="#fff" />
                    <Text style={{ color: '#fff', fontWeight: '700' }}>{t('nav.logout')}</Text>
                  </LinearGradient>
                </Pressable>
              </Panel>

              <Panel>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>{t('acc.stats')}</Text>
                  <Ionicons name="trending-up" size={20} color="#60a5fa" />
                </View>
                {[
                  ['bag-handle-outline', '#60a5fa', t('acc.statOrders'), String(orders.length), 24],
                  ['heart-outline', '#f472b6', t('acc.tabWishlist'), String(wishCount), 24],
                  ['cart-outline', '#4ade80', t('acc.statCart'), String((cart || []).length), 20],
                  ['card-outline', '#4ade80', t('acc.statSpent'), `${totalSpent.toFixed(2)} DT`, 20],
                ].map(([icon, color, label, val, size]) => (
                  <View key={label} style={styles.stat}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Ionicons name={icon} size={20} color={color} />
                      <Text style={{ color: '#d1d5db' }}>{label}</Text>
                    </View>
                    <Text style={{ color, fontSize: size, fontWeight: '700' }}>{val}</Text>
                  </View>
                ))}
              </Panel>
            </View>

            {/* Contenu */}
            <View style={isWide ? { flex: 1 } : null} onLayout={onGridLayout}>
              {tab === 'profile' && (
                <Panel style={{ padding: 32 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
                    <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{t('acc.personalInfo')}</Text>
                    <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                      {offline && <View style={styles.offline}><Text style={{ color: '#fde047', fontSize: 14, fontWeight: '600' }}>{t('acc.localData')}</Text></View>}
                      {editing ? (
                        <>
                          <Btn label={t('common.save')} bg="#16a34a" icon="save-outline" onPress={saveProfile} />
                          <Btn label={t('common.cancel')} bg="#dc2626" icon="close" onPress={() => { setEditing(false); initForm(user); setAvatarAsset(null); }} />
                        </>
                      ) : (
                        <Btn label={t('acc.edit')} icon="create-outline" onPress={() => setEditing(true)} />
                      )}
                    </View>
                  </View>

                  {editing ? (
                    <View style={{ flexDirection: isMedium ? 'row' : 'column', gap: 24 }}>
                      <View style={[styles.info, isMedium && { flex: 1 }]}>
                        <Text style={styles.h3}>{t('acc.personalInfo')}</Text>
                        <Field label={t('acc.firstNameReq')} value={form.firstName} onChangeText={(v) => setForm((f) => ({ ...f, firstName: v }))} />
                        <Field label={t('acc.lastNameReq')} value={form.lastName} onChangeText={(v) => setForm((f) => ({ ...f, lastName: v }))} />
                        <Field label={t('contact.email')} value={form.email} editable={false} note={t('acc.emailNote')} />
                        <Field label={t('contact.phone')} value={form.phone} onChangeText={(v) => setForm((f) => ({ ...f, phone: v }))} placeholder="+216 XX XXX XXX" keyboardType="phone-pad" />
                      </View>
                      <View style={[styles.info, isMedium && { flex: 1 }]}>
                        <Text style={styles.h3}>{t('contact.address')}</Text>
                        <Field label={t('contact.address')} value={form.address?.street || ''} onChangeText={setAddr('street')} placeholder={t('acc.streetPh')} />
                        <View style={{ flexDirection: 'row', gap: 16 }}>
                          <Field style={{ flex: 1 }} label={t('acc.city')} value={form.address?.city || ''} onChangeText={setAddr('city')} placeholder={t('acc.city')} />
                          <Field style={{ flex: 1 }} label={t('acc.zip')} value={form.address?.zipCode || ''} onChangeText={setAddr('zipCode')} placeholder={t('acc.zip')} />
                        </View>
                        <Text style={styles.fLabel}>{t('acc.country')}</Text>
                        <Pressable onPress={() => setCountryOpen(true)} style={[styles.fInput, { flexDirection: 'row', justifyContent: 'space-between' }]}>
                          <Text style={{ color: '#fff' }}>{t(`country.${form.address?.country || 'Tunisie'}`, { defaultValue: form.address?.country || 'Tunisie' })}</Text>
                          <Ionicons name="chevron-down" size={16} color="#9ca3af" />
                        </Pressable>
                      </View>
                    </View>
                  ) : (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24 }}>
                      <View style={[styles.info, { flexGrow: 1, flexBasis: isMedium ? '45%' : '100%' }]}>
                        <InfoCard icon="person-outline" title={t('acc.personalInfo')}>
                          <Row label={t('acc.firstName')} value={user.firstName || t('acc.notProvided')} />
                          <Row label={t('acc.lastName')} value={user.lastName || t('acc.notProvided')} />
                          <Row label={t('contact.email')} value={user.email} icon="mail-outline" />
                          <Row label={t('contact.phone')} value={user.phone || t('acc.notProvided')} icon="call-outline" />
                        </InfoCard>
                      </View>
                      <View style={[styles.info, { flexGrow: 1, flexBasis: isMedium ? '45%' : '100%' }]}>
                        <InfoCard icon="location-outline" title={t('contact.address')}>
                          {user.address && (user.address.street || user.address.city) ? (
                            <>
                              <Row label={t('contact.address')} value={user.address.street || t('acc.notProvided')} />
                              <Row label={t('acc.city')} value={user.address.city || t('acc.notProvided')} />
                              <Row label={t('acc.zip')} value={user.address.zipCode || t('acc.notProvided')} />
                              <Row label={t('acc.country')} value={user.address.country ? t(`country.${user.address.country}`, { defaultValue: user.address.country }) : t('acc.notProvided')} />
                            </>
                          ) : <Text style={{ color: '#6b7280', fontStyle: 'italic' }}>{t('acc.noAddress')}</Text>}
                        </InfoCard>
                      </View>
                      <View style={[styles.info, { flexGrow: 1, flexBasis: isMedium ? '45%' : '100%' }]}>
                        <InfoCard icon="calendar-outline" title={t('acc.accountInfo')}>
                          <Row label={t('acc.signupDate')} value={formatDate(user.createdAt)} />
                          <Row label={t('acc.lastUpdate')} value={formatDate(user.updatedAt)} />
                          <View style={{ marginBottom: 12 }}>
                            <Text style={{ color: '#9ca3af', fontSize: 14 }}>{t('acc.statusLabel')}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: user.isVerified ? '#22c55e' : '#eab308' }} />
                              <Text style={{ color: '#fff', fontWeight: '500' }}>{user.isVerified ? t('acc.verified') : t('acc.unverified')}</Text>
                            </View>
                          </View>
                          <Row label={t('acc.role')} value={user.role === 'admin' ? t('acc.roleAdmin') : t('acc.roleUser')} />
                        </InfoCard>
                      </View>
                      <View style={[styles.info, { flexGrow: 1, flexBasis: isMedium ? '45%' : '100%' }]}>
                        <InfoCard icon="cart-outline" title={t('acc.currentCart')}>
                          {cart.length > 0 ? (
                            <View>
                              <Text style={{ color: '#fff', fontWeight: '500', textAlign: 'center' }}>{t('acc.cartItems', { count: cart.length })}</Text>
                              <Btn label={t('acc.viewCart')} style={{ marginTop: 12, justifyContent: 'center' }} onPress={() => router.navigate('/cart')} />
                            </View>
                          ) : (
                            <View style={{ alignItems: 'center', paddingVertical: 16 }}>
                              <Text style={{ color: '#6b7280', marginBottom: 12 }}>{t('cart.emptyError')}</Text>
                              <Btn label={t('cart.explore')} onPress={() => router.navigate('/shop')} />
                            </View>
                          )}
                        </InfoCard>
                      </View>
                    </View>
                  )}
                </Panel>
              )}

              {tab === 'orders' && (
                <Panel style={{ padding: 32 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                    <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{t('acc.myOrders')}</Text>
                    {offline && <View style={styles.offline}><Text style={{ color: '#fde047', fontSize: 14, fontWeight: '600' }}>{t('acc.localData')}</Text></View>}
                  </View>
                  {orders.length === 0 ? (
                    <Empty icon="bag-handle-outline" color="#4b5563" title={t('acc.noOrders')} text={t('acc.noOrdersText')} action={<GradBtn label={t('about.discover')} onPress={() => router.navigate('/shop')} />} />
                  ) : (
                    <View style={{ gap: 24 }}>
                      {orders.map((order) => {
                        const st = STATUS[order.status] || { key: null, text: order.status, bg: '#111827', color: '#d1d5db' };
                        const items = order.items || [];
                        return (
                          <View key={order._id || order.id} style={styles.order}>
                            <View style={[{ marginBottom: 16, gap: 8 }, isMedium && { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
                              <View>
                                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>{t('acc.orderNo', { n: order.orderNumber || order.id })}</Text>
                                <Text style={{ color: '#9ca3af', fontSize: 14 }}>{formatDate(order.createdAt || order.date)}</Text>
                              </View>
                              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                                <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14, backgroundColor: st.bg }}>
                                  <Text style={{ color: st.color, fontSize: 14, fontWeight: '600' }}>{st.key ? t(`status.${st.key}`) : st.text}</Text>
                                </View>
                                <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>{order.total?.toFixed(2) || '0.00'} DT</Text>
                              </View>
                            </View>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
                              {items.slice(0, 2).map((item, i) => (
                                <View key={i} style={[styles.oItem, { flexBasis: isMedium ? '47%' : '100%', flexGrow: 1 }]}>
                                  <View style={styles.oIcon}><Ionicons name="cube-outline" size={32} color="#9ca3af" /></View>
                                  <View style={{ flex: 1 }}>
                                    <Text style={{ color: '#fff', fontWeight: '500' }} numberOfLines={1}>{item.name}</Text>
                                    <Text style={{ color: '#9ca3af', fontSize: 14 }}>{item.quantity} × {item.price?.toFixed(2) || '0.00'} DT</Text>
                                  </View>
                                </View>
                              ))}
                              {items.length > 2 && (
                                <View style={[styles.oItem, { flexBasis: isMedium ? '47%' : '100%', flexGrow: 1, justifyContent: 'center' }]}>
                                  <Text style={{ color: '#9ca3af' }}>{t('acc.moreItems', { count: items.length - 2 })}</Text>
                                </View>
                              )}
                            </View>
                            <View style={styles.oFoot}>
                              <View style={{ gap: 8 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                  <Ionicons name="card-outline" size={16} color="#9ca3af" />
                                  <Text style={{ color: '#9ca3af', fontSize: 14 }}>{order.paymentMethod === 'card' ? t('acc.payCard') : t('acc.payCash')}</Text>
                                </View>
                                {order.trackingNumber ? (
                                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                    <Ionicons name="cube-outline" size={16} color="#9ca3af" />
                                    <Text style={{ color: '#9ca3af', fontSize: 14 }}>{t('acc.trackingNo', { n: order.trackingNumber })}</Text>
                                  </View>
                                ) : null}
                              </View>
                              <Pressable onPress={() => router.push(`/tracking/${order._id || order.id}`)} style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 }}>
                                <Text style={{ color: '#60a5fa', fontWeight: '500' }}>{t('acc.trackOrder')}</Text>
                              </Pressable>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  )}
                </Panel>
              )}

              {tab === 'wishlist' && (
                <Panel style={{ padding: 32 }}>
                  <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700', marginBottom: 24 }}>{t('acc.myWishlist')}</Text>
                  {wishlist.length === 0 ? (
                    <Empty icon="heart-outline" color="#db2777" title={t('acc.wishEmpty')} text={t('acc.wishEmptyText')} action={<GradBtn label={t('promo.viewShop')} onPress={() => router.navigate('/shop')} />} />
                  ) : (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24 }}>
                      {wishlist.map((p) => (
                        <View key={p._id} style={[styles.wish, { width: wishW }]}>
                          <Pressable onPress={() => router.push(`/product/${p._id}`)}>
                            <Image source={{ uri: productImage(p) }} style={{ width: '100%', height: 160, backgroundColor: '#1f2937' }} contentFit="cover" />
                          </Pressable>
                          <View style={{ padding: 16 }}>
                            <Text style={{ color: '#fff', fontWeight: '500', marginBottom: 4 }} numberOfLines={1}>{p.name}</Text>
                            <Text style={{ color: '#c084fc', fontWeight: '700', marginBottom: 12 }}>{dt(p.price)}</Text>
                            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                              <Pressable onPress={() => wishToCart(p)} style={styles.wishBtn}>
                                <Ionicons name="cart-outline" size={14} color="#fff" />
                                <Text style={{ color: '#fff', fontSize: 14 }}>{t('product.addToCart')}</Text>
                              </Pressable>
                              <Pressable onPress={() => removeWish(p._id)} hitSlop={8} style={{ padding: 8 }}>
                                <Ionicons name="trash-outline" size={18} color="#f87171" />
                              </Pressable>
                            </View>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </Panel>
              )}

              {tab === 'security' && (
                <Panel style={{ padding: 32, maxWidth: 512 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24 }}>
                    <Ionicons name="lock-closed-outline" size={24} color="#fff" />
                    <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{t('acc.changePassword')}</Text>
                  </View>
                  <Field label={t('acc.currentPw')} secureTextEntry value={pwd.currentPassword} onChangeText={(v) => setPwd((f) => ({ ...f, currentPassword: v }))} />
                  <Field label={t('acc.newPw')} secureTextEntry value={pwd.newPassword} onChangeText={(v) => setPwd((f) => ({ ...f, newPassword: v }))} />
                  <Field label={t('acc.confirmNewPw')} secureTextEntry value={pwd.confirmPassword} onChangeText={(v) => setPwd((f) => ({ ...f, confirmPassword: v }))} />
                  {pwdMsg.text ? <Text style={{ fontSize: 14, marginBottom: 16, color: pwdMsg.type === 'error' ? '#f87171' : '#4ade80' }}>{pwdMsg.text}</Text> : null}
                  <Btn label={t('acc.update')} onPress={submitPassword} style={{ alignSelf: 'flex-start', paddingHorizontal: 24, paddingVertical: 13 }} />
                </Panel>
              )}

              {tab === 'settings' && (
                <Panel style={{ padding: 32 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="location-outline" size={24} color="#fff" />
                      <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{t('acc.myAddresses')}</Text>
                    </View>
                    <Btn label={t('common.add')} icon="add" onPress={() => setShowAddr((s) => !s)} />
                  </View>

                  {showAddr && (
                    <View style={[styles.info, { marginBottom: 24 }]}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
                        {[['label', t('acc.labelPh')], ['fullName', t('acc.fullName')], ['phone', t('contact.phone')], ['city', t('acc.city')], ['street', t('contact.address')], ['zipCode', t('acc.zip')]].map(([k, ph]) => (
                          <TextInput key={k} placeholder={ph} placeholderTextColor="#6b7280" value={addrForm[k]} onChangeText={(v) => setAddrForm((f) => ({ ...f, [k]: v }))} style={[styles.fInput, { flexGrow: 1, flexBasis: isMedium ? '45%' : '100%' }]} />
                        ))}
                      </View>
                      <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
                        <Btn label={t('common.save')} bg="#16a34a" onPress={addAddress} style={{ paddingHorizontal: 24, paddingVertical: 13 }} />
                        <Btn label={t('common.cancel')} bg="#374151" onPress={() => setShowAddr(false)} style={{ paddingHorizontal: 24, paddingVertical: 13 }} />
                      </View>
                    </View>
                  )}

                  {addresses.length === 0 ? (
                    <Text style={{ color: '#6b7280', fontStyle: 'italic' }}>{t('acc.noAddresses')}</Text>
                  ) : (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
                      {addresses.map((a) => (
                        <View key={a._id} style={[styles.info, { flexGrow: 1, flexBasis: isMedium ? '45%' : '100%', padding: 16 }]}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <Text style={{ color: '#fff', fontWeight: '500' }}>{a.label} {a.isDefault ? <Text style={{ color: '#60a5fa', fontSize: 12 }}>{t('acc.primary')}</Text> : null}</Text>
                            <Pressable onPress={() => deleteAddress(a._id)} hitSlop={8}><Ionicons name="close" size={16} color="#f87171" /></Pressable>
                          </View>
                          <Text style={{ color: '#9ca3af', fontSize: 14 }}>{a.fullName} · {a.phone}</Text>
                          <Text style={{ color: '#9ca3af', fontSize: 14 }}>{a.street}, {a.city} {a.zipCode}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </Panel>
              )}
            </View>
          </View>
        </View>
        <Footer />
      </ScrollView>

      <Modal visible={countryOpen} transparent animationType="fade" onRequestClose={() => setCountryOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setCountryOpen(false)}>
          <View style={styles.pickBox}>
            {COUNTRIES.map((c) => (
              <Pressable key={c} onPress={() => { setAddr('country')(c); setCountryOpen(false); }} style={{ paddingHorizontal: 20, paddingVertical: 14 }}>
                <Text style={{ color: form.address?.country === c ? '#60a5fa' : '#fff', fontSize: 16 }}>{t(`country.${c}`, { defaultValue: c })}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: '#1f2937', borderRadius: 16, borderWidth: 1, borderColor: '#374151', padding: 24 },
  info: { backgroundColor: '#111827', padding: 24, borderRadius: 12, borderWidth: 1, borderColor: '#374151' },
  h3: { color: '#e5e7eb', fontSize: 18, fontWeight: '600', marginBottom: 16 },
  fLabel: { color: '#9ca3af', fontSize: 14, fontWeight: '500', marginBottom: 4 },
  fInput: { borderWidth: 1, borderColor: '#4b5563', backgroundColor: '#1f2937', color: '#fff', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  spinner: { width: 64, height: 64, borderRadius: 32, borderWidth: 4, borderColor: '#3b82f6', borderTopColor: 'transparent' },
  offline: { paddingHorizontal: 12, paddingVertical: 4, backgroundColor: '#713f12', borderRadius: 14, borderWidth: 1, borderColor: '#854d0e' },
  notice: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 10, backgroundColor: 'rgba(34,197,94,0.1)', borderWidth: 1, borderColor: 'rgba(34,197,94,0.3)', borderRadius: 12, marginBottom: 24 },
  avatar: { width: 128, height: 128, borderRadius: 64, overflow: 'hidden', borderWidth: 4, borderColor: '#374151', marginBottom: 16 },
  upload: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  role: { marginTop: 8, paddingHorizontal: 16, paddingVertical: 4, backgroundColor: '#1e3a8a', borderRadius: 14, borderWidth: 1, borderColor: '#1e40af' },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
  tabActive: { backgroundColor: '#374151', borderColor: '#4b5563' },
  badge: { backgroundColor: '#2563eb', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: '#dc2626' },
  stat: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, backgroundColor: '#111827', borderRadius: 8, marginBottom: 16 },
  order: { borderWidth: 1, borderColor: '#374151', borderRadius: 12, padding: 24, backgroundColor: '#111827' },
  oItem: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 12, backgroundColor: '#1f2937', borderRadius: 8 },
  oIcon: { width: 64, height: 64, backgroundColor: '#374151', borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  oFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#374151' },
  wish: { backgroundColor: '#111827', borderWidth: 1, borderColor: '#374151', borderRadius: 12, overflow: 'hidden' },
  wishBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 9, backgroundColor: 'rgba(37,99,235,0.3)', borderRadius: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  pickBox: { backgroundColor: '#111827', borderRadius: 16, borderWidth: 1, borderColor: '#1f2937', width: '100%', maxWidth: 320, paddingVertical: 8 },
});
