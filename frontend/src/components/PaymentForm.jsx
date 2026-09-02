import React from 'react';

const PaymentForm = ({ formData, onChange, errors = {} }) => {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let formattedValue = value;

    // Formater le numéro de carte avec des espaces tous les 4 chiffres
    if (name === 'cardNumber') {
      formattedValue = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
    }

    onChange({
      ...formData,
      [name]: formattedValue
    });
  };

  const fieldProps = (name) => ({
    id: `payment-${name}`,
    name,
    value: formData[name],
    onChange: handleInputChange,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `payment-${name}-error` : undefined,
    className: `w-full px-4 py-3 bg-gray-700 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-white placeholder-gray-400 ${
      errors[name] ? 'border-red-500' : 'border-gray-600'
    }`,
  });

  const FieldError = ({ name }) =>
    errors[name] ? (
      <p id={`payment-${name}-error`} role="alert" className="text-red-400 text-sm mt-1">
        {errors[name]}
      </p>
    ) : null;

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="payment-cardNumber" className="block text-sm font-medium text-gray-300 mb-2">
          Numéro de carte *
        </label>
        <input type="text" inputMode="numeric" autoComplete="cc-number" maxLength="19" {...fieldProps('cardNumber')} placeholder="1234 5678 9012 3456" />
        <FieldError name="cardNumber" />
      </div>

      <div>
        <label htmlFor="payment-cardHolder" className="block text-sm font-medium text-gray-300 mb-2">
          Nom sur la carte *
        </label>
        <input type="text" autoComplete="cc-name" {...fieldProps('cardHolder')} placeholder="JOHN DOE" />
        <FieldError name="cardHolder" />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label htmlFor="payment-expiryDate" className="block text-sm font-medium text-gray-300 mb-2">
            Date d'expiration *
          </label>
          <input type="text" inputMode="numeric" autoComplete="cc-exp" maxLength="5" {...fieldProps('expiryDate')} placeholder="MM/AA" />
          <FieldError name="expiryDate" />
        </div>

        <div>
          <label htmlFor="payment-cvv" className="block text-sm font-medium text-gray-300 mb-2">
            CVV *
          </label>
          <input type="text" inputMode="numeric" autoComplete="cc-csc" maxLength="3" {...fieldProps('cvv')} placeholder="123" />
          <FieldError name="cvv" />
        </div>
      </div>

      <div className="bg-blue-900/20 rounded-xl p-4 border border-blue-800">
        <div className="flex items-center space-x-2">
          <div className="text-blue-400" aria-hidden="true">🔒</div>
          <div>
            <p className="text-sm text-blue-300 font-medium">Paiement 100% sécurisé</p>
            <p className="text-xs text-gray-400">Vos données sont chiffrées et protégées</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentForm;
