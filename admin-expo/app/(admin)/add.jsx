import React, { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import api, { API_BASE_URL } from '../../src/services/api';
import { useToast } from '../../src/context/ToastContext';
import { Grid, GridCell, Page, Select, Spinner, useAdminLayout } from '../../src/components/common/ui';
import DateInput from '../../src/components/common/DateInput';
import { C, W, rgba } from '../../src/constants/theme';

const categories = {
  Musculation: ['Haltères', 'Barre de musculation', 'Banc de musculation', 'Machines', 'Accessoires'],
  Football: ['Ballons', 'Chaussures', 'Équipement gardien', 'Vêtements', 'Accessoires'],
  Basketball: ['Ballons', 'Chaussures', 'Équipements terrain', 'Vêtements', 'Accessoires'],
  Natation: ['Lunettes', 'Combinaisons', 'Accessoires', 'Bonnets', 'Palmes'],
  Running: ['Chaussures', 'Vêtements', 'Montres GPS', 'Accessoires'],
  Cyclisme: ['Vélos', 'Casques', 'Vêtements', 'Accessoires'],
};

const initialForm = {
  category: 'Musculation',
  subCategory: categories.Musculation[0],
  productName: '',
  description: '',
  price: '',
  compareAtPrice: '',
  saleEndsAt: '',
  stock: '',
  bestseller: false,
};

// bg-gray-900/60 border-gray-600 rounded-xl px-5 py-3 (champs du formulaire d'origine)
const field = { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, backgroundColor: rgba(C.gray900, 0.6), borderWidth: 1, borderColor: C.gray600, color: '#fff', fontSize: 16 };

const Label = ({ icon, color, children, size = 20 }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
    <Feather name={icon} size={size} color={color} />
    <Text style={{ color: W(0.9), fontWeight: '500', fontSize: 16 }}>{children}</Text>
  </View>
);

const Hint = ({ children }) => <Text style={{ fontSize: 12, color: C.gray500, marginTop: 8 }}>{children}</Text>;

// Zone « glisser-déposer / cliquer » : sur le web, vrai <div> avec drag & drop ; sur mobile, simple bouton.
const DropZone = ({ onPick, onFiles, disabled, children }) => {
  const [over, setOver] = useState(false);
  const inner = (
    <View style={[styles.drop, over && { borderColor: C.purple500, backgroundColor: rgba(C.gray800, 0.5) }]}>{children}</View>
  );
  if (Platform.OS === 'web') {
    return React.createElement(
      'div',
      {
        onClick: () => !disabled && onPick(),
        onDragOver: (e) => { e.preventDefault(); setOver(true); },
        onDragLeave: () => setOver(false),
        onDrop: (e) => { e.preventDefault(); setOver(false); onFiles(Array.from(e.dataTransfer.files)); },
        style: { cursor: 'pointer' },
      },
      inner
    );
  }
  return <Pressable onPress={onPick} disabled={disabled}>{inner}</Pressable>;
};

export default function AddProduct() {
  const toast = useToast();
  const { isDesktop, isLg } = useAdminLayout();
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [characterCount, setCharacterCount] = useState(0);
  const [images, setImages] = useState([]); // { url, name, size, file? , asset? }
  const [uploadProgress, setUploadProgress] = useState(0);
  const [hovered, setHovered] = useState(null);
  const progressTimer = useRef(null);

  const handleInputChange = (fieldName, value) => {
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
    if (fieldName === 'description') setCharacterCount(value.length);
  };

  // Ajout d'images (limite 5, 10 Mo max chacune) — mêmes règles et messages que le Web.
  const addImages = (items) => {
    if (items.length + images.length > 5) {
      toast.warning('Maximum 5 images autorisées');
      return;
    }
    if (items.some((i) => i.size && i.size > 10 * 1024 * 1024)) {
      toast.error('Certains fichiers dépassent 10MB');
      return;
    }
    setImages((prev) => [...prev, ...items]);
  };

  const pickImages = async () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.multiple = true;
      input.accept = 'image/*';
      input.onchange = () => {
        const files = Array.from(input.files || []);
        addImages(files.map((f) => ({ url: URL.createObjectURL(f), name: f.name, size: f.size, file: f })));
      };
      input.click();
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: 5 - images.length, quality: 1 });
    if (res.canceled) return;
    addImages(res.assets.map((a) => ({ url: a.uri, name: a.fileName || `image-${Date.now()}.jpg`, size: a.fileSize || 0, asset: a })));
  };

  const dropFiles = (files) => {
    addImages(files.filter((f) => f.type?.startsWith('image/')).map((f) => ({ url: URL.createObjectURL(f), name: f.name, size: f.size, file: f })));
  };

  const removeImage = (index) => {
    const img = images[index];
    if (Platform.OS === 'web' && img?.url?.startsWith('blob:')) URL.revokeObjectURL(img.url);
    setImages((prev) => prev.filter((_, i) => i !== index));
    toast.info('Image supprimée');
  };

  const clearImages = () => {
    if (Platform.OS === 'web') images.forEach((i) => i.url?.startsWith('blob:') && URL.revokeObjectURL(i.url));
    setImages([]);
    toast.info('Toutes les images ont été supprimées');
  };

  const validateForm = () => {
    if (!formData.productName.trim()) { toast.error('Le nom du produit est obligatoire'); return false; }
    if (!formData.price || parseFloat(formData.price) <= 0) { toast.error('Le prix doit être supérieur à 0'); return false; }
    if (formData.description.length > 1000) { toast.error('La description ne doit pas dépasser 1000 caractères'); return false; }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setLoading(true);
    setUploadProgress(0);
    try {
      const body = new FormData();
      body.append('name', formData.productName.trim());
      body.append('description', formData.description.trim());
      body.append('price', parseFloat(formData.price));
      body.append('category', formData.category);
      body.append('subcategory', formData.subCategory);
      body.append('stock', formData.stock ? parseInt(formData.stock, 10) : 0);
      body.append('isFeatured', formData.bestseller);
      if (formData.compareAtPrice) body.append('compareAtPrice', parseFloat(formData.compareAtPrice));
      if (formData.saleEndsAt) body.append('saleEndsAt', formData.saleEndsAt);

      if (images.length > 0) {
        images.forEach((img) => {
          if (img.file) body.append('productImages', img.file);
          else body.append('productImages', { uri: img.asset.uri, name: img.name, type: img.asset.mimeType || 'image/jpeg' });
        });
        setUploadProgress(50);
      }

      const response = await api.post('/products', body, { headers: { 'Content-Type': 'multipart/form-data' } });
      const data = response.data;

      if (data.success) {
        setUploadProgress(100);
        toast.success(`🎉 Produit "${data.product.name}" créé avec succès !`, { autoClose: 5000 });
        setFormData(initialForm);
        setCharacterCount(0);
        if (Platform.OS === 'web') images.forEach((i) => i.url?.startsWith('blob:') && URL.revokeObjectURL(i.url));
        setImages([]);
      } else {
        throw new Error(data.error || 'Erreur lors de la création du produit');
      }
    } catch (error) {
      console.error('❌ ERREUR COMPLÈTE:', error);
      let errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        errorMessage = `Impossible de contacter le serveur. Vérifiez que le backend est démarré sur ${API_BASE_URL}`;
      } else if (error.response?.status === 403) {
        errorMessage = "Accès refusé : vous n'êtes pas autorisé à créer un produit.";
      }
      toast.error(`❌ ${errorMessage}`, { autoClose: 7000 });
    } finally {
      setLoading(false);
      clearTimeout(progressTimer.current);
      progressTimer.current = setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const cols2 = isDesktop ? 2 : 1;
  const previewCols = isLg ? 5 : isDesktop ? 3 : 2;

  return (
    <Page colors={C.ordersBg} maxWidth={1152} padding={isDesktop ? 24 : 16}>
      {/* Header */}
      <View style={{ marginBottom: 32 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <Feather name="package" size={20} color={C.blue400} />
          <Text style={{ color: '#fff', fontSize: 36, fontWeight: '700', flexShrink: 1 }}>Ajouter un Nouveau Produit</Text>
        </View>
        <Text style={{ color: C.gray400, fontSize: 18 }}>Le produit sera visible immédiatement dans la boutique</Text>
      </View>

      <LinearGradient
        colors={[rgba(C.gray800, 0.8), rgba(C.gray900, 0.8)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 16, borderWidth: 1, borderColor: rgba(C.gray700, 0.5), padding: 24, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 25, elevation: 12 }}
      >
        <View style={{ marginBottom: 32 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Feather name="tag" size={20} color={C.blue400} />
            <Text style={{ color: '#fff', fontSize: 24, fontWeight: '600' }}>Informations du Produit</Text>
          </View>
          <LinearGradient colors={[C.blue500, C.purple500]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 4, width: 96, borderRadius: 2 }} />
        </View>

        <View style={{ gap: 32 }}>
          {/* Nom et Prix */}
          <Grid cols={cols2} gap={24}>
            <GridCell>
              <Label icon="package" color={C.blue400}>Nom du produit *</Label>
              <TextInput
                value={formData.productName}
                onChangeText={(v) => handleInputChange('productName', v)}
                placeholder="Ex: Haltères 10kg Professionnelles"
                placeholderTextColor={C.gray400}
                maxLength={100}
                editable={!loading}
                style={[field, loading && { opacity: 0.5 }]}
              />
            </GridCell>
            <GridCell>
              <Label icon="dollar-sign" color={C.green400}>Prix (DT) *</Label>
              <View style={{ justifyContent: 'center' }}>
                <Text style={{ position: 'absolute', left: 16, zIndex: 1, color: C.gray400, fontWeight: '700' }}>DT</Text>
                <TextInput
                  value={formData.price}
                  onChangeText={(v) => handleInputChange('price', v)}
                  placeholder="299.99"
                  placeholderTextColor={C.gray400}
                  keyboardType="decimal-pad"
                  editable={!loading}
                  style={[field, { paddingLeft: 48 }, loading && { opacity: 0.5 }]}
                />
              </View>
            </GridCell>
          </Grid>

          {/* Vente flash */}
          <Grid cols={cols2} gap={24}>
            <GridCell>
              <Label icon="dollar-sign" color={C.green400}>Prix barré / avant réduction (DT)</Label>
              <TextInput
                value={formData.compareAtPrice}
                onChangeText={(v) => handleInputChange('compareAtPrice', v)}
                placeholder="Laisser vide si pas de promotion"
                placeholderTextColor={C.gray400}
                keyboardType="decimal-pad"
                editable={!loading}
                style={[field, loading && { opacity: 0.5 }]}
              />
              <Hint>Doit être supérieur au prix pour afficher le produit dans "Promotions"</Hint>
            </GridCell>
            <GridCell>
              <Text style={{ color: W(0.9), fontWeight: '500', fontSize: 16, marginBottom: 8 }}>Fin de la vente flash</Text>
              <DateInput mode="datetime" value={formData.saleEndsAt} onChange={(v) => handleInputChange('saleEndsAt', v)} style={{ backgroundColor: rgba(C.gray900, 0.6), borderColor: C.gray600, paddingHorizontal: 20 }} />
              <Hint>Optionnel : affiche un compte à rebours, sinon promo permanente</Hint>
            </GridCell>
          </Grid>

          {/* Description */}
          <View>
            <Label icon="file-text" color={C.purple400}>Description détaillée</Label>
            <TextInput
              value={formData.description}
              onChangeText={(v) => handleInputChange('description', v)}
              placeholder="Décrivez votre produit en détail..."
              placeholderTextColor={C.gray400}
              multiline
              numberOfLines={5}
              maxLength={1000}
              editable={!loading}
              style={[field, { height: 140, textAlignVertical: 'top' }, loading && { opacity: 0.5 }]}
            />
            <Text style={{ fontSize: 14, marginTop: 8, color: characterCount > 900 ? C.red400 : C.gray400 }}>{characterCount}/1000 caractères</Text>
          </View>

          {/* Catégories et Stock */}
          <Grid cols={isDesktop ? 3 : 1} gap={16}>
            <GridCell>
              <Label icon="grid" color={C.orange400}>Catégorie *</Label>
              <Select
                value={formData.category}
                disabled={loading}
                onChange={(v) => { handleInputChange('category', v); handleInputChange('subCategory', categories[v][0]); }}
                options={Object.keys(categories).map((c) => ({ value: c, label: c }))}
                style={{ backgroundColor: rgba(C.gray900, 0.6), borderColor: C.gray600, paddingHorizontal: 20 }}
              />
            </GridCell>
            <GridCell>
              <Label icon="layers" color={C.cyan500}>Sous-catégorie *</Label>
              <Select
                value={formData.subCategory}
                disabled={loading}
                onChange={(v) => handleInputChange('subCategory', v)}
                options={categories[formData.category].map((s) => ({ value: s, label: s }))}
                style={{ backgroundColor: rgba(C.gray900, 0.6), borderColor: C.gray600, paddingHorizontal: 20 }}
              />
            </GridCell>
            <GridCell>
              <Label icon="package" color={C.yellow400}>Stock (quantité)</Label>
              <TextInput
                value={formData.stock}
                onChangeText={(v) => handleInputChange('stock', v)}
                placeholder="100"
                placeholderTextColor={C.gray400}
                keyboardType="number-pad"
                editable={!loading}
                style={[field, loading && { opacity: 0.5 }]}
              />
            </GridCell>
          </Grid>

          {/* Images */}
          <View style={{ gap: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: C.gray700, paddingBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <LinearGradient colors={[rgba(C.purple500, 0.2), rgba(C.pink500, 0.2)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 8, borderRadius: 8 }}>
                  <Feather name="image" size={20} color={C.purple400} />
                </LinearGradient>
                <Text style={{ color: W(0.9), fontWeight: '500', fontSize: 20 }}>Images du Produit</Text>
              </View>
              <Text style={{ color: C.gray400, fontSize: 14 }}>{images.length}/5 images</Text>
            </View>

            <DropZone onPick={pickImages} onFiles={dropFiles} disabled={loading}>
              <LinearGradient colors={[rgba(C.gray900, 0.5), rgba('#000000', 0.3)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <View style={{ alignItems: 'center' }}>
                <LinearGradient colors={[rgba(C.purple500, 0.2), rgba(C.pink500, 0.2)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 16, borderRadius: 16, marginBottom: 16 }}>
                  <Feather name="upload" size={24} color={C.pink500} />
                </LinearGradient>
                <Text style={{ color: '#fff', fontSize: 20, fontWeight: '500', marginBottom: 8 }}>
                  {images.length === 0 ? 'Ajoutez vos images' : "Ajouter plus d'images"}
                </Text>
                {Platform.OS === 'web' && <Text style={{ color: C.gray400, fontSize: 14, marginBottom: 4 }}>Glissez-déposez vos images ici</Text>}
                <Text style={{ color: C.gray500, fontSize: 14 }}>{Platform.OS === 'web' ? 'ou cliquez pour sélectionner' : 'Touchez pour sélectionner'}</Text>
              </View>
            </DropZone>

            {uploadProgress > 0 && (
              <View style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: C.gray300, fontSize: 14 }}>Upload en cours...</Text>
                  <Text style={{ color: C.gray300, fontSize: 14, fontWeight: '500' }}>{uploadProgress}%</Text>
                </View>
                <View style={{ width: '100%', backgroundColor: C.gray800, borderRadius: 4, height: 8, overflow: 'hidden' }}>
                  <LinearGradient colors={[C.blue500, C.purple500, C.pink500]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 8, width: `${uploadProgress}%` }} />
                </View>
              </View>
            )}

            {images.length > 0 && (
              <View style={{ marginTop: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.purple500 }} />
                    <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>Prévisualisation</Text>
                    <Text style={{ color: C.purple400, fontSize: 18 }}>({images.length} image{images.length > 1 ? 's' : ''})</Text>
                  </View>
                  <Pressable onPress={clearImages} style={styles.clearBtn}>
                    <Feather name="x" size={16} color={C.red300} />
                    <Text style={{ color: C.red300, fontSize: 14 }}>Tout effacer</Text>
                  </Pressable>
                </View>

                <Grid cols={previewCols} gap={20}>
                  {images.map((img, index) => (
                    <GridCell key={`${img.url}-${index}`}>
                      <Pressable onHoverIn={() => setHovered(index)} onHoverOut={() => setHovered(null)} onPress={() => setHovered(hovered === index ? null : index)}>
                        <View style={[styles.previewCard, hovered === index && { borderColor: C.purple500 }]}>
                          <Image source={{ uri: img.url }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                          {hovered === index && (
                            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.9)']} style={styles.overlay}>
                              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500', textAlign: 'center', marginBottom: 4 }} numberOfLines={1}>{img.name}</Text>
                              <Text style={{ color: C.gray300, fontSize: 12 }}>{((img.size || 0) / 1024 / 1024).toFixed(2)} MB</Text>
                            </LinearGradient>
                          )}
                        </View>
                        <Pressable onPress={() => removeImage(index)} style={styles.removeBtn}>
                          <LinearGradient colors={[C.red500, C.red600]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.badgeCircle}>
                            <Feather name="x" size={16} color="#fff" />
                          </LinearGradient>
                        </Pressable>
                        <LinearGradient colors={[C.blue500, C.purple600]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.badgeCircle, styles.numBadge]}>
                          <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{index + 1}</Text>
                        </LinearGradient>
                      </Pressable>
                    </GridCell>
                  ))}
                  {images.length < 5 && (
                    <GridCell>
                      <Pressable onPress={pickImages} style={styles.addTile}>
                        <View style={{ padding: 12, borderRadius: 999, backgroundColor: rgba(C.purple500, 0.2), marginBottom: 12 }}>
                          <Feather name="plus" size={24} color={C.purple400} />
                        </View>
                        <Text style={{ color: C.gray400, fontSize: 14 }}>Ajouter</Text>
                        <Text style={{ color: C.gray500, fontSize: 12 }}>({5 - images.length} restant{5 - images.length > 1 ? 's' : ''})</Text>
                      </Pressable>
                    </GridCell>
                  )}
                </Grid>
              </View>
            )}
          </View>

          {/* Produit vedette */}
          <View style={styles.featured}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flex: 1 }}>
              <LinearGradient colors={[rgba(C.purple500, 0.2), rgba(C.pink500, 0.2)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 8, borderRadius: 8 }}>
                <Feather name="star" size={24} color={C.purple400} />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 20, fontWeight: '700', color: '#fff' }}>Produit Vedette</Text>
                <Text style={{ color: C.gray400, fontSize: 14 }}>Mettre ce produit en avant sur la page d'accueil</Text>
              </View>
            </View>
            <Pressable onPress={() => !loading && handleInputChange('bestseller', !formData.bestseller)} disabled={loading}>
              {formData.bestseller ? (
                <LinearGradient colors={[C.purple600, C.pink600]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.switch}>
                  <View style={[styles.knob, { left: 34 }]} />
                </LinearGradient>
              ) : (
                <View style={[styles.switch, { backgroundColor: C.gray700 }]}>
                  <View style={[styles.knob, { left: 4 }]} />
                </View>
              )}
            </Pressable>
          </View>

          {/* Submit */}
          <View style={{ paddingTop: 32 }}>
            <Pressable onPress={handleSubmit} disabled={loading} style={{ opacity: loading ? 0.5 : 1 }}>
              <LinearGradient colors={[C.blue600, C.purple600, C.pink600]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.submit}>
                {loading ? (
                  <>
                    <Spinner size={24} border={3} color="#fff" />
                    <Text style={styles.submitText}>{uploadProgress > 0 ? `Upload ${uploadProgress}%...` : 'Création en cours...'}</Text>
                  </>
                ) : (
                  <>
                    <Feather name="check" size={20} color="#fff" />
                    <Text style={styles.submitText}>
                      PUBLIER LE PRODUIT{images.length > 0 ? ` (${images.length} image${images.length > 1 ? 's' : ''})` : ''}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </LinearGradient>
    </Page>
  );
}

const styles = StyleSheet.create({
  drop: { borderWidth: 3, borderStyle: 'dashed', borderColor: C.gray600, borderRadius: 16, padding: 40, alignItems: 'center', overflow: 'hidden' },
  clearBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: rgba(C.red500, 0.2), borderRadius: 8, borderWidth: 1, borderColor: rgba(C.red500, 0.3) },
  previewCard: { aspectRatio: 1, borderRadius: 12, overflow: 'hidden', backgroundColor: C.gray800, borderWidth: 2, borderColor: C.gray700 },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'flex-end', padding: 16 },
  removeBtn: { position: 'absolute', top: -8, right: -8 },
  numBadge: { position: 'absolute', top: -8, left: -8 },
  badgeCircle: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  addTile: { aspectRatio: 1, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: C.gray600, alignItems: 'center', justifyContent: 'center', backgroundColor: rgba(C.gray900, 0.5) },
  featured: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 20, backgroundColor: rgba(C.gray900, 0.5), borderRadius: 12, borderWidth: 1, borderColor: C.gray700 },
  switch: { width: 64, height: 32, borderRadius: 16, justifyContent: 'center' },
  knob: { position: 'absolute', top: 4, width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: C.gray300 },
  submit: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 20, borderRadius: 16, shadowColor: C.blue500, shadowOpacity: 0.3, shadowRadius: 25, elevation: 12 },
  submitText: { color: '#fff', fontSize: 20, fontWeight: '700' },
});
