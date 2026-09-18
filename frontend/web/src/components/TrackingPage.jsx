import React, { useState, useEffect } from 'react';
import DeliveryTracker from './DeliveryTracker';

const TrackingPage = ({ orderData, paymentMethod }) => {
  const [progress, setProgress] = useState(0);
  const [currentStatus, setCurrentStatus] = useState('processing');

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + 25;
        if (newProgress >= 100) {
          setCurrentStatus('delivered');
          clearInterval(timer);
          return 100;
        } else if (newProgress >= 75) {
          setCurrentStatus('shipped');
        } else if (newProgress >= 50) {
          setCurrentStatus('preparing');
        } else if (newProgress >= 25) {
          setCurrentStatus('confirmed');
        }
        return newProgress;
      });
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-black py-20">
      <div className="max-w-6xl mx-auto px-6">
        <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 p-8">
          <h2 className="text-3xl font-bold text-white mb-2">Commande Confirmée!</h2>
          <p className="text-gray-400 mb-8">Votre commande a été passée avec succès</p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <DeliveryTracker progress={progress} currentStatus={currentStatus} />
            </div>
            
            <div className="space-y-6">
              <div className="bg-gray-700 rounded-xl p-6 border border-gray-600">
                <h3 className="font-semibold text-white mb-4">Résumé de la commande</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-400">Nom</p>
                    <p className="font-medium text-white">{orderData?.firstName} {orderData?.lastName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Téléphone</p>
                    <p className="font-medium text-white">{orderData?.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Adresse</p>
                    <p className="font-medium text-white">{orderData?.address}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Méthode de paiement</p>
                    <p className="font-medium text-white">
                      {paymentMethod === 'card' ? '💳 Carte Bancaire' : '💰 Paiement à la Livraison'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-green-900/20 rounded-xl p-6 border border-green-800">
                <h3 className="font-semibold text-green-400 mb-2">Livraison estimée</h3>
                <p className="text-green-300">2-3 jours ouvrables</p>
              </div>

              <button 
                onClick={() => window.location.href = '/'}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Nouvelle Commande
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackingPage;