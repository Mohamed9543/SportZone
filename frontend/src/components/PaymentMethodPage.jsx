import React, { useState } from 'react';
import { CreditCard, Truck, Lock, Shield } from 'lucide-react';

const PaymentMethodPage = ({ onNext, onBack, isSubmitting }) => {
  const [selectedMethod, setSelectedMethod] = useState('');

  const paymentMethods = [
    {
      id: 'card',
      title: 'Carte Bancaire',
      description: 'Paiement sécurisé par carte Visa/Mastercard',
      icon: <CreditCard className="w-6 h-6" />,
      color: 'from-blue-500 to-purple-600'
    },
    {
      id: 'cash',
      title: 'Paiement à la Livraison',
      description: 'Payez en espèces lorsque vous recevez votre colis',
      icon: <Truck className="w-6 h-6" />,
      color: 'from-green-500 to-teal-600'
    }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedMethod) {
      onNext(selectedMethod);
    }
  };

  return (
    <div className="min-h-screen bg-black py-20">
      <div className="max-w-2xl mx-auto px-6">
        <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 p-8">
          <h2 className="text-3xl font-bold text-white mb-2">Méthode de Paiement</h2>
          <p className="text-gray-400 mb-8">Choisissez comment vous souhaitez payer</p>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4 mb-8">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                    selectedMethod === method.id
                      ? `border-blue-500 bg-gradient-to-r ${method.color}/20`
                      : 'border-gray-700 bg-gray-900/50 hover:bg-gray-800'
                  }`}
                  onClick={() => setSelectedMethod(method.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${method.color} text-white`}>
                      {method.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-white text-lg">{method.title}</h3>
                      <p className="text-gray-400 text-sm">{method.description}</p>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedMethod === method.id
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-600'
                    }`}>
                      {selectedMethod === method.id && (
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Sécurité */}
            <div className="bg-blue-900/20 rounded-xl p-6 border border-blue-800 mb-8">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-blue-500/20 text-blue-400">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-blue-400 mb-1">Paiement Sécurisé</h4>
                  <p className="text-gray-400 text-sm">
                    Vos informations de paiement sont cryptées et protégées
                  </p>
                </div>
              </div>
            </div>

            {/* Boutons */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-700">
              <button
                type="button"
                onClick={onBack}
                className="px-8 py-4 border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition-all duration-200"
                disabled={isSubmitting}
              >
                ← Retour aux Informations
              </button>
              <button
                type="submit"
                disabled={!selectedMethod || isSubmitting}
                className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform ${
                  selectedMethod && !isSubmitting
                    ? 'bg-blue-500 hover:bg-blue-600 text-white hover:scale-105 shadow-lg hover:shadow-xl'
                    : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? 'Traitement...' : selectedMethod === 'card' ? 'Payer maintenant →' : 'Confirmer la commande →'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodPage;