import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, Minus, Plus } from 'lucide-react'

const SeatSelector = ({ seatCount, selectedSeats, onSeatCountChange, onSeatsChange }) => {
  const [seatMap, setSeatMap] = useState([])
  const [bookedSeats] = useState(['A3', 'A4', 'B5', 'C2', 'C8', 'D1', 'E6', 'F3', 'F9', 'G4'])

  // Generate seat map
  useEffect(() => {
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
    const seatsPerRow = 10
    const newSeatMap = []

    rows.forEach(row => {
      const rowSeats = []
      for (let i = 1; i <= seatsPerRow; i++) {
        const seatId = `${row}${i}`
        rowSeats.push({
          id: seatId,
          row,
          number: i,
          isBooked: bookedSeats.includes(seatId),
          isSelected: selectedSeats.includes(seatId),
          type: row <= 'C' ? 'premium' : row <= 'F' ? 'standard' : 'economy'
        })
      }
      newSeatMap.push(rowSeats)
    })

    setSeatMap(newSeatMap)
  }, [selectedSeats, bookedSeats])

  const handleSeatClick = (seatId) => {
    const seat = seatMap.flat().find(s => s.id === seatId)
    if (seat.isBooked) return

    let newSelectedSeats = [...selectedSeats]
    
    if (selectedSeats.includes(seatId)) {
      // Remove seat
      newSelectedSeats = newSelectedSeats.filter(id => id !== seatId)
    } else if (selectedSeats.length < seatCount) {
      // Add seat
      newSelectedSeats.push(seatId)
    } else {
      // Replace oldest selected seat
      newSelectedSeats.shift()
      newSelectedSeats.push(seatId)
    }

    onSeatsChange(newSelectedSeats)
  }

  const getSeatColor = (seat) => {
    if (seat.isBooked) return 'bg-red-600 cursor-not-allowed'
    if (seat.isSelected) return 'bg-accent hover:bg-accent-600'
    
    switch (seat.type) {
      case 'premium':
        return 'bg-yellow-600 hover:bg-yellow-500'
      case 'standard':
        return 'bg-blue-600 hover:bg-blue-500'
      case 'economy':
        return 'bg-green-600 hover:bg-green-500'
      default:
        return 'bg-gray-600 hover:bg-gray-500'
    }
  }

  const getSeatTypeInfo = () => [
    { type: 'premium', label: 'Premium (A-C)', color: 'bg-yellow-600', price: '+₹100' },
    { type: 'standard', label: 'Standard (D-F)', color: 'bg-blue-600', price: 'Base Price' },
    { type: 'economy', label: 'Economy (G-H)', color: 'bg-green-600', price: '-₹50' },
  ]

  return (
    <div className="space-y-8">
      {/* Seat Count Selector */}
      <div>
        <h3 className="text-xl font-semibold text-white mb-4">Number of Tickets</h3>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => onSeatCountChange(Math.max(1, seatCount - 1))}
            disabled={seatCount <= 1}
            className="p-2 bg-dark-700 text-white rounded-lg hover:bg-dark-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Minus className="w-4 h-4" />
          </button>
          
          <div className="flex items-center space-x-2 bg-dark-800 px-4 py-2 rounded-lg">
            <Users className="w-5 h-5 text-accent" />
            <span className="text-xl font-semibold text-white">{seatCount}</span>
            <span className="text-gray-400">tickets</span>
          </div>
          
          <button
            onClick={() => onSeatCountChange(Math.min(10, seatCount + 1))}
            disabled={seatCount >= 10}
            className="p-2 bg-dark-700 text-white rounded-lg hover:bg-dark-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Seat Type Legend */}
      <div>
        <h4 className="text-lg font-semibold text-white mb-3">Seat Categories</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {getSeatTypeInfo().map((info) => (
            <div key={info.type} className="flex items-center space-x-3 p-3 bg-dark-800 rounded-lg">
              <div className={`w-4 h-4 rounded ${info.color}`}></div>
              <div>
                <span className="text-white font-medium">{info.label}</span>
                <p className="text-sm text-gray-400">{info.price}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Screen */}
      <div className="text-center">
        <div className="inline-block bg-gradient-to-r from-accent to-accent-600 text-white px-8 py-2 rounded-t-3xl mb-8">
          <span className="font-semibold">SCREEN</span>
        </div>
      </div>

      {/* Seat Map */}
      <div className="bg-dark-800 rounded-xl p-6 overflow-x-auto">
        <div className="min-w-max">
          {seatMap.map((row, rowIndex) => (
            <div key={rowIndex} className="flex items-center justify-center mb-3">
              <div className="w-8 text-center text-gray-400 font-medium mr-4">
                {row[0]?.row}
              </div>
              
              <div className="flex space-x-2">
                {row.slice(0, 4).map((seat) => (
                  <motion.button
                    key={seat.id}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleSeatClick(seat.id)}
                    disabled={seat.isBooked}
                    className={`w-8 h-8 rounded-lg text-white text-xs font-medium transition-all ${getSeatColor(seat)}`}
                    title={`Seat ${seat.id} - ${seat.type} ${seat.isBooked ? '(Booked)' : ''}`}
                  >
                    {seat.number}
                  </motion.button>
                ))}
              </div>

              {/* Aisle */}
              <div className="w-8"></div>

              <div className="flex space-x-2">
                {row.slice(4, 8).map((seat) => (
                  <motion.button
                    key={seat.id}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleSeatClick(seat.id)}
                    disabled={seat.isBooked}
                    className={`w-8 h-8 rounded-lg text-white text-xs font-medium transition-all ${getSeatColor(seat)}`}
                    title={`Seat ${seat.id} - ${seat.type} ${seat.isBooked ? '(Booked)' : ''}`}
                  >
                    {seat.number}
                  </motion.button>
                ))}
              </div>

              {/* Aisle */}
              <div className="w-8"></div>

              <div className="flex space-x-2">
                {row.slice(8, 10).map((seat) => (
                  <motion.button
                    key={seat.id}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleSeatClick(seat.id)}
                    disabled={seat.isBooked}
                    className={`w-8 h-8 rounded-lg text-white text-xs font-medium transition-all ${getSeatColor(seat)}`}
                    title={`Seat ${seat.id} - ${seat.type} ${seat.isBooked ? '(Booked)' : ''}`}
                  >
                    {seat.number}
                  </motion.button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Seat Legend */}
      <div className="flex items-center justify-center space-x-6 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-600 rounded"></div>
          <span className="text-gray-400">Available</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-accent rounded"></div>
          <span className="text-gray-400">Selected</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-600 rounded"></div>
          <span className="text-gray-400">Booked</span>
        </div>
      </div>

      {/* Selected Seats Summary */}
      {selectedSeats.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-accent bg-opacity-20 border border-accent rounded-xl p-4"
        >
          <h4 className="font-semibold text-white mb-2">Selected Seats</h4>
          <div className="flex flex-wrap gap-2">
            {selectedSeats.map((seatId) => (
              <span
                key={seatId}
                className="bg-accent text-white px-3 py-1 rounded-lg text-sm font-medium"
              >
                {seatId}
              </span>
            ))}
          </div>
          <p className="text-sm text-gray-300 mt-2">
            {selectedSeats.length} of {seatCount} seats selected
          </p>
        </motion.div>
      )}

      {/* Auto-select suggestion */}
      {selectedSeats.length < seatCount && (
        <div className="text-center">
          <button
            onClick={() => {
              const availableSeats = seatMap.flat()
                .filter(seat => !seat.isBooked && !seat.isSelected)
                .slice(0, seatCount - selectedSeats.length)
                .map(seat => seat.id)
              
              onSeatsChange([...selectedSeats, ...availableSeats])
            }}
            className="btn btn-secondary"
          >
            Auto-select Best Available Seats
          </button>
        </div>
      )}
    </div>
  )
}

export default SeatSelector
