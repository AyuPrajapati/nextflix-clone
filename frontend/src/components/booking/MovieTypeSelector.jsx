import { motion } from 'framer-motion'

const MovieTypeSelector = ({ 
  movieTypes, 
  movieFormats, 
  selectedType, 
  selectedFormat, 
  onTypeChange, 
  onFormatChange 
}) => {
  return (
    <div className="space-y-8">
      {/* Movie Type Selection */}
      <div>
        <h3 className="text-xl font-semibold text-white mb-4">Choose Movie Experience</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {movieTypes.map((type) => (
            <motion.button
              key={type.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onTypeChange(type.id)}
              className={`p-6 rounded-xl border-2 text-left transition-all ${
                selectedType === type.id
                  ? 'border-accent bg-accent bg-opacity-20 text-white'
                  : 'border-dark-600 bg-dark-800 text-gray-300 hover:border-accent hover:bg-dark-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl">{type.icon}</span>
                <span className="text-sm font-medium text-accent">
                  +{Math.round((type.multiplier - 1) * 100)}%
                </span>
              </div>
              <h4 className="font-semibold text-lg mb-2">{type.name}</h4>
              <p className="text-sm text-gray-400 mb-3">{type.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Multiplier: {type.multiplier}x</span>
                {selectedType === type.id && (
                  <span className="text-accent text-sm">✓ Selected</span>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Movie Format Selection */}
      <div>
        <h3 className="text-xl font-semibold text-white mb-4">Choose Seating Experience</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {movieFormats.map((format) => (
            <motion.button
              key={format.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onFormatChange(format.id)}
              className={`p-6 rounded-xl border-2 text-left transition-all ${
                selectedFormat === format.id
                  ? 'border-accent bg-accent bg-opacity-20 text-white'
                  : 'border-dark-600 bg-dark-800 text-gray-300 hover:border-accent hover:bg-dark-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl">{format.icon}</span>
                <span className="text-sm font-medium text-accent">
                  +{Math.round((format.multiplier - 1) * 100)}%
                </span>
              </div>
              <h4 className="font-semibold text-lg mb-2">{format.name}</h4>
              <p className="text-sm text-gray-400 mb-3">{format.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Multiplier: {format.multiplier}x</span>
                {selectedFormat === format.id && (
                  <span className="text-accent text-sm">✓ Selected</span>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Experience Preview */}
      {selectedType && selectedFormat && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-accent to-accent-600 rounded-xl p-6 text-white"
        >
          <h4 className="font-semibold text-lg mb-2">Your Selected Experience</h4>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">
                {movieTypes.find(t => t.id === selectedType)?.icon}
              </span>
              <span className="font-medium">
                {movieTypes.find(t => t.id === selectedType)?.name}
              </span>
            </div>
            <span className="text-white/70">+</span>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">
                {movieFormats.find(f => f.id === selectedFormat)?.icon}
              </span>
              <span className="font-medium">
                {movieFormats.find(f => f.id === selectedFormat)?.name}
              </span>
            </div>
          </div>
          <p className="text-white/80 text-sm mt-2">
            Total experience multiplier: {
              (movieTypes.find(t => t.id === selectedType)?.multiplier || 1) *
              (movieFormats.find(f => f.id === selectedFormat)?.multiplier || 1)
            }x
          </p>
        </motion.div>
      )}
    </div>
  )
}

export default MovieTypeSelector
