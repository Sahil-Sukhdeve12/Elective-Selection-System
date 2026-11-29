import React, { useState, useCallback } from 'react';
import { useData, Track } from '../../contexts/DataContext';
import { Plus, Edit2, Trash2, Save, X, Settings, Tag, MapPin } from 'lucide-react';

const AdminSystemManagement: React.FC = () => {
  const {
    tracks,
    getAvailableDepartments,
    getAvailableSections,
    getAvailableSemesters,
    getAvailableSessionYears,
    getAvailableCategories,
    addTrack,
    updateTrack,
    removeTrack,
    addDepartment,
    removeDepartment,
    addSection,
    removeSection,
    addSemester,
    removeSemester,
    addSessionYear,
    removeSessionYear,
    addCategory,
    updateCategory,
    removeCategory
  } = useData();

  const [activeTab, setActiveTab] = useState<'tracks' | 'categories' | 'departments' | 'sections' | 'semesters' | 'session-years' | 'elective-limits'>('tracks');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editedCategoryName, setEditedCategoryName] = useState('');

  // Track form state
  const [trackForm, setTrackForm] = useState({
    name: '',
    department: '',
    color: '#4F46E5',
    category: 'Departmental',
    categories: [] as string[], // Multiple categories selection
    suggestedElectives: [] as string[],
    prerequisites: [] as string[],
    careerOutcomes: [] as string[],
    estimatedHours: 40
  });

  // Simple form states for other entities
  const [newDepartment, setNewDepartment] = useState('');
  const [newSection, setNewSection] = useState('');
  const [newSemester, setNewSemester] = useState(5);
  const [newSessionYear, setNewSessionYear] = useState('');
  const [newCategory, setNewCategory] = useState(''); // Changed to string to allow custom input

  // Elective limit form state
  const [limitForm, setLimitForm] = useState({
    department: '',
    semester: 5,
    category: '',
    maxElectives: 1
  });

  // Saved elective limits
  const [electiveLimits, setElectiveLimits] = useState<Array<{
    _id: string;
    department: string;
    semester: number;
    category: string;
    maxElectives: number;
    isActive: boolean;
  }>>([]);

  const departments = getAvailableDepartments();
  const sections = getAvailableSections();
  const semesters = getAvailableSemesters();
  const sessionYears = getAvailableSessionYears();
  const categories = getAvailableCategories();

  // Fetch elective limits
  const fetchElectiveLimits = useCallback(async () => {
    try {
      const token = localStorage.getItem('authToken');
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 
        (import.meta.env.MODE === 'production' 
          ? 'https://elective-selection-system.onrender.com/api' 
          : 'http://localhost:5000/api');
      
      const response = await fetch(`${apiBaseUrl}/elective-limits`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setElectiveLimits(data.limits);
        }
      }
    } catch (error) {
      console.error('Error fetching elective limits:', error);
    }
  }, []);

  // Fetch limits on mount and when tab changes to elective-limits
  React.useEffect(() => {
    if (activeTab === 'elective-limits') {
      fetchElectiveLimits();
    }
  }, [activeTab, fetchElectiveLimits]);

  const resetTrackForm = () => {
    setTrackForm({
      name: '',
      department: '',
      color: '#4F46E5',
      category: 'Departmental',
      categories: [],
      suggestedElectives: [],
      prerequisites: [],
      careerOutcomes: [],
      estimatedHours: 40
    });
    setShowAddForm(false);
    setEditingItem(null);
  };

  const handleAddTrack = () => {
    if (trackForm.name.trim() && trackForm.department.trim()) {
      const success = addTrack(trackForm);
      if (success) {
        resetTrackForm();
      } else {
        alert('Track name already exists!');
      }
    }
  };

  const handleUpdateTrack = () => {
    if (editingItem && trackForm.name.trim() && trackForm.department.trim()) {
      const success = updateTrack(editingItem, trackForm);
      if (success) {
        resetTrackForm();
      }
    }
  };

  const handleEditTrack = (track: Track) => {
    setEditingItem(track.id);
    setTrackForm({
      name: track.name,
      department: track.department,
      color: track.color,
      category: track.category,
      categories: track.categories || [track.category],
      suggestedElectives: track.suggestedElectives || [],
      prerequisites: track.prerequisites || [],
      careerOutcomes: track.careerOutcomes || [],
      estimatedHours: track.estimatedHours || 40
    });
    setShowAddForm(true);
  };

  const handleDeleteTrack = (trackId: string) => {
    if (window.confirm('Are you sure you want to delete this track? This action cannot be undone.')) {
      const success = removeTrack(trackId);
      if (!success) {
        alert('Cannot delete track that is currently in use by electives.');
      }
    }
  };

  const handleAddDepartment = () => {
    if (newDepartment.trim()) {
      const success = addDepartment(newDepartment.trim());
      if (success) {
        setNewDepartment('');
      } else {
        alert('Department already exists!');
      }
    }
  };

  const handleAddSection = () => {
    if (newSection.trim()) {
      const success = addSection(newSection.trim());
      if (success) {
        setNewSection('');
      } else {
        alert('Section already exists!');
      }
    }
  };

  const handleAddSemester = () => {
    const success = addSemester(newSemester);
    if (success) {
      setNewSemester(newSemester + 1);
    } else {
      alert('Semester already exists!');
    }
  };

  const handleAddSessionYear = async () => {
    if (newSessionYear.trim()) {
      try {
        const success = await addSessionYear(newSessionYear);
        if (success) {
          setNewSessionYear('');
        } else {
          alert('Session year already exists or is invalid!');
        }
      } catch (error) {
        alert(error instanceof Error ? `Could not save session year: ${error.message}` : 'Could not save session year.');
      }
    }
  };

  const handleRemoveSessionYear = async (sessionYear: string) => {
    try {
      await removeSessionYear(sessionYear);
    } catch (error) {
      alert(error instanceof Error ? `Could not remove session year: ${error.message}` : 'Could not remove session year.');
    }
  };

  const handleUpdateCategory = useCallback(async (oldCategory: string) => {
    const categoryName = editedCategoryName.trim();
    
    if (!categoryName) {
      alert('Please enter a category name.');
      return;
    }
    
    if (categoryName.length < 2) {
      alert('Category name must be at least 2 characters long.');
      return;
    }

    if (categoryName === oldCategory) {
      setEditingCategory(null);
      setEditedCategoryName('');
      return;
    }
    
    try {
      const success = await updateCategory(oldCategory, categoryName);
      if (success) {
        setEditingCategory(null);
        setEditedCategoryName('');
        alert(`Category "${oldCategory}" updated to "${categoryName}" successfully!`);
      } else {
        alert(`Failed to update category. Category "${categoryName}" may already exist.`);
      }
    } catch (error) {
      console.error('Error updating category:', error);
      alert('An error occurred while updating the category. Please try again.');
    }
  }, [editedCategoryName, updateCategory]);

  const handleAddCategory = useCallback(async () => {
    const categoryName = newCategory.trim();
    
    if (!categoryName) {
      alert('Please enter a category name.');
      return;
    }
    
    if (categoryName.length < 2) {
      alert('Category name must be at least 2 characters long.');
      return;
    }
    
    try {
      const success = await addCategory(categoryName);
      if (success) {
        setNewCategory(''); // Reset the input field
        alert(`Category "${categoryName}" added successfully!`);
      } else {
        alert(`Category "${categoryName}" already exists!`);
      }
    } catch (error) {
      console.error('Error adding category:', error);
      alert('An error occurred while adding the category. Please try again.');
    }
  }, [newCategory, addCategory]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">System Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage tracks, categories, departments, sections, semesters, and session years
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md mb-8">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8 px-6">
              {[
                { id: 'tracks', label: 'Tracks', icon: MapPin },
                { id: 'categories', label: 'Categories', icon: Tag },
                { id: 'departments', label: 'Departments', icon: Settings },
                { id: 'sections', label: 'Sections', icon: Settings },
                { id: 'semesters', label: 'Semesters', icon: Settings },
                { id: 'session-years', label: 'Session Years', icon: Settings },
                { id: 'elective-limits', label: 'Elective Limits', icon: Settings }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as 'tracks' | 'categories' | 'departments' | 'sections' | 'semesters' | 'session-years' | 'elective-limits');
                      setShowAddForm(false);
                      setEditingItem(null);
                    }}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {/* Tracks Management */}
            {activeTab === 'tracks' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Track Management</h2>
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Track
                  </button>
                </div>

                {(showAddForm || editingItem) && (
                  <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                        {editingItem ? 'Edit Track' : 'Add New Track'}
                      </h3>
                      <button
                        onClick={resetTrackForm}
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Track Name
                        </label>
                        <input
                          type="text"
                          value={trackForm.name}
                          onChange={(e) => setTrackForm(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                          placeholder="Enter track name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Department
                        </label>
                        <select
                          value={trackForm.department}
                          onChange={(e) => setTrackForm(prev => ({ ...prev, department: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                        >
                          <option value="">Select Department</option>
                          {departments.map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Categories (Select multiple)
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-600">
                          {categories.map(cat => (
                            <label key={cat} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded">
                              <input
                                type="checkbox"
                                checked={trackForm.categories.includes(cat)}
                                onChange={(e) => {
                                  setTrackForm(prev => ({
                                    ...prev,
                                    categories: e.target.checked
                                      ? [...prev.categories, cat]
                                      : prev.categories.filter(c => c !== cat),
                                    category: e.target.checked && prev.categories.length === 0 ? cat : prev.category
                                  }));
                                }}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <span className="text-sm text-gray-700 dark:text-gray-300">{cat}</span>
                            </label>
                          ))}
                        </div>
                        {trackForm.categories.length > 0 && (
                          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                            Selected: {trackForm.categories.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={editingItem ? handleUpdateTrack : handleAddTrack}
                        disabled={!trackForm.name.trim() || !trackForm.department.trim()}
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        {editingItem ? 'Update Track' : 'Add Track'}
                      </button>
                      <button
                        onClick={resetTrackForm}
                        className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Tracks List */}
                <div className="space-y-4">
                  {tracks.map((track) => (
                    <div key={track.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">{track.name}</h3>
                            <span 
                              className="px-2 py-1 rounded-full text-xs font-medium text-white"
                              style={{ backgroundColor: track.color }}
                            >
                              {track.category}
                            </span>
                          </div>
                          <div className="flex gap-4 text-sm text-gray-500 dark:text-gray-400 mt-2">
                            <span>Department: {track.department}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditTrack(track)}
                            className="p-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteTrack(track.id)}
                            className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Categories Management */}
            {activeTab === 'categories' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Category Management</h2>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Enter category name"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCategory();
                        }
                      }}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      disabled={!newCategory.trim()}
                      className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:bg-blue-700 active:bg-blue-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2 shadow-md hover:shadow-lg"
                    >
                      <Plus className="w-4 h-4" />
                      Add Category
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {categories.map((category) => (
                    <div key={category} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                      {editingCategory === category ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editedCategoryName}
                            onChange={(e) => setEditedCategoryName(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleUpdateCategory(category);
                              } else if (e.key === 'Escape') {
                                setEditingCategory(null);
                                setEditedCategoryName('');
                              }
                            }}
                            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                            autoFocus
                          />
                          <button
                            onClick={() => handleUpdateCategory(category)}
                            className="p-2 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                            title="Save"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingCategory(null);
                              setEditedCategoryName('');
                            }}
                            className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">{category}</h3>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">
                              {tracks.filter(t => 
                                t.category === category || 
                                (t.categories && t.categories.includes(category))
                              ).length} tracks
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setEditingCategory(category);
                                setEditedCategoryName(category);
                              }}
                              className="p-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                              title="Edit category"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={async () => {
                                if (window.confirm(`Are you sure you want to remove the ${category} category?`)) {
                                  const success = await removeCategory(category);
                                  if (success) {
                                    alert(`Category "${category}" removed successfully!`);
                                  } else {
                                    alert('Cannot remove category that is currently in use.');
                                  }
                                }
                              }}
                              className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                              title="Delete category"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Departments Management */}
            {activeTab === 'departments' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Department Management</h2>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newDepartment}
                      onChange={(e) => setNewDepartment(e.target.value)}
                      placeholder="Department name"
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                    />
                    <button
                      onClick={handleAddDepartment}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Department
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {departments.map((department) => (
                    <div key={department} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-900 dark:text-white font-medium">{department}</span>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to remove ${department}?`)) {
                              removeDepartment(department);
                            }
                          }}
                          className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sections Management */}
            {activeTab === 'sections' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Section Management</h2>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newSection}
                      onChange={(e) => setNewSection(e.target.value)}
                      placeholder="Section name"
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                    />
                    <button
                      onClick={handleAddSection}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Section
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sections.map((section) => (
                    <div key={section} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-900 dark:text-white font-medium">Section {section}</span>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to remove Section ${section}?`)) {
                              removeSection(section);
                            }
                          }}
                          className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Semesters Management */}
            {activeTab === 'semesters' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Semester Management</h2>
                  <div className="flex gap-3">
                    <input
                      type="number"
                      value={newSemester}
                      onChange={(e) => setNewSemester(parseInt(e.target.value) || 1)}
                      min="1"
                      max="8"
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                    />
                    <button
                      onClick={handleAddSemester}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Semester
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {semesters.map((semester) => (
                    <div key={semester} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-900 dark:text-white font-medium">Semester {semester}</span>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to remove Semester ${semester}?`)) {
                              removeSemester(semester);
                            }
                          }}
                          className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Session Year Management */}
            {activeTab === 'session-years' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Session Year Management</h2>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newSessionYear}
                      onChange={(e) => setNewSessionYear(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleAddSessionYear();
                        }
                      }}
                      placeholder="e.g. 2025-2026"
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                    />
                    <button
                      onClick={() => void handleAddSessionYear()}
                      disabled={!newSessionYear.trim()}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Session Year
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {sessionYears.map((sessionYear) => (
                    <div key={sessionYear} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-900 dark:text-white font-medium">{sessionYear}</span>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to remove session year ${sessionYear}?`)) {
                              void handleRemoveSessionYear(sessionYear);
                            }
                          }}
                          className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Elective Limits Management */}
            {activeTab === 'elective-limits' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Elective Limits Management</h2>
                  <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Limit
                  </button>
                </div>

                {showAddForm && (
                  <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                      Add Elective Limit
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Department
                        </label>
                        <select
                          value={limitForm.department}
                          onChange={(e) => setLimitForm(prev => ({ ...prev, department: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                        >
                          <option value="">Select Department</option>
                          {departments.map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Semester
                        </label>
                        <select
                          value={limitForm.semester}
                          onChange={(e) => setLimitForm(prev => ({ ...prev, semester: parseInt(e.target.value) }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                        >
                          {semesters.map(sem => (
                            <option key={sem} value={sem}>Semester {sem}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Category
                        </label>
                        <select
                          value={limitForm.category}
                          onChange={(e) => setLimitForm(prev => ({ ...prev, category: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                        >
                          <option value="">Select Category</option>
                          {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Max Electives
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={limitForm.maxElectives}
                          onChange={(e) => setLimitForm(prev => ({ ...prev, maxElectives: parseInt(e.target.value) || 1 }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-600 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={async () => {
                          if (!limitForm.department || !limitForm.category) {
                            alert('Please select both department and category');
                            return;
                          }

                          try {
                            const token = localStorage.getItem('authToken');
                            const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 
                              (import.meta.env.MODE === 'production' 
                                ? 'https://elective-selection-system.onrender.com/api' 
                                : 'http://localhost:5000/api');
                            
                            const response = await fetch(`${apiBaseUrl}/elective-limits`, {
                              method: 'POST',
                              headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                              },
                              body: JSON.stringify(limitForm)
                            });

                            if (response.ok) {
                              alert('Elective limit saved successfully!');
                              setLimitForm({ department: '', semester: 5, category: '', maxElectives: 1 });
                              setShowAddForm(false);
                              // Refresh the list
                              fetchElectiveLimits();
                            } else {
                              alert('Failed to save elective limit');
                            }
                          } catch (error) {
                            console.error('Error saving limit:', error);
                            alert('Error saving elective limit');
                          }
                        }}
                        disabled={!limitForm.department || !limitForm.category}
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        Save Limit
                      </button>
                      <button
                        onClick={() => {
                          setShowAddForm(false);
                          setLimitForm({ department: '', semester: 5, category: '', maxElectives: 1 });
                        }}
                        className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 p-4">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Current Limits</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Configure how many electives students can select per category, department, and semester.
                  </p>
                  
                  {electiveLimits.length === 0 ? (
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      No elective limits configured yet. Add limits using the form above.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-200 dark:border-gray-600">
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Department</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Semester</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Category</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Max Electives</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Status</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {electiveLimits.map((limit) => (
                            <tr key={limit._id} className="border-b border-gray-100 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600">
                              <td className="py-3 px-4 text-gray-900 dark:text-white">{limit.department}</td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white">Semester {limit.semester}</td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white">{limit.category}</td>
                              <td className="py-3 px-4 text-gray-900 dark:text-white font-semibold">{limit.maxElectives}</td>
                              <td className="py-3 px-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  limit.isActive 
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                }`}>
                                  {limit.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <button
                                  onClick={async () => {
                                    if (window.confirm('Are you sure you want to delete this limit?')) {
                                      try {
                                        const token = localStorage.getItem('authToken');
                                        const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 
                                          (import.meta.env.MODE === 'production' 
                                            ? 'https://elective-selection-system.onrender.com/api' 
                                            : 'http://localhost:5000/api');
                                        
                                        const response = await fetch(`${apiBaseUrl}/elective-limits/${limit._id}`, {
                                          method: 'DELETE',
                                          headers: {
                                            'Content-Type': 'application/json',
                                            'Authorization': `Bearer ${token}`
                                          }
                                        });

                                        if (response.ok) {
                                          alert('Limit deleted successfully!');
                                          fetchElectiveLimits();
                                        } else {
                                          alert('Failed to delete limit');
                                        }
                                      } catch (error) {
                                        console.error('Error deleting limit:', error);
                                        alert('Error deleting limit');
                                      }
                                    }
                                  }}
                                  className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                                  title="Delete limit"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSystemManagement;
