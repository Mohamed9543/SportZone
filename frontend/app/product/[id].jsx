import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useShop } from '../../context/ShopContext';
import { productImage } from '../../components/ProductCard';
import Footer from '../../components/Footer';
import { Container, GradientText as GT, cellWidth, useLayout, useMeasuredWidth } from '../../components/Layout';
import { FloatingBolt, RecentlyViewed, RecommendedProducts } from '../../components/Sections';
import { Button, Empty, ErrorBox, GradientScreen, Loader } from '../../components/ui';
import api, { errorMessage, resolveImageUrl } from '../../lib/api';
import { fetchProductById, fetchProductReviews, fetchRelatedProducts } from '../../lib/services';
import { trackProductView } from '../../lib/recent';
import { colors } from '../../lib/theme';
import { dataLabel } from '../../lib/labels';

const SIZE_GUIDE = [
  { size: 'S', chest: '86-91 cm', waist: '71-76 cm' },
  { size: 'M', chest: '91-96 cm', waist: '76-81 cm' },
  { size: 'L', chest: '96-101 cm', waist: '81-86 cm' },
  { size: 'XL', chest: '101-106 cm', waist: '86-91 cm' },
  { size: 'XXL', chest: '106-111 cm', waist: '91-96 cm' },
];

const dt = (n) => `${Number(n || 0).toLocaleString('en-US')} DT`;

const GradientText = ({ children }) => <GT style={styles.title}>{children}</GT>;

const OptionChip = ({ label, active, onPress }) => (
  <Pressable onPress={onPress} style={[styles.opt, active && styles.optActive]}>
    <Text style={{ color: active ? '#fff' : '#9ca3af', fontWeight: '500' }}>{label}</Text>
  </Pressable>
);

