import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Phone, Calendar, Heart, Ticket, Settings, Edit2, Save, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useMovies } from '../contexts/MovieContext'
import { userAPI } from '../services/api'
import toast from 'react-hot-toast'

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth()
  const { favorites } = useMovies()
  const [isEditing, setIsEditing] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [userStats, setUserStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  useEffect(() => {
    fetchUserStats()
  }, [])

  const fetchUserStats = async () => {
    try {
      const response = await userAPI.getStats()
      setUserStats(response.data.data)
    } catch (error) {
      console.error('Error fetching user stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    try {
      const result = await updateProfile(profileData)
      if (result.success) {
        setIsEditing(false)
        toast.success('Profile updated successfully!')
      }
    } catch (error) {
      console.error('Profile update error:', error)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    try {
      const result = await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      })
      
      if (result.success) {
        setIsChangingPassword(false)
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        })
        toast.success('Password changed successfully!')
      }
    } catch (error) {
      console.error('Password change error:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="loading-spinner w-12 h-12"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">My Profile</h1>
          <p className="text-gray-400 text-lg">Manage your account settings and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Info */}
          <div className="lg:col-span-2">
            <div className="bg-dark-900 rounded-xl p-6 mb-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Profile Information</h2>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="btn btn-secondary flex items-center space-x-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setIsEditing(false)}
                    className="btn btn-ghost flex items-center space-x-2"
                  >
                    <X className="w-4 h-4" />
                    <span>Cancel</span>
                  </button>
                )}
              </div>

              {!isEditing ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center">
                      <User className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white">{user?.name}</h3>
                      <p className="text-gray-400">Member since {new Date(user?.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3 p-4 bg-dark-800 rounded-lg">
                      <Mail className="w-5 h-5 text-accent" />
                      <div>
                        <p className="text-sm text-gray-400">Email</p>
                        <p className="text-white">{user?.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-4 bg-dark-800 rounded-lg">
                      <Phone className="w-5 h-5 text-accent" />
                      <div>
                        <p className="text-sm text-gray-400">Phone</p>
                        <p className="text-white">{user?.phone || 'Not provided'}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-4 bg-dark-800 rounded-lg">
                      <Calendar className="w-5 h-5 text-accent" />
                      <div>
                        <p className="text-sm text-gray-400">Joined</p>
                        <p className="text-white">{new Date(user?.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-4 bg-dark-800 rounded-lg">
                      <Settings className="w-5 h-5 text-accent" />
                      <div>
                        <p className="text-sm text-gray-400">Role</p>
                        <p className="text-white capitalize">{user?.role}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      className="input"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      className="input"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      className="input"
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div className="flex space-x-4">
                    <button type="submit" className="btn btn-primary flex items-center space-x-2">
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Password Change */}
            <div className="bg-dark-900 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Security</h2>
                {!isChangingPassword && (
                  <button
                    onClick={() => setIsChangingPassword(true)}
                    className="btn btn-secondary"
                  >
                    Change Password
                  </button>
                )}
              </div>

              {isChangingPassword ? (
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      className="input"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      className="input"
                      required
                      minLength={6}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      className="input"
                      required
                      minLength={6}
                    />
                  </div>

                  <div className="flex space-x-4">
                    <button type="submit" className="btn btn-primary">
                      Update Password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsChangingPassword(false)
                        setPasswordData({
                          currentPassword: '',
                          newPassword: '',
                          confirmPassword: '',
                        })
                      }}
                      className="btn btn-ghost"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-gray-400">
                  Keep your account secure by using a strong password and changing it regularly.
                </p>
              )}
            </div>
          </div>

          {/* Stats Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-dark-900 rounded-xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Your Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Heart className="w-5 h-5 text-red-500" />
                    <span className="text-gray-300">Favorites</span>
                  </div>
                  <span className="text-white font-semibold">
                    {userStats?.totalFavorites || 0}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Ticket className="w-5 h-5 text-accent" />
                    <span className="text-gray-300">Bookings</span>
                  </div>
                  <span className="text-white font-semibold">0</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-blue-500" />
                    <span className="text-gray-300">This Month</span>
                  </div>
                  <span className="text-white font-semibold">0</span>
                </div>
              </div>
            </div>

            {/* Favorite Genres */}
            {userStats?.favoriteGenres && userStats.favoriteGenres.length > 0 && (
              <div className="bg-dark-900 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">Favorite Genres</h3>
                <div className="space-y-3">
                  {userStats.favoriteGenres.slice(0, 5).map((genre, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-gray-300">{genre.genre}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-dark-700 rounded-full h-2">
                          <div
                            className="bg-accent h-2 rounded-full"
                            style={{
                              width: `${(genre.count / userStats.favoriteGenres[0].count) * 100}%`
                            }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-400">{genre.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Account Actions */}
            <div className="bg-dark-900 rounded-xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Account Actions</h3>
              <div className="space-y-3">
                <button className="w-full btn btn-secondary text-left">
                  Download My Data
                </button>
                <button className="w-full btn btn-secondary text-left">
                  Privacy Settings
                </button>
                <button className="w-full btn btn-danger text-left">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
