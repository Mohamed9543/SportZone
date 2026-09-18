import React from 'react';
import { Link } from 'react-router-dom';

const OrderConfirmation = ({ orderNumber, orderData, paymentMethod, onTrackOrder }) => {
  return (
    <div className="min-h-screen bg-black py-20">
      <div className="max-w-2xl mx-auto px-6">
        <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 p-8">
          {/* Icone de succès */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-white text-center mb-2">Commande Confirmée!</h2>
          <p className="text-gray-400 text-center mb-8">
            Votre commande a été passée avec succès
          </p>

          {/* Numéro de commande */}
          <div className="bg-blue-900/20 rounded-xl p-6 border border-blue-800 mb-6 text-center">
            <p className="text-gray-400 text-sm mb-2">Numéro de commande</p>
            <p className="text-2xl font-bold text-blue-400">{orderNumber}</p>
            <p className="text-gray-400 text-sm mt-2">Conservez ce numéro pour le suivi</p>
          </div>

          {/* Résumé de la commande */}
          <div className="bg-gray-700 rounded-xl p-6 border border-gray-600 mb-6">
            <h3 className="font-semibold text-white mb-4 text-lg">Récapitulatif</h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-400">Nom</span>
                <span className="font-medium text-white">{orderData?.firstName} {orderData?.lastName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Email</span>
                <span className="font-medium text-white">{orderData?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Téléphone</span>
                <span className="font-medium text-white">{orderData?.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Adresse</span>
                <span className="font-medium text-white">{orderData?.address}, {orderData?.city} {orderData?.zipCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Méthode de paiement</span>
                <span className="font-medium text-white">
                  {paymentMethod === 'card' ? '💳 Carte Bancaire' : '💰 Paiement à la Livraison'}
                </span>
              </div>
            </div>
          </div>

          {/* Information de livraison */}
          <div className="bg-green-900/20 rounded-xl p-6 border border-green-800 mb-8">
            <div className="flex items-start">
              <div className="text-green-400 mr-3">🚚</div>
              <div>
                <h4 className="font-semibold text-green-400 mb-1">Livraison estimée</h4>
                <p className="text-green-300">2-3 jours ouvrables</p>
                <p className="text-gray-400 text-sm mt-2">
                  Vous recevrez un SMS avec le lien de suivi dès que votre colis sera expédié
                </p>
              </div>
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="space-y-4">
            <button 
              onClick={onTrackOrder}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              Suivre ma commande →
            </button>

            <Link
              to="/shop"
              className="w-full block text-center py-4 border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition-all duration-200"
            >
              ← Continuer mes achats
            </Link>
          </div>

          {/* Contact support */}
          <div className="mt-8 pt-6 border-t border-gray-700 text-center">
            <p className="text-gray-400 text-sm">
              Des questions ? Contactez notre service client au{' '}
              <span className="text-blue-400 font-semibold">+216 XX XXX XXX</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;