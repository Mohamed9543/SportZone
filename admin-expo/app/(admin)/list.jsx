import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import api, { API_BASE_URL } from '../../src/services/api';
import { useToast } from '../../src/context/ToastContext';
import { confirmAsync } from '../../src/utils/confirm';
import { Glass, GradientButton, Input, Page, Pill, Select, Spinner, Table, useAdminLayout } from '../../src/components/common/ui';
import { C, W, rgba } from '../../src/constants/theme';
import { num } from '../../src/utils/format';

const CATEGORIES = ['all', 'Musculation', 'Football', 'Basketball', 'Natation', 'Accessoires', 'Vêtements'];

const DEFAULT_IMAGES = {
  Musculation: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&auto=format&fit=crop&q=80',
  Football: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=400&auto=format&fit=crop&q=80',
  Basketball: 'https://images.unsplash.com/photo-1544919982-b61976a0d7ed?w=400&auto=format&fit=crop&q=80',
  Natation: 'https://images.unsplash.com/photo-1560090995-01632a28895b?w=400&auto=format&fit=crop&q=80',
  Accessoires: 'https://images.unsplash.com/photo-1536922246289-88c42f957773?w=400&auto=format&fit=crop&q=80',
  Vêtements: 'https://images.unsplash.com/photo-1599085924360-8e3d4954c430?w=400&auto=format&fit=crop&q=80',
};
const getDefaultImage = (category) => DEFAULT_IMAGES[category] || 'https://images.unsplash.com/photo-1536922246289-88c42f957773?w=400&auto=format&fit=crop&q=80';

// L'API renvoie parfois des chemins relatifs (/uploads/...) : on les préfixe avec l'origine du backend.
const getFullImageUrl = (imageUrl) => {
  if (!imageUrl) return '';
  if (imageUrl.startsWith('/uploads')) return `${API_BASE_URL}${imageUrl}`;
  return imageUrl;
};

const getProductImage = (product) => {
  if (product.images && product.images.length > 0) {
    const first = product.images[0];
    if (first && first.url) return getFullImageUrl(first.url);
    if (typeof first === 'string') return getFullImageUrl(first);
  }
  if (product.image) return getFullImageUrl(product.image);
  return getDefaultImage(product.category || product.cat);
};

