import { motion } from 'framer-motion'
import { Tag, Percent, Receipt } from 'lucide-react'

const PricingCalculator = ({ pricing }) => {
  const {
    basePrice,
    typeMultiplier,
    formatMultiplier,
    timeMultiplier,
    subtotal,
    discount,
    taxes,
    total,
  } = pricing

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-dark-800 border-t border-dark-700 p-6"
    >
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
          <Receipt className="w-5 h-5" />
          <span>Price Breakdown</span>
        </h3>

        {/* Base Price */}
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-400">Base Price</span>
          <span className="text-white">₹{basePrice}</span>
        </div>

        {/* Multipliers */}
        {typeMultiplier !== 1 && (
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400">Movie Type ({typeMultiplier}x)</span>
            <span className="text-white">+{Math.round((typeMultiplier - 1) * 100)}%</span>
          </div>
        )}

        {formatMultiplier !== 1 && (
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400">Seating ({formatMultiplier}x)</span>
            <span className="text-white">+{Math.round((formatMultiplier - 1) * 100)}%</span>
          </div>
        )}

        {timeMultiplier !== 1 && (
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400">Time Slot ({timeMultiplier}x)</span>
            <span className={`${timeMultiplier > 1 ? 'text-red-400' : 'text-green-400'}`}>
              {timeMultiplier > 1 ? '+' : ''}{Math.round((timeMultiplier - 1) * 100)}%
            </span>
          </div>
        )}

        <hr className="border-dark-600" />

        {/* Subtotal */}
        <div className="flex justify-between items-center">
          <span className="text-gray-300 font-medium">Subtotal</span>
          <span className="text-white font-medium">₹{subtotal}</span>
        </div>

        {/* Discount */}
        {discount > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-green-400 flex items-center space-x-1">
              <Tag className="w-4 h-4" />
              <span>Discount</span>
            </span>
            <span className="text-green-400">-₹{discount}</span>
          </div>
        )}

        {/* Taxes */}
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-400">Taxes & Fees (18% GST)</span>
          <span className="text-white">₹{taxes}</span>
        </div>

        <hr className="border-dark-600" />

        {/* Total */}
        <div className="flex justify-between items-center text-lg font-bold">
          <span className="text-white">Total Amount</span>
          <span className="text-accent">₹{total}</span>
        </div>

        {/* Savings indicator */}
        {discount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="bg-green-600 bg-opacity-20 border border-green-600 rounded-lg p-3 text-center"
          >
            <div className="flex items-center justify-center space-x-2 text-green-400">
              <Percent className="w-4 h-4" />
              <span className="font-medium">You saved ₹{discount}!</span>
            </div>
          </motion.div>
        )}

        {/* Price per ticket */}
        <div className="text-center text-sm text-gray-400">
          Price per ticket: ₹{Math.round(total)} 
        </div>
      </div>
    </motion.div>
  )
}

export default PricingCalculator
