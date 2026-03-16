import { supabase } from '../lib/supabase';

export const likeUser = async (senderId: string, receiverId: string) => {
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('plan_type')
    .eq('user_id', senderId)
    .maybeSingle();

  if (subscription?.plan_type === 'free') {
    const today = new Date().toISOString().split('T')[0];

    const { data: dailyLikes } = await supabase
      .from('daily_likes')
      .select('likes_count')
      .eq('user_id', senderId)
      .eq('date', today)
      .maybeSingle();

    if (dailyLikes && dailyLikes.likes_count >= 10) {
      return {
        data: null,
        error: new Error('Daily like limit reached. Upgrade to premium for unlimited likes.')
      };
    }

    if (dailyLikes) {
      await supabase
        .from('daily_likes')
        .update({ likes_count: dailyLikes.likes_count + 1 })
        .eq('user_id', senderId)
        .eq('date', today);
    } else {
      await supabase
        .from('daily_likes')
        .insert({ user_id: senderId, likes_count: 1, date: today });
    }
  }

  const { data, error } = await supabase
    .from('likes')
    .insert({ sender_id: senderId, receiver_id: receiverId })
    .select()
    .single();

  return { data, error };
};

export const unlikeUser = async (senderId: string, receiverId: string) => {
  const { error } = await supabase
    .from('likes')
    .delete()
    .eq('sender_id', senderId)
    .eq('receiver_id', receiverId);

  return { error };
};

export const getMatches = async (userId: string) => {
  const { data, error } = await supabase
    .from('matches')
    .select(`
      id,
      created_at,
      user1_id,
      user2_id
    `)
    .or(`user1_id.eq.${userId},user2_id.eq.${userId}`);

  if (error) return { data: null, error };

  const matchesWithProfiles = await Promise.all(
    (data || []).map(async (match) => {
      const otherUserId = match.user1_id === userId ? match.user2_id : match.user1_id;
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', otherUserId)
        .maybeSingle();

      return {
        ...match,
        profile,
      };
    })
  );

  return { data: matchesWithProfiles, error: null };
};

export const checkIfMatched = async (userId1: string, userId2: string) => {
  const { data, error } = await supabase
    .from('matches')
    .select('id')
    .or(`and(user1_id.eq.${userId1},user2_id.eq.${userId2}),and(user1_id.eq.${userId2},user2_id.eq.${userId1})`)
    .maybeSingle();

  return { matched: !!data, error };
};

export const getLikesReceived = async (userId: string) => {
  const { data, error } = await supabase
    .from('likes')
    .select(`
      id,
      created_at,
      sender_id
    `)
    .eq('receiver_id', userId);

  if (error) return { data: null, error };

  const likesWithProfiles = await Promise.all(
    (data || []).map(async (like) => {
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', like.sender_id)
        .maybeSingle();

      return {
        ...like,
        profile,
      };
    })
  );

  return { data: likesWithProfiles, error: null };
};

export const getDailyLikesRemaining = async (userId: string) => {
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('plan_type')
    .eq('user_id', userId)
    .maybeSingle();

  if (subscription?.plan_type === 'premium') {
    return { remaining: -1 };
  }

  const today = new Date().toISOString().split('T')[0];

  const { data: dailyLikes } = await supabase
    .from('daily_likes')
    .select('likes_count')
    .eq('user_id', userId)
    .eq('date', today)
    .maybeSingle();

  const used = dailyLikes?.likes_count || 0;
  const remaining = Math.max(0, 10 - used);

  return { remaining };
};
