import React, { useState, useEffect, useRef } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import api from '../services/api';

const categories = {
  Musculation: ['Haltères', 'Barre de musculation', 'Banc de musculation', 'Machines', 'Accessoires'],
  Football: ['Ballons', 'Chaussures', 'Équipement gardien', 'Vêtements', 'Accessoires'],
  Basketball: ['Ballons', 'Chaussures', 'Équipements terrain', 'Vêtements', 'Accessoires'],
  Natation: ['Lunettes', 'Combinaisons', 'Accessoires', 'Bonnets', 'Palmes'],
  Running: ['Chaussures', 'Vêtements', 'Montres GPS', 'Accessoires'],
  Cyclisme: ['Vélos', 'Casques', 'Vêtements', 'Accessoires']
};

// Icônes SVG
const Icons = {
  Package: () => <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>,
  DollarSign: () => <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  Tag: () => <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>,
  Grid: () => <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
  Layers: () => <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>,
  Check: () => <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
  Description: () => <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
  Inventory: () => <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>,
  Upload: () => <svg className="w-6 h-6 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>,
  Image: () => <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
  X: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
};

export default function AddProduct() {
  const [formData, setFormData] = useState({
    category: 'Musculation',
    subCategory: categories.Musculation[0],
    productName: '',
    description: '',
    price: '',
    compareAtPrice: '',
    saleEndsAt: '',
    stock: '',
    bestseller: false
  });
  const [loading, setLoading] = useState(false);
  const [characterCount, setCharacterCount] = useState(0);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    if (field === 'description') {
      setCharacterCount(value.length);
    }
  };

  // Gestion de l'upload d'images
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + uploadedImages.length > 5) {
      toast.warning('Maximum 5 images autorisées');
      return;
    }

    // Vérifier la taille des fichiers
    const oversizedFiles = files.filter(file => file.size > 10 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      toast.error('Certains fichiers dépassent 10MB');
      return;
    }

    // Prévisualisation
    const newPreviews = files.map(file => ({
      url: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
      file: file
    }));

    setImagePreviews(prev => [...prev, ...newPreviews]);
    setUploadedImages(prev => [...prev, ...files]);
  };

  const removeImage = (index) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const validateForm = () => {
    if (!formData.productName.trim()) {
      toast.error('Le nom du produit est obligatoire');
      return false;
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error('Le prix doit être supérieur à 0');
      return false;
    }

    if (formData.description.length > 1000) {
      toast.error('La description ne doit pas dépasser 1000 caractères');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setUploadProgress(0);

    try {
      console.log('🚀 Début création produit...');
      
      // 1. Préparer FormData pour l'envoi
      const productFormData = new FormData();
      
      // Ajouter les données texte
      productFormData.append('name', formData.productName.trim());
      productFormData.append('description', formData.description.trim());
      productFormData.append('price', parseFloat(formData.price));
      productFormData.append('category', formData.category);
      productFormData.append('subcategory', formData.subCategory);
      productFormData.append('stock', formData.stock ? parseInt(formData.stock) : 0);
      productFormData.append('isFeatured', formData.bestseller);
      if (formData.compareAtPrice) productFormData.append('compareAtPrice', parseFloat(formData.compareAtPrice));
      if (formData.saleEndsAt) productFormData.append('saleEndsAt', formData.saleEndsAt);
      
      // Ajouter les images si présentes
      if (uploadedImages.length > 0) {
        uploadedImages.forEach((file) => {
          productFormData.append('productImages', file);
        });
        console.log(`📤 ${uploadedImages.length} images à uploader`);
        setUploadProgress(50);
      }

      // 2. Envoyer la requête pour créer le produit
      console.log('📤 Envoi au serveur...');
      
      const response = await api.post('/products', productFormData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const data = response.data;
      console.log('✅ Réponse API:', data);

      if (data.success) {
        setUploadProgress(100);
        
        toast.success(`🎉 Produit "${data.product.name}" créé avec succès !`, {
          position: "top-right",
          autoClose: 5000
        });
        
        // Réinitialiser le formulaire
        setFormData({
          category: 'Musculation',
          subCategory: categories.Musculation[0],
          productName: '',
          description: '',
          price: '',
          compareAtPrice: '',
          saleEndsAt: '',
          stock: '',
          bestseller: false
        });
        setCharacterCount(0);
        
        // Libérer les URLs des prévisualisations
        imagePreviews.forEach(preview => {
          URL.revokeObjectURL(preview.url);
        });
        
        setUploadedImages([]);
        setImagePreviews([]);
        
      } else {
        throw new Error(data.error || 'Erreur lors de la création du produit');
      }
      
    } catch (error) {
      console.error('❌ ERREUR COMPLÈTE:', error);

      let errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
      if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Impossible de contacter le serveur. Vérifiez que le backend est démarré sur http://localhost:5001';
      } else if (error.response?.status === 403) {
        errorMessage = "Accès refusé : vous n'êtes pas autorisé à créer un produit.";
      }

      toast.error(`❌ ${errorMessage}`, {
        position: "top-right",
        autoClose: 7000
      });
    } finally {
      setLoading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  return (
    <>
      <ToastContainer 
        position="top-right"
        theme="dark"
        autoClose={5000}
      />

      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-950">

        <div className="ml-64 lg:ml-72 p-4 md:p-6">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <Icons.Package />
                Ajouter un Nouveau Produit
              </h1>
              <p className="text-gray-400 text-lg">Le produit sera visible immédiatement dans la boutique</p>
            </div>

            <div className="lg:col-span-2">
              <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-gray-700/50 rounded-2xl shadow-2xl p-6">
                <div className="mb-8">
                  <h2 className="text-2xl font-semibold text-white mb-4 flex items-center gap-2">
                    <Icons.Tag />
                    Informations du Produit
                  </h2>
                  <div className="h-1 w-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  {/* Nom et Prix */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-white/90 font-medium">
                        <Icons.Package />
                        Nom du produit *
                      </label>
                      <input 
                        type="text" 
                        required 
                        value={formData.productName} 
                        onChange={(e) => handleInputChange('productName', e.target.value)}
                        placeholder="Ex: Haltères 10kg Professionnelles"
                        className="w-full px-5 py-3 rounded-xl bg-gray-900/60 border border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-none transition-all disabled:opacity-50"
                        disabled={loading}
                        maxLength={100}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-white/90 font-medium">
                        <Icons.DollarSign />
                        Prix (DT) *
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 font-bold">DT</span>
                        <input 
                          type="number" 
                          required 
                          value={formData.price} 
                          onChange={(e) => handleInputChange('price', e.target.value)}
                          placeholder="299.99"
                          step="0.01"
                          min="0.01"
                          className="w-full pl-12 pr-5 py-3 rounded-xl bg-gray-900/60 border border-gray-600 text-white placeholder-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-500/30 focus:outline-none transition-all disabled:opacity-50"
                          disabled={loading}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Vente flash (optionnel) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-white/90 font-medium">
                        <Icons.DollarSign />
                        Prix barré / avant réduction (DT)
                      </label>
                      <input
                        type="number"
                        value={formData.compareAtPrice}
                        onChange={(e) => handleInputChange('compareAtPrice', e.target.value)}
                        placeholder="Laisser vide si pas de promotion"
                        step="0.01"
                        min="0"
                        className="w-full px-5 py-3 rounded-xl bg-gray-900/60 border border-gray-600 text-white placeholder-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/30 focus:outline-none transition-all disabled:opacity-50"
                        disabled={loading}
                      />
                      <p className="text-xs text-gray-500">Doit être supérieur au prix pour afficher le produit dans "Promotions"</p>
                    </div>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-white/90 font-medium">
                        Fin de la vente flash
                      </label>
                      <input
                        type="datetime-local"
                        value={formData.saleEndsAt}
                        onChange={(e) => handleInputChange('saleEndsAt', e.target.value)}
                        className="w-full px-5 py-3 rounded-xl bg-gray-900/60 border border-gray-600 text-white focus:border-red-500 focus:ring-2 focus:ring-red-500/30 focus:outline-none transition-all disabled:opacity-50"
                        disabled={loading}
                      />
                      <p className="text-xs text-gray-500">Optionnel : affiche un compte à rebours, sinon promo permanente</p>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-white/90 font-medium">
                      <Icons.Description />
                      Description détaillée
                    </label>
                    <textarea 
                      rows={5} 
                      value={formData.description} 
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Décrivez votre produit en détail..."
                      className="w-full px-5 py-3 rounded-xl bg-gray-900/60 border border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 focus:outline-none resize-none transition-all disabled:opacity-50"
                      disabled={loading}
                      maxLength={1000}
                    />
                    <div className="flex justify-between text-sm">
                      <span className={`${characterCount > 900 ? 'text-red-400' : 'text-gray-400'}`}>
                        {characterCount}/1000 caractères
                      </span>
                    </div>
                  </div>

                  {/* Catégories et Stock */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-white/90 font-medium">
                        <Icons.Grid />
                        Catégorie *
                      </label>
                      <select 
                        value={formData.category} 
                        onChange={(e) => { 
                          handleInputChange('category', e.target.value); 
                          handleInputChange('subCategory', categories[e.target.value][0]); 
                        }}
                        className="w-full px-5 py-3 rounded-xl bg-gray-900/60 border border-gray-600 text-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30 focus:outline-none transition-all disabled:opacity-50"
                        disabled={loading}
                      >
                        {Object.keys(categories).map(cat => (
                          <option key={cat} value={cat} className="bg-gray-800">{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-white/90 font-medium">
                        <Icons.Layers />
                        Sous-catégorie *
                      </label>
                      <select 
                        value={formData.subCategory} 
                        onChange={(e) => handleInputChange('subCategory', e.target.value)}
                        className="w-full px-5 py-3 rounded-xl bg-gray-900/60 border border-gray-600 text-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/30 focus:outline-none transition-all disabled:opacity-50"
                        disabled={loading}
                      >
                        {categories[formData.category].map(sub => (
                          <option key={sub} value={sub} className="bg-gray-800">{sub}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-white/90 font-medium">
                        <Icons.Inventory />
                        Stock (quantité)
                      </label>
                      <input 
                        type="number" 
                        value={formData.stock} 
                        onChange={(e) => handleInputChange('stock', e.target.value)}
                        placeholder="100"
                        min="0"
                        className="w-full px-5 py-3 rounded-xl bg-gray-900/60 border border-gray-600 text-white placeholder-gray-400 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/30 focus:outline-none transition-all disabled:opacity-50"
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* SECTION UPLOAD D'IMAGES */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-700 pb-3">
                      <label className="flex items-center gap-3 text-white/90 font-medium text-xl">
                        <div className="p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg">
                          <Icons.Image />
                        </div>
                        <span>Images du Produit</span>
                      </label>
                      <span className="text-gray-400 text-sm">
                        {uploadedImages.length}/5 images
                      </span>
                    </div>

                    {/* Zone de drag & drop */}
                    <div 
                      className="relative border-3 border-dashed border-gray-600 rounded-2xl p-10 text-center hover:border-purple-500 transition-all duration-300 bg-gradient-to-br from-gray-900/50 to-black/30 cursor-pointer group"
                      onClick={triggerFileInput}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.add('border-purple-500', 'bg-gray-800/50', 'scale-[1.01]');
                      }}
                      onDragLeave={(e) => {
                        e.currentTarget.classList.remove('border-purple-500', 'bg-gray-800/50', 'scale-[1.01]');
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.remove('border-purple-500', 'bg-gray-800/50', 'scale-[1.01]');
                        const files = Array.from(e.dataTransfer.files);
                        handleImageUpload({ target: { files } });
                      }}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        multiple
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={loading}
                      />
                      
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      
                      <div className="relative z-10 flex flex-col items-center justify-center">
                        <div className="p-4 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                          <Icons.Upload />
                        </div>
                        
                        <p className="text-white text-xl font-medium mb-2">
                          {uploadedImages.length === 0 ? 'Ajoutez vos images' : 'Ajouter plus d\'images'}
                        </p>
                        
                        <p className="text-gray-400 text-sm mb-1">
                          Glissez-déposez vos images ici
                        </p>
                        <p className="text-gray-500 text-sm">
                          ou cliquez pour sélectionner
                        </p>
                      </div>
                    </div>

                    {/* Barre de progression */}
                    {uploadProgress > 0 && (
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-300">Upload en cours...</span>
                          <span className="text-gray-300 font-medium">{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Prévisualisation des images */}
                    {imagePreviews.length > 0 && (
                      <div className="mt-8">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                            Prévisualisation
                            <span className="text-purple-400">({imagePreviews.length} image{imagePreviews.length > 1 ? 's' : ''})</span>
                          </h3>
                          
                          <button
                            type="button"
                            onClick={() => {
                              setUploadedImages([]);
                              setImagePreviews([]);
                              imagePreviews.forEach(preview => {
                                URL.revokeObjectURL(preview.url);
                              });
                              toast.info('Toutes les images ont été supprimées');
                            }}
                            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg text-sm transition flex items-center gap-2 border border-red-500/30"
                          >
                            <Icons.X />
                            Tout effacer
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
                          {imagePreviews.map((preview, index) => (
                            <div key={index} className="relative group animate-fadeIn">
                              {/* Carte image */}
                              <div className="relative aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-gray-800 to-black border-2 border-gray-700 group-hover:border-purple-500 transition-all duration-300">
                                <img 
                                  src={preview.url} 
                                  alt={`Preview ${index + 1}`}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                
                                {/* Overlay au survol */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end p-4">
                                  <p className="text-white text-xs text-center font-medium truncate w-full mb-1">
                                    {preview.name}
                                  </p>
                                  <p className="text-gray-300 text-xs">
                                    {(preview.size / 1024 / 1024).toFixed(2)} MB
                                  </p>
                                </div>
                              </div>
                              
                              {/* Bouton supprimer */}
                              <button
                                type="button"
                                onClick={() => {
                                  removeImage(index);
                                  URL.revokeObjectURL(preview.url);
                                  toast.info('Image supprimée');
                                }}
                                className="absolute -top-2 -right-2 bg-gradient-to-br from-red-500 to-red-600 text-white rounded-full w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 shadow-lg shadow-red-500/30"
                              >
                                <Icons.X />
                              </button>
                              
                              {/* Numéro */}
                              <div className="absolute -top-2 -left-2 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold shadow-lg">
                                {index + 1}
                              </div>
                            </div>
                          ))}
                          
                          {/* Carte pour ajouter plus d'images */}
                          {imagePreviews.length < 5 && (
                            <div 
                              className="aspect-square rounded-xl border-2 border-dashed border-gray-600 hover:border-purple-500 transition-all duration-300 flex flex-col items-center justify-center cursor-pointer bg-gradient-to-br from-gray-900/30 to-black/30 group"
                              onClick={triggerFileInput}
                            >
                              <div className="p-3 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full mb-3 group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                              </div>
                              <p className="text-gray-400 text-sm">Ajouter</p>
                              <p className="text-gray-500 text-xs">({5 - imagePreviews.length} restant{5 - imagePreviews.length > 1 ? 's' : ''})</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bestseller Toggle */}
                  <div className="flex items-center justify-between p-5 bg-gradient-to-r from-gray-900/50 to-gray-800/30 rounded-xl border border-gray-700">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg">
                        <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                      </div>
                      <div>
                        <label className="text-xl font-bold text-white block">Produit Vedette</label>
                        <p className="text-gray-400 text-sm">Mettre ce produit en avant sur la page d'accueil</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={formData.bestseller} 
                        onChange={(e) => handleInputChange('bestseller', e.target.checked)}
                        className="sr-only peer"
                        disabled={loading}
                      />
                      <div className="w-16 h-8 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-1 after:left-[6px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r from-purple-600 to-pink-600"></div>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-8">
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="w-full py-5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white text-xl font-bold rounded-2xl hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 transform hover:scale-[1.02] transition-all duration-300 shadow-2xl shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group relative overflow-hidden"
                    >
                      {/* Effet de fond animé */}
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-blue-500/10 group-hover:via-purple-500/10 group-hover:to-pink-500/10 transition-all duration-500"></div>
                      
                      {/* Effet de chargement */}
                      {loading && (
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-700/20 via-purple-700/20 to-pink-700/20 animate-pulse"></div>
                      )}
                      
                      {loading ? (
                        <>
                          <div className="relative z-10 w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span className="relative z-10">
                            {uploadProgress > 0 ? `Upload ${uploadProgress}%...` : 'Création en cours...'}
                          </span>
                        </>
                      ) : (
                        <>
                          <Icons.Check className="relative z-10" />
                          <span className="relative z-10">
                            PUBLIER LE PRODUIT
                            {uploadedImages.length > 0 && ` (${uploadedImages.length} image${uploadedImages.length > 1 ? 's' : ''})`}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </>
  );
}