import { useState } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, Smartphone, Wallet, Building, DollarSign, Gift } from 'lucide-react'

const PaymentMethodSelector = ({
  selectedMethod,
  paymentDetails,
  onMethodChange,
  onDetailsChange,
  customerInfo,
  onCustomerInfoChange,
  couponCode,
  onCouponChange,
}) => {
  const [showPaymentForm, setShowPaymentForm] = useState(false)

  const paymentMethods = [
    {
      id: 'credit_card',
      name: 'Credit Card',
      description: 'Visa, MasterCard, American Express',
      icon: <CreditCard className="w-6 h-6" />,
      color: 'bg-blue-600',
    },
    {
      id: 'debit_card',
      name: 'Debit Card',
      description: 'Bank debit cards',
      icon: <CreditCard className="w-6 h-6" />,
      color: 'bg-green-600',
    },
    {
      id: 'upi',
      name: 'UPI',
      description: 'PhonePe, Google Pay, Paytm',
      icon: <Smartphone className="w-6 h-6" />,
      color: 'bg-purple-600',
    },
    {
      id: 'google_pay',
      name: 'Google Pay',
      description: 'Pay with Google Pay',
      icon: <Smartphone className="w-6 h-6" />,
      color: 'bg-red-600',
    },
    {
      id: 'apple_pay',
      name: 'Apple Pay',
      description: 'Pay with Apple Pay',
      icon: <Smartphone className="w-6 h-6" />,
      color: 'bg-gray-800',
    },
    {
      id: 'paypal',
      name: 'PayPal',
      description: 'Pay with PayPal account',
      icon: <Wallet className="w-6 h-6" />,
      color: 'bg-blue-500',
    },
    {
      id: 'net_banking',
      name: 'Net Banking',
      description: 'Online banking',
      icon: <Building className="w-6 h-6" />,
      color: 'bg-indigo-600',
    },
    {
      id: 'wallet',
      name: 'Digital Wallet',
      description: 'Paytm, Amazon Pay, etc.',
      icon: <Wallet className="w-6 h-6" />,
      color: 'bg-orange-600',
    },
  ]

  const handleMethodSelect = (methodId) => {
    onMethodChange(methodId)
    setShowPaymentForm(['credit_card', 'debit_card', 'upi', 'net_banking'].includes(methodId))
  }

  const renderPaymentForm = () => {
    switch (selectedMethod) {
      case 'credit_card':
      case 'debit_card':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Card Number
                </label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={paymentDetails.cardNumber || ''}
                  onChange={(e) => onDetailsChange({ ...paymentDetails, cardNumber: e.target.value })}
                  className="input"
                  maxLength={19}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Cardholder Name
                </label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={paymentDetails.cardHolder || ''}
                  onChange={(e) => onDetailsChange({ ...paymentDetails, cardHolder: e.target.value })}
                  className="input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Expiry Date
                </label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={paymentDetails.expiryDate || ''}
                  onChange={(e) => onDetailsChange({ ...paymentDetails, expiryDate: e.target.value })}
                  className="input"
                  maxLength={5}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  CVV
                </label>
                <input
                  type="password"
                  placeholder="123"
                  className="input"
                  maxLength={4}
                />
              </div>
            </div>
          </div>
        )

      case 'upi':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              UPI ID
            </label>
            <input
              type="text"
              placeholder="yourname@paytm"
              value={paymentDetails.upiId || ''}
              onChange={(e) => onDetailsChange({ ...paymentDetails, upiId: e.target.value })}
              className="input"
            />
          </div>
        )

      case 'net_banking':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Select Bank
            </label>
            <select
              value={paymentDetails.bankName || ''}
              onChange={(e) => onDetailsChange({ ...paymentDetails, bankName: e.target.value })}
              className="input"
            >
              <option value="">Choose your bank</option>
              <option value="sbi">State Bank of India</option>
              <option value="hdfc">HDFC Bank</option>
              <option value="icici">ICICI Bank</option>
              <option value="axis">Axis Bank</option>
              <option value="kotak">Kotak Mahindra Bank</option>
              <option value="pnb">Punjab National Bank</option>
            </select>
          </div>
        )

      case 'wallet':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Select Wallet
            </label>
            <select
              value={paymentDetails.walletType || ''}
              onChange={(e) => onDetailsChange({ ...paymentDetails, walletType: e.target.value })}
              className="input"
            >
              <option value="">Choose wallet</option>
              <option value="paytm">Paytm Wallet</option>
              <option value="amazon">Amazon Pay</option>
              <option value="mobikwik">MobiKwik</option>
              <option value="freecharge">FreeCharge</option>
            </select>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="space-y-8">
      {/* Customer Information */}
      <div>
        <h3 className="text-xl font-semibold text-white mb-4">Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Full Name
            </label>
            <input
              type="text"
              value={customerInfo.name}
              onChange={(e) => onCustomerInfoChange({ ...customerInfo, name: e.target.value })}
              className="input"
              placeholder="Enter your full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={customerInfo.email}
              onChange={(e) => onCustomerInfoChange({ ...customerInfo, email: e.target.value })}
              className="input"
              placeholder="Enter your email"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              value={customerInfo.phone}
              onChange={(e) => onCustomerInfoChange({ ...customerInfo, phone: e.target.value })}
              className="input"
              placeholder="Enter your phone number"
            />
          </div>
        </div>
      </div>

      {/* Payment Method Selection */}
      <div>
        <h3 className="text-xl font-semibold text-white mb-4">Choose Payment Method</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paymentMethods.map((method) => (
            <motion.button
              key={method.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleMethodSelect(method.id)}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                selectedMethod === method.id
                  ? 'border-accent bg-accent bg-opacity-20 text-white'
                  : 'border-dark-600 bg-dark-800 text-gray-300 hover:border-accent hover:bg-dark-700'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${method.color} text-white`}>
                  {method.icon}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium">{method.name}</h4>
                  <p className="text-sm text-gray-400">{method.description}</p>
                </div>
                {selectedMethod === method.id && (
                  <span className="text-accent">✓</span>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Payment Form */}
      {showPaymentForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-dark-800 rounded-xl p-6"
        >
          <h4 className="text-lg font-semibold text-white mb-4">
            Payment Details
          </h4>
          {renderPaymentForm()}
        </motion.div>
      )}

      {/* Coupon Code */}
      <div>
        <h3 className="text-xl font-semibold text-white mb-4">Promo Code</h3>
        <div className="flex space-x-3">
          <div className="flex-1">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => onCouponChange(e.target.value.toUpperCase())}
              placeholder="Enter coupon code (e.g., MOVIE50)"
              className="input"
            />
          </div>
          <button className="btn btn-secondary px-6">
            Apply
          </button>
        </div>
        
        {/* Available Coupons */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">
          {['MOVIE50', 'FIRST100', 'STUDENT20', 'WEEKEND15'].map((code) => (
            <button
              key={code}
              onClick={() => onCouponChange(code)}
              className="p-2 text-xs bg-dark-700 text-gray-300 rounded-lg hover:bg-dark-600 transition-colors"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Security Notice */}
      <div className="bg-dark-800 rounded-lg p-4 border border-green-600/20">
        <div className="flex items-center space-x-2 text-green-400 mb-2">
          <span className="text-lg">🔒</span>
          <span className="font-medium">Secure Payment</span>
        </div>
        <p className="text-sm text-gray-400">
          Your payment information is encrypted and secure. We never store your card details.
        </p>
      </div>
    </div>
  )
}

export default PaymentMethodSelector
