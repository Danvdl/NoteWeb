import { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_ALL_CATEGORIES } from '../graphql/category';

// eslint-disable-next-line react/prop-types
const NoteSearch = ({ onFilterNotes }) => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startUpdateDate, setStartUpdateDate] = useState('');  // New state for start update date
  const [endUpdateDate, setEndUpdateDate] = useState('');      // New state for end update date
  const [noteName, setNoteName] = useState('');                // New state for note name

  // Fetch all categories for category filter dropdown
  const { data: categoriesData } = useQuery(GET_ALL_CATEGORIES);

  // Handle the search/filter functionality
  const handleSearch = () => {
    onFilterNotes({
      category: selectedCategory,
      startDate,
      endDate,
      startUpdateDate,  // Pass start update date to filter function
      endUpdateDate,    // Pass end update date to filter function
      noteName,         // Pass note name to filter function
    });
  };

  return (
    <div className="mt-6 p-4 bg-gray-100 rounded">
      <h3 className="text-2xl font-semibold mb-4">Search Notes</h3>

      <div className="mb-4">
        <label className="block mb-2">Category</label>
        <select
          className="w-full border p-2 rounded"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categoriesData?.categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block mb-2">Creation Date Range</label>
        <div className="flex gap-4">
          <input
            type="date"
            className="border p-2 rounded w-full"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <input
            type="date"
            className="border p-2 rounded w-full"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      {/* New fields for last updated date range */}
      <div className="mb-4">
        <label className="block mb-2">Last Updated Date Range</label>
        <div className="flex gap-4">
          <input
            type="date"
            className="border p-2 rounded w-full"
            value={startUpdateDate}
            onChange={(e) => setStartUpdateDate(e.target.value)}
          />
          <input
            type="date"
            className="border p-2 rounded w-full"
            value={endUpdateDate}
            onChange={(e) => setEndUpdateDate(e.target.value)}
          />
        </div>
      </div>

      {/* New field for note name */}
      <div className="mb-4">
        <label className="block mb-2">Note Name</label>
        <input
          type="text"
          className="border p-2 rounded w-full"
          value={noteName}
          onChange={(e) => setNoteName(e.target.value)}
          placeholder="Search notes by name..."
        />
      </div>

      <button
        className="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-400"
        onClick={handleSearch}
      >
        Search
      </button>
    </div>
  );
};

export default NoteSearch;