const getDemoProducts = () => [
  { id: 'demo_1', productName: 'Haltères réglables 2-24kg', description: 'Haltères professionnelles réglables', price: 1190, category: 'Musculation', subcategory: 'Haltères', images: [{ url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&auto=format&fit=crop&q=80' }], bestseller: true, stock: 15, rating: 4.8, status: 'active', date: '2024-01-15' },
  { id: 'demo_2', productName: 'Ballon Ligue 1 2025', description: 'Ballon officiel Ligue 1', price: 450, category: 'Football', subcategory: 'Ballons', images: [{ url: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=400&auto=format&fit=crop&q=80' }], bestseller: true, stock: 25, rating: 5.0, status: 'active', date: '2024-01-14' },
  { id: 'demo_3', productName: 'Lunettes de natation Arena', description: 'Lunettes professionnelles anti-buée', price: 189, category: 'Natation', subcategory: 'Lunettes', images: [{ url: 'https://images.unsplash.com/photo-1560090995-01632a28895b?w=400&auto=format&fit=crop&q=80' }], bestseller: false, stock: 42, rating: 4.6, status: 'active', date: '2024-01-13' },
];

const ProductThumb = ({ product }) => {
  const [failed, setFailed] = useState(false);
  const url = failed ? getDefaultImage(product.category) : product.images?.[0]?.url;
  if (!url) {
    return (
      <LinearGradient colors={[rgba(C.purple500, 0.2), rgba(C.blue600, 0.2)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.noImg}>
        <Text style={{ color: W(0.5), fontSize: 12 }}>Pas d'image</Text>
      </LinearGradient>
    );
  }
  return (
    <View>
      <Image source={{ uri: url }} style={styles.thumb} contentFit="cover" onError={() => setFailed(true)} />
      {product.bestseller && (
        <LinearGradient colors={[C.yellow500, C.orange500]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.star}>
          <Feather name="star" size={10} color="#000" />
        </LinearGradient>
      )}
    </View>
  );
};

const StatBox = ({ label, value, style }) => (
  <Glass style={[{ padding: 16 }, style]}>
    <Text style={{ color: W(0.7), fontSize: 14, marginBottom: 4 }}>{label}</Text>
    <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>{value}</Text>
  </Glass>
);

export default function ListItems() {
  const toast = useToast();
  const { isSm, isLg } = useAdminLayout();
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get('/all-products');
      if (response.status === 200) {
        const data = response.data;
        if (data.success && data.products) {
          const formatted = data.products.map((product) => ({
            id: product._id,
            productName: product.name,
            description: product.description || product.shortDescription,
            price: product.price,
            category: product.category,
            subcategory: product.subcategory,
            images: [{ url: getProductImage(product) }],
            bestseller: product.isFeatured,
            stock: product.stock || 0,
            rating: product.rating || 4.5,
            status: product.status || 'active',
            date: product.createdAt ? new Date(product.createdAt).toLocaleDateString() : new Date().toLocaleDateString(),
          }));
          setProducts(formatted);
          setSource('database');
          return;
        }
      }
      // Repli sur les données de démo (comportement conservé de l'Admin web)
      setProducts(getDemoProducts());
      setSource('demo');
    } catch (error) {
      console.error('❌ Erreur chargement produits:', error);
      toast.error('Erreur de connexion au serveur');
      setProducts(getDemoProducts());
      setSource('demo');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProducts(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDelete = async (id, productName) => {
    if (!(await confirmAsync(`Êtes-vous sûr de vouloir supprimer le produit "${productName}" ?\n\nCette action est irréversible.`))) return;
    try {
      setDeletingId(id);
      if (source === 'demo') {
        setTimeout(() => {
          setProducts((prev) => prev.filter((p) => p.id !== id));
          setDeletingId(null);
          toast.success('Produit supprimé (mode démo)');
        }, 500);
        return;
      }
      const result = (await api.delete(`/products/${id}`)).data;
      if (result.success) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        toast.success(`✅ Produit "${productName}" supprimé avec succès !`);
      } else {
        toast.error(`❌ ${result.error || 'Erreur lors de la suppression'}`);
      }
    } catch (error) {
      if (error.response?.status === 403) {
        toast.error("❌ Accès refusé : vous n'êtes pas autorisé à supprimer ce produit.");
      } else {
        toast.error('❌ Erreur de connexion au serveur. Vérifiez que le backend est démarré.');
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleViewProduct = (id) => toast.info(`Voir le produit ${id} (fonctionnalité à venir)`);

  const filteredProducts = products.filter((product) => {
    if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;
    if (searchTerm) {
      const t = searchTerm.toLowerCase();
      return (
        product.productName.toLowerCase().includes(t) ||
        product.description.toLowerCase().includes(t) ||
        product.subcategory.toLowerCase().includes(t)
      );
    }
    return true;
  });

  const resetFilters = () => { setSelectedCategory('all'); setSearchTerm(''); };

  if (loading) {
    return (
      <Page maxWidth={1280}>
        <View style={{ alignItems: 'center', justifyContent: 'center', minHeight: 420 }}>
          <Spinner size={64} />
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700', marginTop: 24, marginBottom: 8 }}>Chargement des produits...</Text>
          <Text style={{ color: C.gray400 }}>Connexion au serveur</Text>
        </View>
      </Page>
    );
  }

  const stockStyle = (stock) =>
    stock > 20 ? { bg: rgba(C.green500, 0.2), color: C.green300, border: rgba(C.green500, 0.3) }
    : stock > 5 ? { bg: rgba(C.yellow500, 0.2), color: C.yellow300, border: rgba(C.yellow500, 0.3) }
    : stock > 0 ? { bg: rgba(C.orange500, 0.2), color: C.orange300, border: rgba(C.orange500, 0.3) }
    : { bg: rgba(C.red500, 0.2), color: C.red300, border: rgba(C.red500, 0.3) };

  const columns = [
    { key: 'product', title: 'Produit', width: 340 },
    { key: 'category', title: 'Catégorie', width: 150 },
    { key: 'price', title: 'Prix', width: 130 },
    { key: 'stock', title: 'Stock', width: 140 },
    { key: 'status', title: 'Statut', width: 130 },
    { key: 'date', title: "Date d'ajout", width: 130 },
    { key: 'actions', title: 'Actions', width: 160 },
  ];

  const renderCell = (key, product) => {
    switch (key) {
      case 'product':
        return (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <ProductThumb product={product} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ color: '#fff', fontWeight: '500', marginBottom: 4 }} numberOfLines={1}>{product.productName}</Text>
              <Text style={{ color: W(0.5), fontSize: 14 }} numberOfLines={1}>{product.description?.substring(0, 60) || 'Aucune description'}...</Text>
              <Text style={{ color: W(0.3), fontSize: 12, marginTop: 4 }}>{product.subcategory}</Text>
            </View>
          </View>
        );
      case 'category':
        return <Pill bg={rgba(C.purple500, 0.2)} color={C.purple300} border={rgba(C.purple500, 0.3)} style={{ alignSelf: 'flex-start' }}>{product.category}</Pill>;
      case 'price':
        return <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>{num(product.price)} DT</Text>;
      case 'stock': {
        const s = stockStyle(product.stock);
        return <Pill bg={s.bg} color={s.color} border={s.border} style={{ alignSelf: 'flex-start' }}>{product.stock > 0 ? `${product.stock} unités` : 'Rupture'}</Pill>;
      }
      case 'status':
        return (
          <View style={{ gap: 4, alignItems: 'flex-start' }}>
            {product.bestseller ? (
              <Pill bg={rgba(C.yellow500, 0.2)} color={C.yellow300} border={rgba(C.yellow500, 0.3)}>★ Vedette</Pill>
            ) : (
              <Pill bg={rgba(C.gray500, 0.2)} color={C.gray300} border={rgba(C.gray500, 0.3)}>Standard</Pill>
            )}
            <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, backgroundColor: product.status === 'active' ? rgba(C.green500, 0.2) : rgba(C.gray500, 0.2) }}>
              <Text style={{ fontSize: 10, fontWeight: '500', color: product.status === 'active' ? C.green300 : C.gray300 }}>{product.status === 'active' ? 'Actif' : 'Inactif'}</Text>
            </View>
          </View>
        );
      case 'date':
        return <Text style={{ color: W(0.7), fontSize: 14 }}>{product.date}</Text>;
      case 'actions':
        return (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable onPress={() => handleViewProduct(product.id)} style={[styles.act, { backgroundColor: rgba(C.blue500, 0.2), borderColor: rgba(C.blue500, 0.3) }]}>
              <Feather name="eye" size={16} color={C.blue300} />
            </Pressable>
            <Pressable onPress={() => toast.info("Fonction d'édition bientôt disponible!")} style={[styles.act, { backgroundColor: rgba(C.green500, 0.2), borderColor: rgba(C.green500, 0.3) }]}>
              <Feather name="edit" size={16} color={C.green300} />
            </Pressable>
            <Pressable
              onPress={() => handleDelete(product.id, product.productName)}
              disabled={deletingId === product.id}
              style={[styles.act, { backgroundColor: rgba(C.red500, 0.2), borderColor: rgba(C.red500, 0.3), opacity: deletingId === product.id ? 0.5 : 1 }]}
            >
              {deletingId === product.id ? <Spinner size={16} border={2} color={C.red300} /> : <Feather name="trash-2" size={16} color={C.red300} />}
            </Pressable>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <Page maxWidth={1280}>
      {/* Header */}
      <View style={{ marginBottom: 32 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
          <View>
            <Text style={styles.h1}>Inventaire des Produits</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <LinearGradient colors={[C.purple500, C.blue500]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ color: '#fff', fontSize: 14 }}>{products.length} produits</Text>
              </LinearGradient>
              <Text style={{ color: W(0.7) }}>•</Text>
              <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: source === 'database' ? rgba(C.green500, 0.2) : rgba(C.yellow500, 0.2) }}>
                <Text style={{ fontSize: 14, color: source === 'database' ? C.green300 : C.yellow300 }}>{source === 'database' ? 'Base de données' : 'Mode démo'}</Text>
              </View>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <GradientButton
              px={16} py={8} textStyle={{ fontWeight: '400' }}
              icon={<Feather name="refresh-cw" size={16} color="#fff" />}
              onPress={async () => { if (await confirmAsync('Êtes-vous sûr de vouloir rafraîchir la liste ?')) loadProducts(); }}
            >
              {loading ? 'Chargement...' : 'Actualiser'}
            </GradientButton>
            {source === 'demo' && (
              <Pressable
                onPress={() => toast.warning('Vous êtes en mode démo. Démarrez le backend pour utiliser la base de données.')}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: C.yellow600, borderRadius: 12 }}
              >
                <Feather name="alert-circle" size={16} color="#fff" />
                <Text style={{ color: '#fff', fontSize: 16 }}>Mode Démo</Text>
              </Pressable>
            )}
          </View>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 24 }}>
          <StatBox label="Produits Totaux" value={products.length} style={{ width: isLg ? '23.5%' : '48%' }} />
          <StatBox label="Produits Vedettes" value={products.filter((p) => p.bestseller).length} style={{ width: isLg ? '23.5%' : '48%' }} />
          <StatBox label="Catégories" value={[...new Set(products.map((p) => p.category))].length} style={{ width: isLg ? '23.5%' : '48%' }} />
          <StatBox
            label="Prix Moyen"
            value={products.length > 0 ? `${num(Math.round(products.reduce((acc, p) => acc + p.price, 0) / products.length))} DT` : '0 DT'}
            style={{ width: isLg ? '23.5%' : '48%' }}
          />
        </View>
      </View>

      {/* Filtres */}
      <Glass radius={24} style={{ padding: 24, marginBottom: 32 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Feather name="filter" size={20} color="#fff" />
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>Filtres et Recherche</Text>
          </View>
          <Text style={{ color: W(0.5), fontSize: 14 }}>{filteredProducts.length} produit(s) correspondant(s)</Text>
        </View>

        <View style={[{ gap: 16 }, isSm && { flexDirection: 'row' }]}>
          <View style={[{ justifyContent: 'center' }, isSm && { flex: 1 }]}>
            <Input
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChangeText={setSearchTerm}
              placeholderTextColor={W(0.5)}
              style={{ backgroundColor: W(0.1), borderColor: W(0.2), paddingHorizontal: 20 }}
            />
            {searchTerm ? (
              <Pressable onPress={() => setSearchTerm('')} style={{ position: 'absolute', right: 12 }}>
                <Text style={{ color: W(0.5) }}>✕</Text>
              </Pressable>
            ) : null}
          </View>
          <View style={isSm ? { flex: 1 } : null}>
            <Select
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={CATEGORIES.map((c) => ({ value: c, label: c === 'all' ? 'Toutes les catégories' : c }))}
              style={{ backgroundColor: W(0.1), borderColor: W(0.2), paddingHorizontal: 20 }}
            />
          </View>
          <View style={[{ flexDirection: 'row', gap: 8 }, isSm && { flex: 1 }]}>
            <Pressable onPress={resetFilters} style={[styles.reset, { flex: 1 }]}>
              <Feather name="refresh-cw" size={16} color="#fff" />
              <Text style={{ color: '#fff', fontSize: 16 }}>Réinitialiser</Text>
            </Pressable>
            <Pressable onPress={loadProducts}>
              <LinearGradient colors={[C.blue600, C.purple600]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name="refresh-cw" size={18} color="#fff" />
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </Glass>

      {/* Tableau */}
      <Glass radius={24} style={{ overflow: 'hidden' }}>
        <Table
          columns={columns}
          rows={filteredProducts}
          keyOf={(p) => p.id}
          renderCell={renderCell}
          padding={24}
          empty={
            <View style={{ padding: 48, alignItems: 'center' }}>
              <View style={styles.emptyIcon}><Feather name="filter" size={32} color={W(0.3)} /></View>
              <Text style={{ color: W(0.5), fontSize: 18, marginBottom: 8 }}>Aucun produit trouvé</Text>
              <Text style={{ color: W(0.5), fontSize: 14, marginBottom: 24, textAlign: 'center' }}>Essayez de modifier vos filtres ou ajoutez de nouveaux produits</Text>
              <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                <GradientButton px={16} py={8} radius={8} onPress={resetFilters} textStyle={{ fontWeight: '400' }}>Réinitialiser les filtres</GradientButton>
                <Pressable onPress={loadProducts} style={[styles.reload]}>
                  <Text style={{ color: '#fff', fontSize: 16 }}>Recharger</Text>
                </Pressable>
              </View>
            </View>
          }
        />
        <View style={{ borderTopWidth: 1, borderTopColor: W(0.1), padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <Text style={{ color: W(0.5), fontSize: 14 }}>
            Affichage de <Text style={{ color: '#fff', fontWeight: '500' }}>{filteredProducts.length}</Text> sur <Text style={{ color: '#fff', fontWeight: '500' }}>{products.length}</Text> produits
          </Text>
          <Text style={{ color: W(0.5), fontSize: 14 }}>
            Source: <Text style={{ fontWeight: '500', color: source === 'database' ? C.green400 : C.yellow400 }}>{source === 'database' ? 'Base de données' : 'Mode démo'}</Text>
          </Text>
        </View>
      </Glass>

      {/* Note importante */}
      {source === 'demo' && (
        <LinearGradient colors={[rgba('#713f12', 0.2), rgba('#7c2d12', 0.2)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.demoNote}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <Feather name="alert-circle" size={24} color={C.yellow400} style={{ marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.yellow300, fontWeight: '500', marginBottom: 4 }}>Mode Démo Activé</Text>
              <Text style={{ color: rgba(C.yellow400, 0.8), fontSize: 14 }}>
                Vous visualisez des données de démo. Pour utiliser la base de données réelle, assurez-vous que le backend est démarré sur {API_BASE_URL}
              </Text>
            </View>
          </View>
        </LinearGradient>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  h1: { color: '#fff', fontSize: 30, fontWeight: '900', marginBottom: 8 },
  thumb: { width: 64, height: 64, borderRadius: 12, borderWidth: 1, borderColor: W(0.1) },
  noImg: { width: 64, height: 64, borderRadius: 12, borderWidth: 1, borderColor: W(0.1), alignItems: 'center', justifyContent: 'center' },
  star: { position: 'absolute', top: -4, right: -4, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  act: { padding: 8, borderRadius: 8, borderWidth: 1 },
  reset: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, backgroundColor: W(0.1), borderWidth: 1, borderColor: W(0.2) },
  reload: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: W(0.1), borderWidth: 1, borderColor: W(0.2) },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 16, backgroundColor: rgba(C.purple500, 0.1) },
  demoNote: { marginTop: 24, padding: 16, borderWidth: 1, borderColor: rgba(C.yellow500, 0.3), borderRadius: 12 },
});
