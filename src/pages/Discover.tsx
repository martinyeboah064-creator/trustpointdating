import { useState, useEffect } from 'react';
import { Heart, X, MapPin, Briefcase, BookOpen, Target, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDiscoveryProfiles, DiscoveryFilters } from '../services/userService';
import { likeUser, getDailyLikesRemaining } from '../services/matchService';
import { calculateAge, getAvatarUrl } from '../lib/utils';
import { Database } from '../lib/database.types';

type UserProfile = Database['public']['Tables']['users']['Row'];

export const Discover = () => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [likesRemaining, setLikesRemaining] = useState<number>(-1);
  const [filters, setFilters] = useState<DiscoveryFilters>({});

  const loadProfiles = async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await getDiscoveryProfiles(user.id, filters);
    if (data) {
      setProfiles(data);
      setCurrentIndex(0);
    }
    setLoading(false);
  };

  const loadLikesRemaining = async () => {
    if (!user) return;
    const { remaining } = await getDailyLikesRemaining(user.id);
    setLikesRemaining(remaining);
  };

  useEffect(() => {
    loadProfiles();
    loadLikesRemaining();
  }, [user, filters]);

  const handleLike = async () => {
    if (!user || !currentProfile) return;

    if (likesRemaining === 0) {
      alert('Daily like limit reached! Upgrade to premium for unlimited likes.');
      return;
    }

    const { error } = await likeUser(user.id, currentProfile.id);
    if (error) {
      alert(error.message);
      return;
    }

    setCurrentIndex(currentIndex + 1);
    await loadLikesRemaining();
  };

  const handleSkip = () => {
    setCurrentIndex(currentIndex + 1);
  };

  const currentProfile = profiles[currentIndex];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Discover</h1>
          <p className="text-gray-600 mt-1">Find your perfect match</p>
        </div>
        <div className="flex items-center gap-4">
          {likesRemaining >= 0 && (
            <div className="bg-rose-50 px-4 py-2 rounded-lg">
              <span className="text-rose-600 font-medium">{likesRemaining} likes remaining today</span>
            </div>
          )}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Filter className="w-5 h-5" />
            Filters
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4">Filter Preferences</h3>
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Age</label>
              <input
                type="number"
                value={filters.minAge || ''}
                onChange={(e) => setFilters({ ...filters, minAge: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="18"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Age</label>
              <input
                type="number"
                value={filters.maxAge || ''}
                onChange={(e) => setFilters({ ...filters, maxAge: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="99"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select
                value={filters.gender || ''}
                onChange={(e) => setFilters({ ...filters, gender: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="">Any</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Relationship Goal</label>
              <select
                value={filters.relationship_goal || ''}
                onChange={(e) => setFilters({ ...filters, relationship_goal: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="">Any</option>
                <option value="dating">Dating</option>
                <option value="marriage">Marriage</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {!currentProfile ? (
        <div className="text-center py-20">
          <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No more profiles</h2>
          <p className="text-gray-600 mb-6">Check back later for new matches!</p>
          <button
            onClick={() => setFilters({})}
            className="px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-medium hover:from-rose-600 hover:to-pink-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="relative h-96 md:h-[500px]">
              <img
                src={getAvatarUrl(currentProfile.avatar_url)}
                alt={currentProfile.full_name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 bg-rose-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                {calculateAge(currentProfile.date_of_birth)} years old
              </div>
              {currentProfile.verified && (
                <div className="absolute top-4 left-4 bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                  ✓ Verified
                </div>
              )}
            </div>

            <div className="p-6">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{currentProfile.full_name}</h2>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-5 h-5" />
                  <span>{currentProfile.city}, {currentProfile.country}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Target className="w-5 h-5" />
                  <span className="capitalize">{currentProfile.relationship_goal}</span>
                </div>
                {currentProfile.education && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <BookOpen className="w-5 h-5" />
                    <span>{currentProfile.education}</span>
                  </div>
                )}
                {currentProfile.religion && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Briefcase className="w-5 h-5" />
                    <span>{currentProfile.religion}</span>
                  </div>
                )}
              </div>

              {currentProfile.bio && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">About</h3>
                  <p className="text-gray-600">{currentProfile.bio}</p>
                </div>
              )}

              <div className="flex gap-4 justify-center">
                <button
                  onClick={handleSkip}
                  className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition"
                >
                  <X className="w-8 h-8 text-gray-600" />
                </button>
                <button
                  onClick={handleLike}
                  className="w-16 h-16 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center hover:from-rose-600 hover:to-pink-700 transition shadow-lg"
                >
                  <Heart className="w-8 h-8 text-white" fill="white" />
                </button>
              </div>

              <div className="flex justify-center gap-4 mt-6">
                <button
                  onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                  disabled={currentIndex === 0}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Previous
                </button>
                <span className="text-gray-600 py-2">
                  {currentIndex + 1} of {profiles.length}
                </span>
                <button
                  onClick={() => setCurrentIndex(Math.min(profiles.length - 1, currentIndex + 1))}
                  disabled={currentIndex === profiles.length - 1}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
