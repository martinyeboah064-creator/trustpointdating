import { supabase } from '../lib/supabase';
import { Database } from '../lib/database.types';

type UserProfile = Database['public']['Tables']['users']['Row'];

export interface DiscoveryFilters {
  minAge?: number;
  maxAge?: number;
  country?: string;
  religion?: string;
  relationship_goal?: 'dating' | 'marriage';
  gender?: 'male' | 'female' | 'other';
}

export const getUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  return { data, error };
};

export const getDiscoveryProfiles = async (
  currentUserId: string,
  filters: DiscoveryFilters = {}
) => {
  let query = supabase
    .from('users')
    .select('*')
    .neq('id', currentUserId)
    .eq('is_banned', false);

  if (filters.country) {
    query = query.eq('country', filters.country);
  }

  if (filters.religion) {
    query = query.eq('religion', filters.religion);
  }

  if (filters.relationship_goal) {
    query = query.eq('relationship_goal', filters.relationship_goal);
  }

  if (filters.gender) {
    query = query.eq('gender', filters.gender);
  }

  const { data: users, error } = await query.order('created_at', { ascending: false });

  if (error) return { data: null, error };

  let filteredUsers = users || [];

  if (filters.minAge !== undefined || filters.maxAge !== undefined) {
    const now = new Date();
    filteredUsers = filteredUsers.filter(user => {
      const birthDate = new Date(user.date_of_birth);
      let age = now.getFullYear() - birthDate.getFullYear();
      const monthDiff = now.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDate.getDate())) {
        age--;
      }

      if (filters.minAge !== undefined && age < filters.minAge) return false;
      if (filters.maxAge !== undefined && age > filters.maxAge) return false;
      return true;
    });
  }

  const { data: likedUsers } = await supabase
    .from('likes')
    .select('receiver_id')
    .eq('sender_id', currentUserId);

  const likedIds = new Set(likedUsers?.map(l => l.receiver_id) || []);

  const { data: blockedUsers } = await supabase
    .from('blocks')
    .select('blocked_id')
    .eq('blocker_id', currentUserId);

  const blockedIds = new Set(blockedUsers?.map(b => b.blocked_id) || []);

  const { data: blockedByUsers } = await supabase
    .from('blocks')
    .select('blocker_id')
    .eq('blocked_id', currentUserId);

  const blockedByIds = new Set(blockedByUsers?.map(b => b.blocker_id) || []);

  filteredUsers = filteredUsers.filter(
    user => !likedIds.has(user.id) && !blockedIds.has(user.id) && !blockedByIds.has(user.id)
  );

  return { data: filteredUsers, error: null };
};

export const uploadAvatar = async (userId: string, file: File) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/avatar.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(fileName, file, { upsert: true });

  if (uploadError) return { data: null, error: uploadError };

  const { data: { publicUrl } } = supabase.storage
    .from('avatars')
    .getPublicUrl(fileName);

  const { error: updateError } = await supabase
    .from('users')
    .update({ avatar_url: publicUrl })
    .eq('id', userId);

  if (updateError) return { data: null, error: updateError };

  return { data: publicUrl, error: null };
};

export const uploadPhoto = async (userId: string, file: File) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('photos')
    .upload(fileName, file);

  if (uploadError) return { data: null, error: uploadError };

  const { data: { publicUrl } } = supabase.storage
    .from('photos')
    .getPublicUrl(fileName);

  const { data, error: insertError } = await supabase
    .from('photos')
    .insert({ user_id: userId, photo_url: publicUrl })
    .select()
    .single();

  if (insertError) return { data: null, error: insertError };

  return { data, error: null };
};

export const getUserPhotos = async (userId: string) => {
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  return { data, error };
};

export const deletePhoto = async (photoId: string, photoUrl: string) => {
  const path = photoUrl.split('/photos/')[1];

  const { error: storageError } = await supabase.storage
    .from('photos')
    .remove([path]);

  if (storageError) return { error: storageError };

  const { error: dbError } = await supabase
    .from('photos')
    .delete()
    .eq('id', photoId);

  return { error: dbError };
};
