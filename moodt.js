import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Calendar, Clock, Tag } from 'lucide-react';

const MoodTracker = () => {
  const moodCategories = [
    { id: 'happy', label: 'Happy', icon: '😊' },
    { id: 'excited', label: 'Excited', icon: '🎉' },
    { id: 'calm', label: 'Calm', icon: '😌' },
    { id: 'tired', label: 'Tired', icon: '😴' },
    { id: 'anxious', label: 'Anxious', icon: '😰' },
    { id: 'sad', label: 'Sad', icon: '😢' },
    { id: 'angry', label: 'Angry', icon: '😠' },
    { id: 'neutral', label: 'Neutral', icon: '😐' },
  ];

  const [moodData, setMoodData] = useState([]);
  const [currentMood, setCurrentMood] = useState({
    mood: 5,
    categories: [],
    timestamp: new Date().toISOString(),
  });

  // Load data from localStorage
  useEffect(() => {
    const savedMoods = localStorage.getItem('moodData');
    if (savedMoods) {
      setMoodData(JSON.parse(savedMoods));
    }
  }, []);

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('moodData', JSON.stringify(moodData));
  }, [moodData]);

  const handleCategoryToggle = (categoryId) => {
    setCurrentMood((prev) => {
      const categories = prev.categories.includes(categoryId)
        ? prev.categories.filter((id) => id !== categoryId)
        : [...prev.categories, categoryId];
      return { ...prev, categories };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (currentMood.categories.length === 0) {
      alert('Please select at least one mood category.');
      return;
    }
    const newMoodEntry = {
      ...currentMood,
      id: Date.now(),
    };
    setMoodData([...moodData, newMoodEntry]);
    setCurrentMood({
      mood: 5,
      categories: [],
      timestamp: new Date().toISOString(),
    });
  };

  const getMoodLabel = (value) => {
    const labels = {
      1: 'Very Bad',
      2: 'Bad',
      3: 'Neutral',
      4: 'Good',
      5: 'Very Good',
    };
    return labels[value] || value;
  };

  const chartData = moodData.map((entry) => ({
    timestamp: new Date(entry.timestamp).toLocaleDateString(),
    mood: entry.mood,
  }));

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Mood Tracker</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                How are you feeling? (1-5)
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={currentMood.mood}
                onChange={(e) =>
                  setCurrentMood({
                    ...currentMood,
                    mood: parseInt(e.target.value, 10),
                  })
                }
                className="w-full"
              />
              <div className="text-center font-medium">{getMoodLabel(currentMood.mood)}</div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Select Mood Categories
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {moodCategories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => handleCategoryToggle(category.id)}
                    className={`p-2 rounded-md border flex items-center justify-center space-x-2 transition-colors ${
                      currentMood.categories.includes(category.id)
                        ? 'bg-blue-100 border-blue-500'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <span>{category.icon}</span>
                    <span>{category.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-colors"
            >
              Log Mood
            </button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Mood History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timestamp" />
                <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
                <Tooltip />
                <Line type="monotone" dataKey="mood" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Recent Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {moodData.slice().reverse().slice(0, 5).map((entry) => (
              <div key={entry.id} className="p-4 border rounded-md hover:bg-gray-50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm text-gray-600">
                      {new Date(entry.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm text-gray-600">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="font-medium">Mood:</span>
                  <span>{getMoodLabel(entry.mood)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Tag className="w-4 h-4" />
                  <div className="flex flex-wrap gap-2">
                    {entry.categories.map((categoryId) => {
                      const category = moodCategories.find((c) => c.id === categoryId);
                      return (
                        <span
                          key={categoryId}
                          className="text-sm bg-gray-100 px-2 py-1 rounded"
                        >
                          {category?.icon} {category?.label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MoodTracker;