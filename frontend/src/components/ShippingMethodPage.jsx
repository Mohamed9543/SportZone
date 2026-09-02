import React, { useState, useEffect } from 'react';
import { Truck, Zap, Store, MapPin } from 'lucide-react';
import { fetchStores } from '../services/stores';

const METHODS = [
  { id: 'standard', title: 'Livraison standard', description: '24-48h à Tunis, 3-5 jours ailleurs', price: 10, icon: <Truck className="w-6 h-6" />, color: 'from-blue-500 to-cyan-600' },
  { id: 'express', title: 'Livraison express', description: 'Sous 24h, partout en Tunisie', price: 25, icon: <Zap className="w-6 h-6" />, color: 'from-orange-500 to-red-600' },
  { id: 'pickup', title: 'Retrait en magasin (Click & Collect)', description: 'Gratuit, disponible sous 2h', price: 0, icon: <Store className="w-6 h-6" />, color: 'from-green-500 to-teal-600' },
];

const ShippingMethodPage = ({ subtotal, onNext, onBack }) => {
  const [selected, setSelected] = useState('standard');
  const [stores, setStores] = useState([]);
  const [selectedStore, setSelectedStore] = useState('');
  const [storesLoading, setStoresLoading] = useState(false);
  const [error, setError] = useState('');

  const freeShipping = subtotal > 100;

  useEffect(() => {
    if (selected === 'pickup' && stores.length === 0) {
      setStoresLoading(true);
      fetchStores()
        .then((data) => setStores(data || []))
        .catch(() => setStores([]))
        .finally(() => setStoresLoading(false));
    }
  }, [selected, stores.length]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selected === 'pickup' && !selectedStore) {
      setError('Veuillez choisir un magasin pour le retrait');
      return;
    }
    setError('');
    onNext(selected, selected === 'pickup' ? selectedStore : undefined);
  };

  return (
    <div className="min-h-screen bg-black py-20">
      <div className="max-w-2xl mx-auto px-6">
        <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 p-8">
          <h2 className="text-3xl font-bold text-white mb-2">Mode de livraison</h2>
          <p className="text-gray-400 mb-8">Choisissez comment vous souhaitez recevoir votre commande</p>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4 mb-8">
              {METHODS.map((method) => (
                <div
                  key={method.id}
                  onClick={() => { setSelected(method.id); setError(''); }}
                  className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                    selected === method.id ? 'border-blue-500 bg-gray-900/70' : 'border-gray-700 bg-gray-900/50 hover:bg-gray-800'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${method.color} text-white`}>{method.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-bold text-white text-lg">{method.title}</h3>
                      <p className="text-gray-400 text-sm">{method.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-white">
                        {method.id === 'standard' && freeShipping ? 'Gratuite' : method.price === 0 ? 'Gratuit' : `${method.price} DT`}
                      </p>
                    </div>
                  </div>

                  {method.id === 'pickup' && selected === 'pickup' && (
                    <div className="mt-4 pt-4 border-t border-gray-700" onClick={(e) => e.stopPropagation()}>
                      {storesLoading ? (
                        <p className="text-gray-400 text-sm">Chargement des magasins...</p>
                      ) : stores.length === 0 ? (
                        <p className="text-yellow-400 text-sm">Aucun magasin disponible pour le retrait actuellement.</p>
                      ) : (
                        <div className="space-y-2">
                          {stores.map((store) => (
                            <label
                              key={store._id}
                              className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer border transition ${
                                selectedStore === store._id ? 'border-green-500 bg-green-500/10' : 'border-gray-700 hover:bg-gray-800'
                              }`}
                            >
                              <input
                                type="radio"
                                name="pickupStore"
                                value={store._id}
                                checked={selectedStore === store._id}
                                onChange={() => setSelectedStore(store._id)}
                                className="mt-1"
                              />
                              <div>
                                <p className="text-white font-medium text-sm">{store.name}</p>
                                <p className="text-gray-400 text-xs flex items-center gap-1 mt-1">
                                  <MapPin size={12} /> {store.address?.street}, {store.address?.city}
                                </p>
                                <p className="text-gray-500 text-xs mt-0.5">{store.openingHours}</p>
                              </div>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {error && <p role="alert" className="text-red-400 text-sm mb-4">{error}</p>}

            <div className="flex justify-between items-center pt-6 border-t border-gray-700">
              <button type="button" onClick={onBack} className="px-8 py-4 border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition-all duration-200">
                ← Retour
              </button>
              <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl">
                Continuer vers Paiement →
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ShippingMethodPage;