export default function ProductDetail() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const scrollRef = useRef(null);
  const { addToCart, user } = useShop();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);
  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [added, setAdded] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [wishMsg, setWishMsg] = useState('');
  const [showGuide, setShowGuide] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reported, setReported] = useState({});
  const [gridW, onGridLayout] = useMeasuredWidth(Math.max(0, Math.min(useLayout().width, 1152) - 48 - 20));
  const { isWide } = useLayout();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setQty(1); setSelectedImage(0);
    (async () => {
      try {
        const p = await fetchProductById(id);
        if (cancelled) return;
        setProduct(p);
        setSize(p.sizes?.[0] || null);
        setColor(p.colors?.[0] || null);
        trackProductView(String(p._id || id));
        fetchRelatedProducts(id).then((r) => !cancelled && setRelated(r || [])).catch(() => {});
        fetchProductReviews(id).then((r) => !cancelled && setReviews(r || [])).catch(() => {});
        if (user) {
          api.get('/auth/wishlist')
            .then(({ data }) => !cancelled && setInWishlist((data.wishlist || []).some((w) => String(w._id || w) === String(id))))
            .catch(() => {});
        }
      } catch (e) {
        if (!cancelled) setError(errorMessage(e, t('pd.loadError')));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id, user]);

  const hasVariants = product?.variants?.length > 0;
  const stock = useMemo(() => {
    if (!product) return 0;
    if (!hasVariants) return product.stock || 0;
    const v = product.variants.find((x) => (x.size || null) === (size || null) && (x.color || null) === (color || null));
    return v ? v.stock : 0;
  }, [product, hasVariants, size, color]);

  useEffect(() => setQty(1), [size, color]);

  if (loading) return <Loader />;
  if (!product) {
    return (
      <GradientScreen>
        <Empty emoji="😕" title={t('pd.notFound')} subtitle={error}
          action={<Button title={t('product.backToShop')} onPress={() => router.replace('/shop')} style={{ alignSelf: 'stretch' }} />} />
      </GradientScreen>
    );
  }

  const images = product.images?.length ? product.images : [{ url: '' }];
  const onSale = product.compareAtPrice > product.price;
  const reviewsCount = reviews.length || product.reviewsCount || 0;
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : product.rating || 0;
  const avail = stock === 0
    ? { label: t('shop.outOfStock'), color: '#f87171', dot: '#ef4444' }
    : stock <= 5
    ? { label: t('shop.lowStock', { count: stock }), color: '#fb923c', dot: '#f97316' }
    : { label: t('pd.available', { count: stock }), color: '#4ade80', dot: '#22c55e' };

  const handleSubmitReview = async () => {
    setReviewError('');
    if (!reviewForm.comment.trim()) return setReviewError(t('pd.writeComment'));
    setSubmittingReview(true);
    try {
      const body = new FormData();
      body.append('rating', String(reviewForm.rating));
      body.append('comment', reviewForm.comment);
      await api.post(`/products/${id}/reviews`, body, { headers: { 'Content-Type': 'multipart/form-data' } });
      setReviewForm({ rating: 5, comment: '' });
      fetchProductReviews(id).then((r) => setReviews(r || [])).catch(() => {});
    } catch (e) {
      setReviewError(errorMessage(e, t('pd.reviewError')));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReport = async (reviewId) => {
    try {
      await api.post(`/reviews/${reviewId}/report`);
      setReported((r) => ({ ...r, [reviewId]: true }));
    } catch {
      // non bloquant
    }
  };

  const handleAdd = () => {
    if (stock === 0) return;
    addToCart({ ...product, id: product._id || product.id, image: productImage(product), size, color }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const toggleWishlist = async () => {
    if (!user) {
      setWishMsg(t('pd.wishLogin'));
      return setTimeout(() => setWishMsg(''), 2500);
    }
    setWishBusy(true);
    try {
      if (inWishlist) await api.delete(`/auth/wishlist/${id}`);
      else await api.post(`/auth/wishlist/${id}`);
      setInWishlist(!inWishlist);
    } catch {
      setWishMsg(t('pd.wishError'));
      setTimeout(() => setWishMsg(''), 2500);
    } finally {
      setWishBusy(false);
    }
  };

  const btnColors = added ? ['#16a34a', '#10b981'] : stock === 0 ? ['#374151', '#1f2937'] : ['#f97316', '#ec4899', '#a855f7'];

  return (
    <GradientScreen>
      <ScrollView ref={scrollRef}>
        <Container style={{ paddingTop: 20, paddingBottom: 8 }}>
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/shop'))} style={styles.back}>
            <Ionicons name="chevron-back" size={20} color="#9ca3af" />
            <Text style={{ color: '#9ca3af', fontSize: 15 }}>{t('product.backToShop')}</Text>
          </Pressable>

          <View style={isWide ? { flexDirection: 'row', gap: 64, alignItems: 'flex-start' } : undefined}>
          <View style={isWide ? { flex: 1 } : undefined}>
          {/* Galerie */}
          <View style={styles.gallery}>
            <Image source={{ uri: resolveImageUrl(images[selectedImage]?.url) }} style={{ width: '100%', aspectRatio: 1 }} contentFit="cover" />
            {product.isFeatured && (
              <LinearGradient colors={['#f97316', '#dc2626']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.tag, { left: 20 }]}>
                <Text style={styles.tagText}>{t('product.popular')}</Text>
              </LinearGradient>
            )}
            {onSale && (
              <LinearGradient colors={['#dc2626', '#db2777']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.tag, { right: 20 }]}>
                <Text style={styles.tagText}>-{Math.round(100 - (product.price / product.compareAtPrice) * 100)}%</Text>
              </LinearGradient>
            )}
          </View>

          {images.length > 1 && (
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={images}
              keyExtractor={(_, i) => String(i)}
              contentContainerStyle={{ gap: 14, paddingVertical: 14, paddingHorizontal: 4 }}
              renderItem={({ item, index }) => (
                <Pressable onPress={() => setSelectedImage(index)} style={[styles.thumb, selectedImage === index && styles.thumbActive]}>
                  <Image source={{ uri: resolveImageUrl(item.url) }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                </Pressable>
              )}
            />
          )}

          {/* Disponibilité */}
          <View style={styles.availBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1 }}>
              <View style={[styles.availDot, { backgroundColor: avail.dot }]} />
              <Text style={{ color: avail.color, flexShrink: 1 }}>{avail.label}</Text>
            </View>
            <Text style={{ color: '#9ca3af', fontSize: 14 }}>{t('pd.brand')} <Text style={{ color: '#fff', fontWeight: '500' }}>{product.brand}</Text></Text>
          </View>

          </View>
          {/* Infos */}
          <View style={isWide ? { flex: 1 } : { marginTop: 28 }}>
            <View style={styles.catPill}>
              <Ionicons name="pricetag-outline" size={16} color="#c084fc" />
              <Text style={{ color: '#c084fc', fontWeight: '500', fontSize: 14 }}>{dataLabel(t, product.category)}</Text>
              {product.subcategory ? <><Text style={{ color: '#6b7280' }}>•</Text><Text style={{ color: '#9ca3af', fontSize: 14 }}>{dataLabel(t, product.subcategory)}</Text></> : null}
            </View>

            <GradientText>{product.name}</GradientText>

            <View style={styles.ratingRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Ionicons key={i} name={i < Math.floor(avg) ? 'star' : 'star-outline'} size={22} color={i < Math.floor(avg) ? '#eab308' : '#374151'} />
                ))}
                <Text style={{ marginLeft: 8, color: '#fff', fontSize: 18, fontWeight: '700' }}>{avg.toFixed(1)}/5</Text>
              </View>
              <Text style={{ color: '#9ca3af' }}>•</Text>
              <Text style={{ color: '#9ca3af' }}>{t('pd.reviewsCount', { count: reviewsCount })}</Text>
            </View>

            <View style={styles.priceBox}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 14, flexWrap: 'wrap' }}>
                <Text style={styles.price}>{Number(product.price).toLocaleString('en-US')} <Text style={styles.dt}>DT</Text></Text>
                {onSale && <Text style={styles.old}>{dt(product.compareAtPrice)}</Text>}
              </View>
            </View>

            {product.sizes?.length > 0 && (
              <View style={{ marginTop: 28 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.optLabel}>{t('product.size')}</Text>
                  <Pressable onPress={() => setShowGuide(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 }}>
                    <Ionicons name="resize-outline" size={16} color="#60a5fa" />
                    <Text style={{ color: '#60a5fa', fontSize: 14 }}>{t('pd.sizeGuide')}</Text>
                  </Pressable>
                </View>
                <View style={styles.optWrap}>
                  {product.sizes.map((s) => <OptionChip key={s} label={s} active={size === s} onPress={() => setSize(s)} />)}
                </View>
              </View>
            )}
            {product.colors?.length > 0 && (
              <View style={{ marginTop: 28 }}>
                <Text style={styles.optLabel}>{t('product.color')}</Text>
                <View style={styles.optWrap}>
                  {product.colors.map((c) => <OptionChip key={c} label={dataLabel(t, c)} active={color === c} onPress={() => setColor(c)} />)}
                </View>
              </View>
            )}

            {/* Quantité */}
            <View style={{ marginTop: 28 }}>
              <Text style={styles.optLabel}>{t('product.quantity')}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                <View style={styles.stepper}>
                  <Pressable disabled={qty <= 1} onPress={() => setQty((q) => Math.max(1, q - 1))} style={[styles.stepBtn, qty <= 1 && { opacity: 0.4 }]}>
                    <Ionicons name="remove" size={20} color="#fff" />
                  </Pressable>
                  <Text style={styles.stepQty}>{qty}</Text>
                  <Pressable disabled={qty >= stock} onPress={() => setQty((q) => Math.min(stock, q + 1))} style={[styles.stepBtn, qty >= stock && { opacity: 0.4 }]}>
                    <Ionicons name="add" size={20} color="#fff" />
                  </Pressable>
                </View>
                <Text style={{ color: '#9ca3af', fontSize: 16 }}>{t('pd.total')} <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>  {dt(product.price * qty)}</Text></Text>
              </View>
            </View>

            {/* Ajouter au panier + wishlist */}
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 28 }}>
              <Pressable onPress={handleAdd} disabled={stock === 0} style={{ flex: 1 }}>
                <LinearGradient colors={btnColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.addBtn}>
                  <Ionicons name={added ? 'checkmark' : stock === 0 ? 'cube-outline' : 'cart-outline'} size={26} color="#fff" />
                  <Text style={styles.addText} numberOfLines={1}>
                    {added ? t('pd.addedToCart') : stock === 0 ? t('shop.outOfStock') : t('pd.addWithQty', { qty })}
                  </Text>
                </LinearGradient>
              </Pressable>
              <Pressable onPress={toggleWishlist} disabled={wishBusy} style={[styles.heart, inWishlist && styles.heartActive]}>
                <Ionicons name={inWishlist ? 'heart' : 'heart-outline'} size={26} color={inWishlist ? '#f472b6' : '#9ca3af'} />
              </Pressable>
            </View>
            {wishMsg ? <View style={{ marginTop: 12 }}><ErrorBox message={wishMsg} /></View> : null}
            {added && <Button title={t('pd.viewCart')} variant="outline" onPress={() => router.push('/cart')} style={{ marginTop: 12 }} />}

            {product.features?.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.h3}>{t('pd.features')}</Text>
                {product.features.map((f, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#3b82f6' }} />
                    <Text style={{ color: '#d1d5db', flex: 1 }}>{f}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.section}>
              <Text style={styles.h3}>{t('product.description')}</Text>
              <Text style={{ color: '#d1d5db', fontSize: 17, lineHeight: 27, marginTop: 14 }}>{product.description}</Text>
            </View>
          </View>
          </View>

          {/* Avis */}
          <View style={[styles.section, { marginTop: 80, paddingTop: 48 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24, marginBottom: 40 }}>
              <Text style={{ color: '#fff', fontSize: 30, fontWeight: '700' }}>{t('pd.customerReviews')}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Text style={{ color: '#fff', fontSize: 36, fontWeight: '900' }}>{avg.toFixed(1)}</Text>
                <View>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    {[0, 1, 2, 3, 4].map((i) => <Ionicons key={i} name="star" size={16} color={i < Math.floor(avg) ? '#eab308' : '#374151'} />)}
                  </View>
                  <Text style={{ color: '#9ca3af', fontSize: 14 }}>{t('pd.reviewsCount', { count: reviewsCount })}</Text>
                </View>
              </View>
            </View>

            {product.ratingBreakdown && (
              <View style={{ marginBottom: 40, gap: 8, maxWidth: 448 }}>
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = product.ratingBreakdown[star] || 0;
                  const pct = reviewsCount > 0 ? Math.round((count / reviewsCount) * 100) : 0;
                  return (
                    <View key={star} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Text style={{ width: 40, color: '#9ca3af', fontSize: 14 }}>{star} ★</Text>
                      <View style={{ flex: 1, height: 8, backgroundColor: '#1f2937', borderRadius: 4, overflow: 'hidden' }}>
                        <View style={{ height: 8, backgroundColor: '#eab308', width: `${pct}%` }} />
                      </View>
                      <Text style={{ width: 32, color: '#6b7280', fontSize: 14, textAlign: 'right' }}>{count}</Text>
                    </View>
                  );
                })}
              </View>
            )}

            {user && (
              <View style={styles.reviewForm}>
                <Text style={{ color: '#fff', fontWeight: '700', marginBottom: 16 }}>{t('pd.leaveReview')}</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                  {[1, 2, 3, 4, 5].map((r) => (
                    <Pressable key={r} onPress={() => setReviewForm((f) => ({ ...f, rating: r }))}>
                      <Ionicons name="star" size={26} color={r <= reviewForm.rating ? '#eab308' : '#374151'} />
                    </Pressable>
                  ))}
                </View>
                <TextInput
                  value={reviewForm.comment}
                  onChangeText={(v) => setReviewForm((f) => ({ ...f, comment: v }))}
                  placeholder={t('pd.reviewPh')}
                  placeholderTextColor="#6b7280"
                  multiline
                  numberOfLines={3}
                  style={styles.textarea}
                />
                {reviewError ? <Text style={{ color: '#f87171', fontSize: 14, marginBottom: 16 }}>{reviewError}</Text> : null}
                <Pressable onPress={handleSubmitReview} disabled={submittingReview} style={{ alignSelf: 'flex-start', opacity: submittingReview ? 0.5 : 1 }}>
                  <LinearGradient colors={['#2563eb', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 24, paddingVertical: 13, borderRadius: 12 }}>
                    <Text style={{ color: '#fff', fontWeight: '500' }}>{submittingReview ? t('pd.sending') : t('pd.publish')}</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            )}

            {reviews.length > 0 ? (
              <View style={{ gap: 24 }}>
                {reviews.map((r) => (
                  <View key={r._id} style={styles.review}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <Text style={{ color: '#fff', fontWeight: '700' }}>{r.user?.firstName || t('pd.client')} {r.user?.lastName?.charAt(0) || ''}.</Text>
                        {r.isVerifiedPurchase && (
                          <View style={styles.verified}>
                            <Ionicons name="checkmark-circle-outline" size={12} color="#4ade80" />
                            <Text style={{ color: '#4ade80', fontSize: 12 }}>{t('pd.verifiedPurchase')}</Text>
                          </View>
                        )}
                      </View>
                      <View style={{ flexDirection: 'row', gap: 4 }}>
                        {[0, 1, 2, 3, 4].map((i) => <Ionicons key={i} name="star" size={14} color={i < r.rating ? '#eab308' : '#374151'} />)}
                      </View>
                    </View>
                    <Text style={{ color: '#d1d5db', marginBottom: 12 }}>{r.comment}</Text>
                    <Pressable onPress={() => handleReport(r._id)} disabled={!!reported[r._id]} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Ionicons name="flag-outline" size={12} color="#6b7280" />
                      <Text style={{ color: '#6b7280', fontSize: 12 }}>{reported[r._id] ? t('pd.reported') : t('pd.report')}</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={{ color: '#6b7280' }}>{t('pd.noReviews')}</Text>
            )}
          </View>

          {/* Produits similaires */}
          {related.length > 0 && (
            <View style={[styles.section, { marginTop: 80, paddingTop: 48 }]} onLayout={onGridLayout}>
              <Text style={{ color: '#fff', fontSize: 30, fontWeight: '700', marginBottom: 32 }}>{t('pd.similar')}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24 }}>
                {related.map((p) => (
                  <Pressable key={p._id || p.id} style={[styles.rel, { width: cellWidth(gridW, isWide ? 4 : 2, 24) }]} onPress={() => router.push(`/product/${p._id || p.id}`)}>
                    <Image source={{ uri: productImage(p) }} style={{ width: '100%', height: 192 }} contentFit="cover" />
                    <View style={{ padding: 16 }}>
                      <Text style={{ color: '#c084fc', fontSize: 14, marginBottom: 4 }}>{dataLabel(t, p.category)}</Text>
                      <Text style={{ color: '#fff', fontWeight: '500', marginBottom: 8 }} numberOfLines={1}>{p.name}</Text>
                      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 20 }}>{dt(p.price)}</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </Container>

        <Container>
          <View style={[styles.section, { marginTop: 24, paddingTop: 48 }]}><RecommendedProducts title={t('pd.completeGear')} exclude={[String(product._id || id)]} noBorder /></View>
          <View style={{ height: 24 }} />
          <RecentlyViewed exclude={String(product._id || id)} refreshKey={id} />
        </Container>
        <View style={{ height: 40 }} />
        <Footer />
      </ScrollView>
      <Modal visible={showGuide} transparent animationType="fade" onRequestClose={() => setShowGuide(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowGuide(false)}>
          <Pressable style={styles.guide} onPress={() => {}}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>{t('pd.sizeGuide')}</Text>
              <Pressable onPress={() => setShowGuide(false)} hitSlop={10}><Ionicons name="close" size={24} color="#fff" /></Pressable>
            </View>
            <View style={styles.gRow}>
              {[t('pd.gSize'), t('pd.gChest'), t('pd.gWaist')].map((h) => <Text key={h} style={[styles.gCell, { color: '#9ca3af', fontWeight: '600' }]}>{h}</Text>)}
            </View>
            {SIZE_GUIDE.map((r) => (
              <View key={r.size} style={styles.gRow}>
                <Text style={[styles.gCell, { color: '#fff', fontWeight: '700' }]}>{r.size}</Text>
                <Text style={[styles.gCell, { color: '#d1d5db' }]}>{r.chest}</Text>
                <Text style={[styles.gCell, { color: '#d1d5db' }]}>{r.waist}</Text>
              </View>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
      <FloatingBolt onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} />
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  reviewForm: { marginBottom: 40, backgroundColor: 'rgba(17,24,39,0.5)', borderRadius: 16, padding: 24, borderWidth: 1, borderColor: '#1f2937' },
  textarea: { backgroundColor: '#1f2937', borderWidth: 1, borderColor: '#374151', borderRadius: 12, padding: 16, color: '#fff', height: 96, textAlignVertical: 'top', marginBottom: 16 },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(34,197,94,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  guide: { backgroundColor: '#111827', borderWidth: 1, borderColor: '#1f2937', borderRadius: 16, padding: 24, width: '100%', maxWidth: 512 },
  gRow: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#1f2937' },
  gCell: { flex: 1, fontSize: 15 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 22 },
  gallery: { borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#1f2937', backgroundColor: '#fff' },
  tag: { position: 'absolute', top: 20, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 22 },
  tagText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  thumb: { width: 80, height: 80, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: '#1f2937' },
  thumbActive: { borderColor: '#3b82f6' },
  availBox: { backgroundColor: 'rgba(17,24,39,0.5)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#1f2937', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  availDot: { width: 12, height: 12, borderRadius: 6 },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: 'rgba(17,24,39,0.5)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginBottom: 16 },
  title: { fontSize: 44, fontWeight: '900', lineHeight: 50 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 22, flexWrap: 'wrap' },
  priceBox: { paddingVertical: 24, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#1f2937', marginTop: 24 },
  price: { color: '#fff', fontSize: 56, fontWeight: '900' },
  dt: { color: '#9ca3af', fontSize: 30, fontWeight: '700' },
  old: { color: '#6b7280', textDecorationLine: 'line-through', fontSize: 22 },
  optLabel: { color: '#fff', fontSize: 18, fontWeight: '500', marginBottom: 12 },
  optWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  opt: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, borderWidth: 2, borderColor: '#1f2937' },
  optActive: { borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.2)' },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#111827', borderRadius: 16, borderWidth: 1, borderColor: '#1f2937', overflow: 'hidden' },
  stepBtn: { padding: 18 },
  stepQty: { color: '#fff', fontSize: 20, fontWeight: '700', minWidth: 70, textAlign: 'center' },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 20, borderRadius: 16 },
  addText: { color: '#fff', fontSize: 19, fontWeight: '700', flexShrink: 1 },
  heart: { paddingHorizontal: 22, borderRadius: 16, borderWidth: 2, borderColor: '#1f2937', alignItems: 'center', justifyContent: 'center' },
  heartActive: { borderColor: '#ec4899', backgroundColor: 'rgba(236,72,153,0.2)' },
  section: { paddingTop: 28, borderTopWidth: 1, borderTopColor: '#1f2937', marginTop: 28 },
  h3: { color: '#fff', fontSize: 24, fontWeight: '700' },
  review: { backgroundColor: 'rgba(17,24,39,0.4)', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: '#1f2937', marginTop: 14 },
  rel: { width: 210, backgroundColor: 'rgba(17,24,39,0.5)', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#1f2937' },
});
