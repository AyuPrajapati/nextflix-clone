import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Play, Star, MapPin, Users, Film, ArrowRight } from 'lucide-react'

const LandingPage = () => {
  const navigate = useNavigate()
  const [currentSlide, setCurrentSlide] = useState(0)

  const heroMovies = [
    {
      title: "Avatar: The Way of Water",
      poster: "https://image.tmdb.org/t/p/w1280/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg",
      rating: "8.1",
      genre: "Action, Adventure, Sci-Fi"
    },
    {
      title: "Top Gun: Maverick",
      poster: "https://image.tmdb.org/t/p/w1280/62HCnUTziyWcpDaBO2i1DX17ljH.jpg",
      rating: "8.7",
      genre: "Action, Drama"
    },
    {
      title: "Spider-Man: No Way Home",
      poster: "https://image.tmdb.org/t/p/w1280/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg",
      rating: "8.4",
      genre: "Action, Adventure, Fantasy"
    }
  ]

  const features = [
    {
      icon: "🎬",
      title: "Multiple Formats",
      description: "Experience movies in 2D, 3D, 4D, IMAX & Dolby Atmos"
    },
    {
      icon: "💺",
      title: "Premium Seating",
      description: "Choose from Standard, Premium, VIP & Recliner seats"
    },
    {
      icon: "💳",
      title: "Easy Payments",
      description: "Multiple payment options with secure checkout"
    },
    {
      icon: "📱",
      title: "Mobile Friendly",
      description: "Book tickets anytime, anywhere from your device"
    }
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroMovies.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const handleGetStarted = () => {
    navigate('/location-select')
  }

  return (
    <div className="min-h-screen bg-dark-950 overflow-hidden">
      {/* Hero Section with Slideshow */}
      <section className="relative h-screen flex items-center justify-center">
        {/* Background Slideshow */}
        <div className="absolute inset-0">
          {heroMovies.map((movie, index) => (
            <motion.div
              key={index}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: index === currentSlide ? 1 : 0 }}
              transition={{ duration: 1 }}
            >
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-60"></div>
            </motion.div>
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-8"
          >
            <div className="flex items-center justify-center space-x-3 mb-6">
              <Film className="w-12 h-12 text-accent" />
              <h1 className="text-6xl md:text-8xl font-bold text-white">
                Cinema<span className="text-accent">Hub</span>
              </h1>
            </div>
            <p className="text-2xl md:text-3xl text-gray-200 mb-8">
              Your Ultimate Movie Experience Awaits
            </p>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-12">
              Discover amazing movies, book premium seats, and enjoy the cinema like never before. 
              From 2D to 4D experiences, we've got it all!
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-6 justify-center items-center"
          >
            <button
              onClick={handleGetStarted}
              className="btn btn-primary text-xl px-12 py-4 flex items-center space-x-3 hover:scale-105 transition-transform"
            >
              <Play className="w-6 h-6" />
              <span>Get Started</span>
              <ArrowRight className="w-6 h-6" />
            </button>
            
            <button
              onClick={() => navigate('/movies')}
              className="btn btn-secondary text-xl px-12 py-4 flex items-center space-x-3"
            >
              <Film className="w-6 h-6" />
              <span>Browse Movies</span>
            </button>
          </motion.div>

          {/* Current Movie Info */}
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-16 bg-black bg-opacity-50 rounded-2xl p-6 backdrop-blur-md"
          >
            <h3 className="text-2xl font-bold text-white mb-2">
              {heroMovies[currentSlide].title}
            </h3>
            <div className="flex items-center justify-center space-x-6 text-gray-300">
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-400" />
                <span>{heroMovies[currentSlide].rating}/10</span>
              </div>
              <span>{heroMovies[currentSlide].genre}</span>
            </div>
          </motion.div>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3">
          {heroMovies.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentSlide ? 'bg-accent scale-125' : 'bg-white bg-opacity-50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Why Choose CinemaHub?
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Experience cinema with cutting-edge technology, premium comfort, and unmatched convenience
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-8 bg-dark-900 rounded-2xl hover:bg-dark-800 transition-colors group"
              >
                <div className="text-6xl mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-4">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 bg-dark-900">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: "500+", label: "Movies Available" },
              { number: "50+", label: "Cinema Locations" },
              { number: "1M+", label: "Happy Customers" },
              { number: "4.8★", label: "User Rating" }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="text-4xl md:text-5xl font-bold text-accent mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready for Your Next Movie Adventure?
            </h2>
            <p className="text-xl text-gray-400 mb-12">
              Join millions of movie lovers and start your cinematic journey today
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <button
                onClick={handleGetStarted}
                className="btn btn-primary text-xl px-12 py-4 flex items-center justify-center space-x-3"
              >
                <MapPin className="w-6 h-6" />
                <span>Select Your Location</span>
              </button>
              
              <button
                onClick={() => navigate('/register')}
                className="btn btn-secondary text-xl px-12 py-4 flex items-center justify-center space-x-3"
              >
                <Users className="w-6 h-6" />
                <span>Create Account</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Floating Action Button */}
      <motion.button
        onClick={handleGetStarted}
        className="fixed bottom-8 right-8 bg-accent text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform z-50"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <Play className="w-6 h-6" />
      </motion.button>
    </div>
  )
}

export default LandingPage
