import React from 'react';

const FIELD_LABELS = {
  firstName: 'Prénom',
  lastName: 'Nom',
  email: 'Email',
  phone: 'Téléphone',
  address: 'Adresse',
  city: 'Ville',
  zipCode: 'Code Postal',
};

const CheckoutForm = ({ formData, onChange, errors = {} }) => {
  const handleInputChange = (e) => {
    onChange({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const fieldProps = (name) => ({
    id: `checkout-${name}`,
    name,
    value: formData[name],
    onChange: handleInputChange,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `checkout-${name}-error` : undefined,
    className: `w-full px-4 py-3 bg-gray-700 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-white placeholder-gray-400 ${
      errors[name] ? 'border-red-500' : 'border-gray-600'
    }`,
  });

  const FieldError = ({ name }) =>
    errors[name] ? (
      <p id={`checkout-${name}-error`} role="alert" className="text-red-400 text-sm mt-1">
        {errors[name]}
      </p>
    ) : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="checkout-firstName" className="block text-sm font-medium text-gray-300 mb-2">
            {FIELD_LABELS.firstName} *
          </label>
          <input type="text" {...fieldProps('firstName')} placeholder="Votre prénom" />
          <FieldError name="firstName" />
        </div>

        <div>
          <label htmlFor="checkout-lastName" className="block text-sm font-medium text-gray-300 mb-2">
            {FIELD_LABELS.lastName} *
          </label>
          <input type="text" {...fieldProps('lastName')} placeholder="Votre nom" />
          <FieldError name="lastName" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="checkout-email" className="block text-sm font-medium text-gray-300 mb-2">
            {FIELD_LABELS.email} *
          </label>
          <input type="email" {...fieldProps('email')} placeholder="votre@email.com" />
          <FieldError name="email" />
        </div>

        <div>
          <label htmlFor="checkout-phone" className="block text-sm font-medium text-gray-300 mb-2">
            {FIELD_LABELS.phone} *
          </label>
          <input type="tel" {...fieldProps('phone')} placeholder="+216 XX XXX XXX" />
          <FieldError name="phone" />
        </div>
      </div>

      <div>
        <label htmlFor="checkout-address" className="block text-sm font-medium text-gray-300 mb-2">
          {FIELD_LABELS.address} *
        </label>
        <textarea rows="3" {...fieldProps('address')} placeholder="Votre adresse complète" />
        <FieldError name="address" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="checkout-city" className="block text-sm font-medium text-gray-300 mb-2">
            {FIELD_LABELS.city} *
          </label>
          <input type="text" {...fieldProps('city')} placeholder="Votre ville" />
          <FieldError name="city" />
        </div>

        <div>
          <label htmlFor="checkout-zipCode" className="block text-sm font-medium text-gray-300 mb-2">
            {FIELD_LABELS.zipCode} *
          </label>
          <input type="text" {...fieldProps('zipCode')} placeholder="XXXX" />
          <FieldError name="zipCode" />
        </div>
      </div>
    </div>
  );
};

export default CheckoutForm;
