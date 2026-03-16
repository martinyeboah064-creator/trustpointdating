import { useState, useEffect } from 'react';
import { Camera, MapPin, Briefcase, BookOpen, Target, CreditCard as Edit2, Save, X, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { uploadAvatar, uploadPhoto, getUserPhotos, deletePhoto } from '../services/userService';
import { calculateAge, getAvatarUrl } from '../lib/utils';

export const Profile = () => {
  const { profile, updateProfile, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [photos, setPhotos] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    bio: '',
    city: '',
    country: '',
    education: '',
    religion: '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name,
        bio: profile.bio || '',
        city: profile.city,
        country: profile.country,
        education: profile.education || '',
        religion: profile.religion || '',
      });
      loadPhotos();
    }
  }, [profile]);

  const loadPhotos = async () => {
    if (!profile) return;
    const { data } = await getUserPhotos(profile.id);
    if (data) {
      setPhotos(data);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !profile) return;

    setUploading(true);
    const file = e.target.files[0];
    await uploadAvatar(profile.id, file);
    await refreshProfile();
    setUploading(false);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !profile) return;

    setUploading(true);
    const file = e.target.files[0];
    await uploadPhoto(profile.id, file);
    await loadPhotos();
    setUploading(false);
  };

  const handleDeletePhoto = async (photoId: string, photoUrl: string) => {
    if (!confirm('Delete this photo?')) return;
    await deletePhoto(photoId, photoUrl);
    await loadPhotos();
  };

  const handleSave = async () => {
    const { error } = await updateProfile(formData);
    if (!error) {
      setEditing(false);
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="relative h-48 bg-gradient-to-r from-rose-500 to-pink-600">
          <div className="absolute -bottom-16 left-8">
            <div className="relative">
              <img
                src={getAvatarUrl(profile.avatar_url)}
                alt={profile.full_name}
                className="w-32 h-32 rounded-full border-4 border-white object-cover"
              />
              <label className="absolute bottom-0 right-0 bg-white rounded-full p-2 cursor-pointer hover:bg-gray-50 shadow-lg">
                <Camera className="w-5 h-5 text-gray-600" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
          </div>
          {profile.verified && (
            <div className="absolute top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-full font-medium">
              ✓ Verified Profile
            </div>
          )}
        </div>

        <div className="pt-20 px-8 pb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              {editing ? (
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="text-3xl font-bold text-gray-900 border-b-2 border-rose-500 focus:outline-none"
                />
              ) : (
                <h1 className="text-3xl font-bold text-gray-900">{profile.full_name}</h1>
              )}
              <p className="text-gray-600 mt-1">{calculateAge(profile.date_of_birth)} years old</p>
            </div>
            {editing ? (
              <div className="flex gap-2">
                <button
                  onClick={() => setEditing(false)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  <X className="w-5 h-5" />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg hover:from-rose-600 hover:to-pink-700"
                >
                  <Save className="w-5 h-5" />
                  Save
                </button>
              </div>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100"
              >
                <Edit2 className="w-5 h-5" />
                Edit Profile
              </button>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-gray-400" />
              {editing ? (
                <div className="flex gap-2 flex-1">
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="flex-1 px-3 py-1 border border-gray-300 rounded"
                    placeholder="City"
                  />
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="flex-1 px-3 py-1 border border-gray-300 rounded"
                    placeholder="Country"
                  />
                </div>
              ) : (
                <span className="text-gray-700">{profile.city}, {profile.country}</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Target className="w-5 h-5 text-gray-400" />
              <span className="text-gray-700 capitalize">{profile.relationship_goal}</span>
            </div>
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-gray-400" />
              {editing ? (
                <input
                  type="text"
                  value={formData.education}
                  onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                  className="flex-1 px-3 py-1 border border-gray-300 rounded"
                  placeholder="Education"
                />
              ) : (
                <span className="text-gray-700">{profile.education || 'Not specified'}</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Briefcase className="w-5 h-5 text-gray-400" />
              {editing ? (
                <input
                  type="text"
                  value={formData.religion}
                  onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                  className="flex-1 px-3 py-1 border border-gray-300 rounded"
                  placeholder="Religion"
                />
              ) : (
                <span className="text-gray-700">{profile.religion || 'Not specified'}</span>
              )}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">About Me</h3>
            {editing ? (
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500"
                rows={4}
                placeholder="Tell others about yourself..."
              />
            ) : (
              <p className="text-gray-600">{profile.bio || 'No bio yet'}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Photos</h3>
              <label className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 cursor-pointer">
                <Plus className="w-5 h-5" />
                Add Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>

            {photos.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <p className="text-gray-600">No additional photos yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {photos.map((photo) => (
                  <div key={photo.id} className="relative group">
                    <img
                      src={photo.photo_url}
                      alt="User photo"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => handleDeletePhoto(photo.id, photo.photo_url)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
