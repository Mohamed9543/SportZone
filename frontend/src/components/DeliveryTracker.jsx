import React from 'react';

const DeliveryTracker = ({ progress, currentStatus }) => {
  const statusSteps = [
    { id: 'pending', label: 'Commande passée', description: 'Votre commande a été enregistrée' },
    { id: 'confirmed', label: 'Confirmée', description: 'Commande confirmée et en préparation' },
    { id: 'processing', label: 'En préparation', description: 'Votre colis est en cours de préparation' },
    { id: 'shipped', label: 'Expédiée', description: 'Votre colis a été expédié' },
    { id: 'out_for_delivery', label: 'En livraison', description: 'Votre colis arrive bientôt' },
    { id: 'delivered', label: 'Livrée', description: 'Commande livrée avec succès' }
  ];

  const currentIndex = statusSteps.findIndex(step => step.id === currentStatus);

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-semibold text-white mb-4">Progression de livraison</h3>
        <div className="bg-gray-700 rounded-full h-3">
          <div 
            className="bg-blue-500 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className="text-right text-sm text-gray-400 mt-2">{progress}% complété</p>
      </div>

      <div className="space-y-6">
        {statusSteps.map((step, index) => (
          <div key={step.id} className="flex items-start space-x-4">
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 ${
              index <= currentIndex 
                ? 'bg-blue-500 border-blue-500 text-white' 
                : 'bg-gray-700 border-gray-600 text-gray-400'
            }`}>
              {index <= currentIndex ? '✓' : index + 1}
            </div>
            <div className={`flex-1 pb-6 ${
              index < statusSteps.length - 1 ? 'border-l-2' : ''
            } ${index <= currentIndex ? 'border-blue-500' : 'border-gray-600'}`}>
              <div className="ml-4">
                <p className={`font-semibold text-lg ${
                  index <= currentIndex ? 'text-blue-400' : 'text-gray-400'
                }`}>
                  {step.label}
                </p>
                <p className="text-gray-400 mt-1">{step.description}</p>
                {index === currentIndex && (
                  <p className="text-blue-300 text-sm mt-2">● En cours</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Informations supplémentaires */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <div className="bg-gray-700 rounded-xl p-4 text-center">
          <div className="text-2xl mb-2">🚚</div>
          <p className="text-white font-medium">Livraison Express</p>
          <p className="text-gray-400 text-sm">24-48h</p>
        </div>
        <div className="bg-gray-700 rounded-xl p-4 text-center">
          <div className="text-2xl mb-2">📞</div>
          <p className="text-white font-medium">Support</p>
          <p className="text-gray-400 text-sm">24h/24</p>
        </div>
        <div className="bg-gray-700 rounded-xl p-4 text-center">
          <div className="text-2xl mb-2">📍</div>
          <p className="text-white font-medium">Suivi en temps réel</p>
          <p className="text-gray-400 text-sm">Disponible</p>
        </div>
      </div>
    </div>
  );
};

export default DeliveryTracker;