import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

const TestRegistration = () => {
  const [formData, setFormData] = useState({
    name: 'Test User',
    email: 'testuser@example.com',
    password: 'test123'
  })
  const [isLoading, setIsLoading] = useState(false)
  const { register } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      console.log('Testing registration with:', formData)
      const result = await register(formData)
      console.log('Registration result:', result)
      
      if (result.success) {
        toast.success('Registration successful!')
      } else {
        toast.error(result.message || 'Registration failed')
      }
    } catch (error) {
      console.error('Registration error:', error)
      toast.error('Registration failed: ' + error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-dark-900 rounded-xl p-8">
        <h1 className="text-2xl font-bold text-white mb-6 text-center">
          Test Registration
        </h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-dark-800 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:border-accent focus:outline-none"
              required
            />
          </div>
          
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-dark-800 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:border-accent focus:outline-none"
              required
            />
          </div>
          
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-dark-800 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:border-accent focus:outline-none"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn btn-primary py-3"
          >
            {isLoading ? 'Testing...' : 'Test Registration'}
          </button>
        </form>
        
        <div className="mt-6 p-4 bg-dark-800 rounded-lg">
          <h3 className="text-white font-semibold mb-2">Debug Info:</h3>
          <pre className="text-xs text-gray-400 overflow-auto">
            {JSON.stringify(formData, null, 2)}
          </pre>
        </div>
        
        <div className="mt-4 text-center">
          <a href="/register" className="text-accent hover:text-accent-400">
            Go to Regular Registration Page
          </a>
        </div>
      </div>
    </div>
  )
}

export default TestRegistration
