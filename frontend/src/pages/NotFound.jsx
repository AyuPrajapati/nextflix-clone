import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Home, Search, Film } from 'lucide-react'

const NotFound = () => {
  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="text-9xl font-bold text-accent mb-4">404</div>
          <h1 className="text-4xl font-bold text-white mb-4">Page Not Found</h1>
          <p className="text-xl text-gray-400 mb-8">
            Oops! The page you're looking for doesn't exist.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link to="/" className="btn btn-primary flex items-center space-x-2">
            <Home className="w-5 h-5" />
            <span>Go Home</span>
          </Link>
          <Link to="/movies" className="btn btn-secondary flex items-center space-x-2">
            <Film className="w-5 h-5" />
            <span>Browse Movies</span>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-12"
        >
          <div className="text-6xl mb-4">🎬</div>
          <p className="text-gray-500">
            Maybe try searching for something else?
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default NotFound
