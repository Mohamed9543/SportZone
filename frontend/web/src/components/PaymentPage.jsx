import React, { useState } from 'react';
import PaymentForm from './PaymentForm';

const PaymentPage = ({ onNext, onBack }) => {
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: ''
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    if (!formData.cardNumber.trim() || formData.cardNumber.replace(/\s/g, '').length !== 16) {
      newErrors.cardNumber = 'Numéro de carte invalide (16 chiffres requis)';
    }
    if (!formData.cardHolder.trim()) newErrors.cardHolder = 'Le nom est requis';
    if (!formData.expiryDate.trim() || !formData.expiryDate.includes('/')) {
      newErrors.expiryDate = 'Date d\'expiration invalide (MM/AA)';
    }
    if (!formData.cvv.trim() || formData.cvv.length !== 3) {
      newErrors.cvv = 'CVV invalide (3 chiffres requis)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onNext(formData);
    }
  };

  return (
    <div className="min-h-screen bg-black py-20">
      <div className="max-w-2xl mx-auto px-6">
        <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 p-8">
          <h2 className="text-3xl font-bold text-white mb-2">Paiement Sécurisé</h2>
          <p className="text-gray-400 mb-8">Saisissez vos informations de carte bancaire</p>
          
          <form onSubmit={handleSubmit}>
            <PaymentForm 
              formData={formData}
              onChange={setFormData}
              errors={errors}
            />
            
            <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-700">
              <button 
                type="button"
                onClick={onBack}
                className="px-8 py-4 border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition-all duration-200"
              >
                ← Retour
              </button>
              <button 
                type="submit"
                className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Payer Maintenant →
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;