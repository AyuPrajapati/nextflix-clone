import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { MapPin, Search, Navigation, Star, ArrowRight } from 'lucide-react'

const LocationSelect = () => {
  const navigate = useNavigate()
  const [selectedCity, setSelectedCity] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const popularCities = [
    {
      id: 'mumbai',
      name: 'Mumbai',
      state: 'Maharashtra',
      theaters: 45,
      image: 'https://images.unsplash.com/photo-1595658658481-d53d3f999875?w=300&h=200&fit=crop',
      popular: true
    },
    {
      id: 'delhi',
      name: 'Delhi',
      state: 'Delhi',
      theaters: 38,
      image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=300&h=200&fit=crop',
      popular: true
    },
    {
      id: 'bangalore',
      name: 'Bangalore',
      state: 'Karnataka',
      theaters: 32,
      image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=300&h=200&fit=crop',
      popular: true
    },
    {
      id: 'hyderabad',
      name: 'Hyderabad',
      state: 'Telangana',
      theaters: 28,
      image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=200&fit=crop',
      popular: true
    },
    {
      id: 'pune',
      name: 'Pune',
      state: 'Maharashtra',
      theaters: 25,
      image: 'https://images.unsplash.com/photo-1595658658481-d53d3f999875?w=300&h=200&fit=crop',
      popular: true
    },
    {
      id: 'chennai',
      name: 'Chennai',
      state: 'Tamil Nadu',
      theaters: 30,
      image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=300&h=200&fit=crop',
      popular: true
    },
    {
      id: 'kolkata',
      name: 'Kolkata',
      state: 'West Bengal',
      theaters: 22,
      image: 'https://images.unsplash.com/photo-1558431382-27e303142255?w=300&h=200&fit=crop',
      popular: false
    },
    {
      id: 'ahmedabad',
      name: 'Ahmedabad',
      state: 'Gujarat',
      theaters: 20,
      image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=200&fit=crop',
      popular: false
    },
    {
      id: 'jaipur',
      name: 'Jaipur',
      state: 'Rajasthan',
      theaters: 18,
      image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=300&h=200&fit=crop',
      popular: false
    },
    {
      id: 'lucknow',
      name: 'Lucknow',
      state: 'Uttar Pradesh',
      theaters: 15,
      image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=200&fit=crop',
      popular: false
    }
  ]

  const filteredCities = popularCities.filter(city =>
    city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    city.state.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleCitySelect = (cityId) => {
    setSelectedCity(cityId)
    // Store selected city in localStorage
    const selectedCityData = popularCities.find(city => city.id === cityId)
    localStorage.setItem('selectedCity', JSON.stringify(selectedCityData))
  }

  const handleContinue = () => {
    if (selectedCity) {
      navigate('/auth-check')
    }
  }

  const handleDetectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // For demo, we'll select Mumbai as detected location
          handleCitySelect('mumbai')
        },
        (error) => {
          console.error('Error detecting location:', error)
          alert('Unable to detect location. Please select manually.')
        }
      )
    } else {
      alert('Geolocation is not supported by this browser.')
    }
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Choose Your City
          </h1>
          <p className="text-xl text-gray-400 mb-8">
            Select your location to discover nearby cinemas and showtimes
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for your city..."
                className="w-full pl-12 pr-4 py-4 bg-dark-800 border border-dark-600 rounded-xl text-white placeholder-gray-400 focus:border-accent focus:outline-none text-lg"
              />
            </div>
          </div>

          {/* Detect Location Button */}
          <button
            onClick={handleDetectLocation}
            className="btn btn-secondary flex items-center space-x-2 mx-auto mb-8"
          >
            <Navigation className="w-5 h-5" />
            <span>Detect My Location</span>
          </button>
        </motion.div>

        {/* Popular Cities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Popular Cities</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCities.filter(city => city.popular).map((city, index) => (
              <motion.div
                key={city.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleCitySelect(city.id)}
                className={`relative overflow-hidden rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 ${
                  selectedCity === city.id
                    ? 'ring-4 ring-accent shadow-glow'
                    : 'hover:shadow-xl'
                }`}
              >
                <img
                  src={city.image}
                  alt={city.name}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-white">{city.name}</h3>
                    {selectedCity === city.id && (
                      <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center">
                        <span className="text-white text-sm">✓</span>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-300 text-sm mb-2">{city.state}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-400">
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>{city.theaters} theaters</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-400" />
                      <span>Popular</span>
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* All Cities */}
        {filteredCities.filter(city => !city.popular).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">Other Cities</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredCities.filter(city => !city.popular).map((city, index) => (
                <motion.div
                  key={city.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => handleCitySelect(city.id)}
                  className={`p-4 rounded-xl cursor-pointer transition-all duration-300 hover:bg-dark-700 ${
                    selectedCity === city.id
                      ? 'bg-accent text-white'
                      : 'bg-dark-800 text-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{city.name}</h3>
                      <p className="text-sm opacity-80">{city.state}</p>
                      <p className="text-xs opacity-60">{city.theaters} theaters</p>
                    </div>
                    {selectedCity === city.id && (
                      <div className="w-5 h-5 bg-white text-accent rounded-full flex items-center justify-center">
                        <span className="text-xs">✓</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Continue Button */}
        {selectedCity && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50"
          >
            <button
              onClick={handleContinue}
              className="btn btn-primary text-lg px-8 py-4 flex items-center space-x-3 shadow-2xl"
            >
              <span>Continue to CinemaHub</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}

        {/* Selected City Info */}
        {selectedCity && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed top-24 right-8 bg-dark-800 border border-accent rounded-xl p-4 z-40"
          >
            <div className="flex items-center space-x-3">
              <MapPin className="w-5 h-5 text-accent" />
              <div>
                <p className="text-white font-semibold">
                  {popularCities.find(city => city.id === selectedCity)?.name}
                </p>
                <p className="text-gray-400 text-sm">Selected Location</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* No Results */}
        {searchQuery && filteredCities.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <MapPin className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No cities found</h3>
            <p className="text-gray-400">
              Try searching with a different keyword or browse our popular cities
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default LocationSelect
