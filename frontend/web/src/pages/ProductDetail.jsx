import React, { useState, useEffect, useLayoutEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Minus, Plus, ShoppingCart, Check, ChevronLeft, Package, Tag, Ruler, ShieldCheck, BadgeCheck, Heart, Flag } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useShop } from '../context/ShopContext';
import { fetchProductById, fetchRelatedProducts, fetchProductReviews, submitProductReview, reportReview } from '../services/products';
import api, { resolveImageUrl } from '../services/api';
import { trackProductView } from '../hooks/useRecentlyViewed';
import RecommendedProducts from '../components/RecommendedProducts';
import RecentlyViewed from '../components/RecentlyViewed';

const SIZE_GUIDE = [
  { size: 'S', chest: '86-91 cm', waist: '71-76 cm' },
  { size: 'M', chest: '91-96 cm', waist: '76-81 cm' },
  { size: 'L', chest: '96-101 cm', waist: '81-86 cm' },
  { size: 'XL', chest: '101-106 cm', waist: '86-91 cm' },
  { size: 'XXL', chest: '106-111 cm', waist: '91-96 cm' },
];

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart, user } = useShop();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    if (!showSizeGuide) return;
    const handleEscape = (e) => {
      if (e.key === 'Escape') setShowSizeGuide(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showSizeGuide]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const p = await fetchProductById(id);
      setProduct(p);
      if (p.sizes?.length) setSelectedSize(p.sizes[0]);
      if (p.colors?.length) setSelectedColor(p.colors[0]);
      trackProductView(id);

      const [related, productReviews] = await Promise.all([
        fetchRelatedProducts(id).catch(() => []),
        fetchProductReviews(id).catch(() => []),
      ]);
      setRelatedProducts(related);
      setReviews(productReviews);

      if (user) {
        try {
          const { data } = await api.get('/auth/wishlist');
          setInWishlist((data.wishlist || []).some((item) => item._id === id));
        } catch (e) {
          // non bloquant
        }
      }
    } catch (err) {
      console.error('❌ Erreur chargement produit:', err);
      setError('Impossible de charger ce produit. Vérifiez que le backend est démarré.');
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  const hasVariants = product?.variants && product.variants.length > 0;

  const currentVariantStock = useMemo(() => {
    if (!product) return 0;
    if (!hasVariants) return product.stock || 0;
    const variant = product.variants.find(
      (v) => (v.size || null) === (selectedSize || null) && (v.color || null) === (selectedColor || null)
    );
    return variant ? variant.stock : 0;
  }, [product, hasVariants, selectedSize, selectedColor]);

  useEffect(() => {
    setQuantity(1);
  }, [selectedSize, selectedColor]);

  const availability = () => {
    if (currentVariantStock === 0) return { label: 'Rupture de stock', color: 'text-red-400', dot: 'bg-red-500' };
    if (currentVariantStock <= 5) return { label: `Stock faible (${currentVariantStock})`, color: 'text-orange-400', dot: 'bg-orange-500 animate-pulse' };
    return { label: `Disponible (${currentVariantStock} en stock)`, color: 'text-green-400', dot: 'bg-green-500 animate-pulse' };
  };

  const handleAddToCart = () => {
    if (!product || currentVariantStock === 0) return;

    addToCart(
      {
        id: product._id,
        name: product.name,
        price: product.price,
        image: product.image || resolveImageUrl(product.images?.[0]?.url),
        category: product.category,
        brand: product.brand,
        size: selectedSize,
        color: selectedColor,
      },
      quantity
    );

    toast.success(`✅ ${quantity} × ${product.name} ajouté au panier !`, { position: 'top-right', autoClose: 3000, theme: 'dark' });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleToggleWishlist = async () => {
    if (!user) {
      toast.info('Connectez-vous pour ajouter des produits à votre wishlist');
      return;
    }
    setWishlistBusy(true);
    try {
      if (inWishlist) {
        await api.delete(`/auth/wishlist/${id}`);
        setInWishlist(false);
      } else {
        await api.post(`/auth/wishlist/${id}`);
        setInWishlist(true);
      }
    } catch (err) {
      toast.error('Impossible de mettre à jour la wishlist');
    } finally {
      setWishlistBusy(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewError('');
    if (!reviewForm.comment.trim()) {
      setReviewError('Merci de rédiger un commentaire.');
      return;
    }
    setSubmittingReview(true);
    try {
      const review = await submitProductReview(id, reviewForm);
      setReviews((prev) => [{ ...review, user: { firstName: user?.firstName, lastName: user?.lastName } }, ...prev]);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      setReviewError(err.response?.data?.message || "Impossible d'envoyer votre avis.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReportReview = async (reviewId) => {
    if (!user) {
      toast.info('Connectez-vous pour signaler un avis');
      return;
    }
    if (!window.confirm('Signaler cet avis pour modération ?')) return;
    try {
      await reportReview(reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      toast.success('Avis signalé, merci pour votre vigilance.');
    } catch (err) {
      toast.error("Impossible de signaler cet avis.");
    }
  };

  const avgRating = product?.rating || 0;
  const reviewsCount = product?.reviewsCount ?? reviews.length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <h2 className="text-2xl font-bold mb-2">Chargement du produit...</h2>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-lg">
          <Package className="w-24 h-24 text-gray-600 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-300 mb-4">Produit non trouvé</h1>
          {error && <p className="text-gray-500 mb-6">{error}</p>}
          <Link to="/shop" className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-medium hover:scale-105 transition inline-block">
            Retour à la boutique
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images && product.images.length > 0 ? product.images : [{ url: product.image }];
  const avail = availability();

  return (
    <>
      <ToastContainer />
      <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white">
        <div className="container mx-auto px-4 sm:px-6 pt-24">
          <Link to="/shop" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition mb-8">
            <ChevronLeft className="w-5 h-5" />
            Retour à la boutique
          </Link>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
            <div className="space-y-6">
              <div className="relative bg-gradient-to-br from-gray-900 to-black rounded-3xl overflow-hidden border border-gray-800 shadow-2xl">
                <img
                  src={resolveImageUrl(images[selectedImage]?.url)}
                  alt={product.name}
                  className="w-full h-[600px] object-cover"
                  loading="eager"
                />
                {product.isFeatured && (
                  <span className="absolute top-6 left-6 z-10 px-5 py-2 bg-gradient-to-r from-orange-500 to-red-600 text-white text-sm font-bold rounded-full shadow-2xl">
                    Populaire
                  </span>
                )}
                {product.compareAtPrice > product.price && (
                  <span className="absolute top-6 right-6 z-10 px-5 py-2 bg-gradient-to-r from-red-600 to-pink-600 text-white text-sm font-bold rounded-full shadow-2xl">
                    -{Math.round(100 - (product.price / product.compareAtPrice) * 100)}%
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-4 overflow-x-auto py-2 px-2">
                  {images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`flex-shrink-0 w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden border-2 transition-all ${selectedImage === index ? 'border-blue-500 scale-105 shadow-lg shadow-blue-500/50' : 'border-gray-800 hover:border-gray-600'}`}
                    >
                      <img src={resolveImageUrl(img.url)} alt={`Vue ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="bg-gray-900/50 rounded-2xl p-4 border border-gray-800">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${avail.dot}`}></div>
                    <span className={avail.color}>{avail.label}</span>
                  </div>
                  <span className="text-gray-400 text-sm">
                    Marque: <span className="text-white font-medium">{product.brand}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900/50 rounded-full mb-4">
                  <Tag className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-medium text-purple-400">{product.category}</span>
                  <span className="text-gray-500">•</span>
                  <span className="text-sm text-gray-400">{product.subcategory}</span>
                </div>

                <h1 className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent leading-tight">
                  {product.name}
                </h1>

                <div className="flex items-center gap-4 mt-6">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={22} className={i < Math.floor(avgRating) ? 'fill-yellow-500 text-yellow-500' : 'text-gray-700'} />
                    ))}
                    <span className="ml-2 text-lg font-bold text-white">{avgRating.toFixed(1)}/5</span>
                  </div>
                  <span className="text-gray-400">•</span>
                  <a href="#reviews" className="text-gray-400 hover:text-white transition">{reviewsCount} avis</a>
                </div>
              </div>

              <div className="py-6 border-y border-gray-800">
                {product.compareAtPrice > product.price ? (
                  <div className="flex items-baseline gap-4">
                    <div className="text-6xl font-black text-white">{product.price.toLocaleString()} <span className="text-3xl text-gray-400">DT</span></div>
                    <div className="text-2xl text-gray-500 line-through">{product.compareAtPrice.toLocaleString()} DT</div>
                  </div>
                ) : (
                  <div className="text-6xl font-black text-white">{product.price.toLocaleString()} <span className="text-3xl text-gray-400">DT</span></div>
                )}
              </div>

              {product.sizes?.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-lg font-medium">Taille</span>
                    <button onClick={() => setShowSizeGuide(true)} className="flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 transition">
                      <Ruler className="w-4 h-4" /> Guide des tailles
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-5 py-3 rounded-xl border-2 font-medium transition ${selectedSize === size ? 'border-blue-500 bg-blue-500/20 text-white' : 'border-gray-800 text-gray-400 hover:border-gray-600'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.colors?.length > 0 && (
                <div>
                  <span className="text-lg font-medium mb-3 block">Couleur</span>
                  <div className="flex flex-wrap gap-3">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-5 py-3 rounded-xl border-2 font-medium transition ${selectedColor === color ? 'border-blue-500 bg-blue-500/20 text-white' : 'border-gray-800 text-gray-400 hover:border-gray-600'}`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <span className="text-lg font-medium">Quantité</span>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <div className="flex items-center bg-gray-900 rounded-2xl overflow-hidden border border-gray-800">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-5 hover:bg-gray-800 transition" disabled={quantity <= 1}>
                      <Minus className="w-5 h-5" />
                    </button>
                    <span className="px-8 text-xl font-bold min-w-[80px] text-center">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(currentVariantStock, quantity + 1))}
                      className="p-5 hover:bg-gray-800 transition"
                      disabled={quantity >= currentVariantStock}
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="text-gray-400">
                    Total: <span className="text-2xl font-bold text-white ml-2">{(product.price * quantity).toLocaleString()} DT</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={currentVariantStock === 0}
                  className={`flex-1 py-5 rounded-2xl text-xl font-bold flex items-center justify-center gap-4 transition-all transform ${
                    added
                      ? 'bg-gradient-to-r from-green-600 to-emerald-500 scale-105 shadow-2xl shadow-green-500/50'
                      : currentVariantStock === 0
                      ? 'bg-gradient-to-r from-gray-700 to-gray-800 cursor-not-allowed'
                      : 'bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 hover:scale-105 shadow-2xl shadow-orange-500/50'
                  }`}
                >
                  {added ? (
                    <><Check className="w-7 h-7" /> Ajouté au panier !</>
                  ) : currentVariantStock === 0 ? (
                    <><Package className="w-7 h-7" /> Rupture de stock</>
                  ) : (
                    <><ShoppingCart className="w-7 h-7" /> Ajouter au panier ({quantity})</>
                  )}
                </button>
                <button
                  onClick={handleToggleWishlist}
                  disabled={wishlistBusy}
                  aria-pressed={inWishlist}
                  aria-label={inWishlist ? 'Retirer de la wishlist' : 'Ajouter à la wishlist'}
                  title={inWishlist ? 'Retirer de la wishlist' : 'Ajouter à la wishlist'}
                  className={`px-6 rounded-2xl border-2 transition-all flex items-center justify-center ${inWishlist ? 'border-pink-500 bg-pink-500/20 text-pink-400' : 'border-gray-800 text-gray-400 hover:border-pink-500 hover:text-pink-400'}`}
                >
                  <Heart className={`w-7 h-7 ${inWishlist ? 'fill-pink-500' : ''}`} aria-hidden="true" />
                </button>
              </div>

              {product.features?.length > 0 && (
                <div className="pt-8 border-t border-gray-800">
                  <h3 className="text-2xl font-bold mb-6">Caractéristiques</h3>
                  <ul className="space-y-3">
                    {product.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-3 text-gray-300">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-8 border-t border-gray-800">
                <h3 className="text-2xl font-bold mb-6">Description</h3>
                <p className="text-gray-300 leading-relaxed text-lg whitespace-pre-line">{product.description}</p>
              </div>
            </div>
          </div>

          {/* Avis */}
          <div id="reviews" className="mt-20 pt-12 border-t border-gray-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
              <h3 className="text-3xl font-bold">Avis clients</h3>
              <div className="flex items-center gap-3">
                <div className="text-4xl font-black">{avgRating.toFixed(1)}</div>
                <div>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={16} className={i < Math.floor(avgRating) ? 'fill-yellow-500 text-yellow-500' : 'text-gray-700'} />
                    ))}
                  </div>
                  <p className="text-sm text-gray-400">{reviewsCount} avis</p>
                </div>
              </div>
            </div>

            {product.ratingBreakdown && (
              <div className="mb-10 space-y-2 max-w-md">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = product.ratingBreakdown[star] || 0;
                  const pct = reviewsCount > 0 ? Math.round((count / reviewsCount) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-3 text-sm">
                      <span className="w-10 text-gray-400">{star} ★</span>
                      <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-500" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-8 text-gray-500 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {user && (
              <form onSubmit={handleSubmitReview} className="mb-10 bg-gray-900/50 rounded-2xl p-6 border border-gray-800">
                <h4 className="font-bold mb-4">Laisser un avis</h4>
                <div className="flex gap-2 mb-4" role="radiogroup" aria-label="Votre note">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      role="radio"
                      aria-checked={r === reviewForm.rating}
                      aria-label={`${r} étoile${r > 1 ? 's' : ''}`}
                      onClick={() => setReviewForm((f) => ({ ...f, rating: r }))}
                    >
                      <Star size={26} className={r <= reviewForm.rating ? 'fill-yellow-500 text-yellow-500' : 'text-gray-700'} aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <label htmlFor="review-comment" className="sr-only">Votre commentaire</label>
                <textarea id="review-comment"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  placeholder="Partagez votre expérience avec ce produit..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl p-4 text-white outline-none focus:border-blue-500 transition mb-4"
                  rows={3}
                />
                {reviewError && <p role="alert" className="text-red-400 text-sm mb-4">{reviewError}</p>}
                <button type="submit" disabled={submittingReview} className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-medium hover:scale-105 transition disabled:opacity-50">
                  {submittingReview ? 'Envoi...' : 'Publier mon avis'}
                </button>
              </form>
            )}

            {reviews.length > 0 ? (
              <div className="space-y-6">
                {reviews.map((r) => (
                  <div key={r._id} className="bg-gray-900/40 rounded-2xl p-6 border border-gray-800">
                    <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <span className="font-bold">{r.user?.firstName || 'Client'} {r.user?.lastName?.charAt(0) || ''}.</span>
                        {r.isVerifiedPurchase && (
                          <span className="flex items-center gap-1 text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded-full">
                            <BadgeCheck className="w-3 h-3" /> Achat vérifié
                          </span>
                        )}
                      </div>
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={14} className={i < r.rating ? 'fill-yellow-500 text-yellow-500' : 'text-gray-700'} />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-300 mb-3">{r.comment}</p>
                    <button
                      onClick={() => handleReportReview(r._id)}
                      className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-400 transition"
                    >
                      <Flag className="w-3 h-3" /> Signaler
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Aucun avis pour le moment. Soyez le premier à donner votre avis !</p>
            )}
          </div>

          {relatedProducts.length > 0 && (
            <div className="mt-20 pt-12 border-t border-gray-800">
              <h3 className="text-3xl font-bold mb-8">Produits similaires</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((related) => (
                  <Link
                    key={related._id}
                    to={`/product/${related._id}`}
                    className="group bg-gray-900/50 rounded-2xl overflow-hidden border border-gray-800 hover:border-purple-500/50 transition"
                  >
                    <div className="h-48 overflow-hidden">
                      <img
                        src={related.image || resolveImageUrl(related.images?.[0]?.url)}
                        alt={related.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-sm text-purple-400 mb-1">{related.category}</p>
                      <h4 className="font-medium line-clamp-1 mb-2 group-hover:text-blue-400 transition">{related.name}</h4>
                      <p className="text-xl font-bold">{(related.price || 0).toLocaleString()} DT</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-20 pt-12 border-t border-gray-800">
            <RecommendedProducts title="Complétez votre équipement" exclude={[id]} />
          </div>

          <div className="mt-12 pt-12 border-t border-gray-800">
            <RecentlyViewed exclude={id} />
          </div>
        </div>
      </div>

      {showSizeGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="size-guide-title">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowSizeGuide(false)} />
          <div className="relative bg-gray-900 border border-gray-800 rounded-2xl p-6 max-w-lg w-full">
            <div className="flex items-center justify-between mb-6">
              <h3 id="size-guide-title" className="text-xl font-bold flex items-center gap-2"><Ruler className="w-5 h-5" aria-hidden="true" /> Guide des tailles</h3>
              <button onClick={() => setShowSizeGuide(false)} aria-label="Fermer" className="text-gray-400 hover:text-white">✕</button>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-gray-800">
                  <th className="text-left py-2">Taille</th>
                  <th className="text-left py-2">Poitrine</th>
                  <th className="text-left py-2">Taille (tour)</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE.map((row) => (
                  <tr key={row.size} className="border-b border-gray-800/50">
                    <td className="py-2 font-bold">{row.size}</td>
                    <td className="py-2 text-gray-300">{row.chest}</td>
                    <td className="py-2 text-gray-300">{row.waist}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-gray-500 mt-4 flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Mesures données à titre indicatif.</p>
          </div>
        </div>
      )}
    </>
  );
}
