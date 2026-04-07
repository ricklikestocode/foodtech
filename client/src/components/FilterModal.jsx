import React, { useState } from 'react';
import { Clock, Star } from 'lucide-react';

const FilterModal = ({ isOpen, onClose, onApply }) => {
  const [showSoldOut, setShowSoldOut] = useState(false);
  const [openNow, setOpenNow] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 50]);
  const [minRating, setMinRating] = useState(0);
  const [collectionDay, setCollectionDay] = useState('Today');
  const [foodType, setFoodType] = useState('Meals');
  const [diet, setDiet] = useState('');

  if (!isOpen) return null;

  const handleApply = () => {
    onApply({
      showSoldOut,
      openNow,
      priceRange,
      minRating,
      collectionDay,
      foodType,
      diet
    });
    onClose();
  };

  const handleClear = () => {
    setShowSoldOut(false);
    setOpenNow(false);
    setPriceRange([0, 50]);
    setMinRating(0);
    setCollectionDay('Today');
    setFoodType('');
    setDiet('');
  };

  const ratings = [0, 3.5, 4.0, 4.5, 5.0];

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/40 z-40 transition-opacity"
        onClick={onClose}
      />
      
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white rounded-t-3xl z-50 p-6 flex flex-col shadow-2xl animate-[slideUp_0.3s_ease-out] max-h-[85vh]">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6"></div>
        
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Filters</h2>
        
        <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col gap-6 pb-8">
          
          {/* Open Now Toggle */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Clock size={20} className="text-green-600" />
              <span className="font-semibold text-gray-700 text-lg">Open now</span>
            </div>
            <div 
              className={`w-14 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors ${openNow ? 'bg-green-600' : 'bg-gray-300'}`}
              onClick={() => setOpenNow(!openNow)}
            >
              <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${openNow ? 'translate-x-7' : ''}`} />
            </div>
          </div>

          {/* Price Range Slider */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-700 text-lg">Price Range</h3>
              <span className="text-green-600 font-bold">${priceRange[0]} - ${priceRange[1]}</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="50" 
              value={priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
              className="w-full rounded-lg accent-green-600"
            />
          </div>

          {/* Rating Filter */}
          <div>
            <h3 className="font-semibold text-gray-700 text-lg mb-3">Minimum Rating</h3>
            <div className="flex gap-2 flex-wrap">
              {ratings.map(rating => (
                <button
                  key={rating}
                  onClick={() => setMinRating(rating)}
                  className={`px-4 py-2 rounded-full font-semibold transition-all flex items-center gap-1 ${
                    minRating === rating 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {rating === 0 ? 'All' : (
                    <>
                      {rating}
                      <Star size={16} className="fill-current" />
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Show Sold Out Toggle */}
          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-700 text-lg">Show sold out</span>
            <div 
              className={`w-14 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors ${showSoldOut ? 'bg-green-600' : 'bg-gray-300'}`}
              onClick={() => setShowSoldOut(!showSoldOut)}
            >
              <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${showSoldOut ? 'translate-x-7' : ''}`} />
            </div>
          </div>

          {/* Collection Day */}
          <div>
            <h3 className="font-semibold text-gray-700 text-lg mb-3">Collection Day</h3>
            <div className="flex gap-3">
              {['Today', 'Tomorrow'].map(day => (
                <button
                  key={day}
                  onClick={() => setCollectionDay(day)}
                  className={`flex-1 py-3 rounded-xl font-bold transition-colors ${collectionDay === day ? 'bg-green-100 text-green-700 border-2 border-green-600' : 'bg-white text-gray-600 border-2 border-gray-200'}`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Food Types */}
          <div>
            <h3 className="font-semibold text-gray-700 text-lg mb-3">Food Types</h3>
            <div className="flex flex-wrap gap-2">
              {['Meals', 'Bakery', 'Grocery', 'Vegan', 'Fast Food'].map(type => (
                <button
                  key={type}
                  onClick={() => setFoodType(type)}
                  className={`px-4 py-2 rounded-full font-semibold transition-colors ${foodType === type ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Diet Preference */}
          <div>
            <h3 className="font-semibold text-gray-700 text-lg mb-3">Diet Preference</h3>
            <div className="flex gap-3">
              {['Vegetarian', 'Vegan'].map(d => (
                <button
                  key={d}
                  onClick={() => setDiet(d === diet ? '' : d)}
                  className={`px-5 py-2.5 rounded-full font-semibold border-2 transition-colors ${diet === d ? 'border-green-600 text-green-700 bg-green-50' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-4 pt-4 mt-auto border-t border-gray-100">
          <button 
            onClick={handleClear}
            className="flex-1 py-4 font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
          >
            Clear All
          </button>
          <button 
            onClick={handleApply}
            className="flex-1 py-4 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-md"
          >
            Apply
          </button>
        </div>
      </div>
      <style>{`
        @keyframes slideUp {
          from { transform: translate(-50%, 100%); }
          to { transform: translate(-50%, 0); }
        }
      `}</style>
    </>
  );
};

export default FilterModal;
