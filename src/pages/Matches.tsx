import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, MapPin, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMatches } from '../services/matchService';
import { calculateAge, getAvatarUrl } from '../lib/utils';
import { Database } from '../lib/database.types';

type UserProfile = Database['public']['Tables']['users']['Row'];

interface Match {
  id: string;
  created_at: string;
  user1_id: string;
  user2_id: string;
  profile: UserProfile | null;
}

export const Matches = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMatches = async () => {
      if (!user) return;
      setLoading(true);
      const { data } = await getMatches(user.id);
      if (data) {
        setMatches(data);
      }
      setLoading(false);
    };

    loadMatches();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Your Matches</h1>
        <p className="text-gray-600 mt-1">
          {matches.length} {matches.length === 1 ? 'match' : 'matches'}
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="text-center py-20">
          <div className="bg-rose-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-10 h-10 text-rose-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No matches yet</h2>
          <p className="text-gray-600 mb-6">Start liking profiles to find your perfect match!</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-medium hover:from-rose-600 hover:to-pink-700"
          >
            Discover People
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((match) => {
            const profile = match.profile;
            if (!profile) return null;

            return (
              <div
                key={match.id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition group"
              >
                <div className="relative h-64">
                  <img
                    src={getAvatarUrl(profile.avatar_url)}
                    alt={profile.full_name}
                    className="w-full h-full object-cover"
                  />
                  {profile.verified && (
                    <div className="absolute top-3 right-3 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                      ✓ Verified
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {profile.full_name}
                      </h3>
                      <p className="text-gray-600">{calculateAge(profile.date_of_birth)} years old</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-gray-600 mb-4">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">{profile.city}, {profile.country}</span>
                  </div>

                  {profile.bio && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{profile.bio}</p>
                  )}

                  <button
                    onClick={() => navigate(`/messages?userId=${profile.id}`)}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-pink-600 text-white py-2.5 rounded-lg font-medium hover:from-rose-600 hover:to-pink-700 transition"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Send Message
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
