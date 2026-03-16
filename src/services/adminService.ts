import { supabase } from '../lib/supabase';

export const getAllUsers = async () => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });

  return { data, error };
};

export const getAllReports = async () => {
  const { data, error } = await supabase
    .from('reports')
    .select(`
      *,
      reporter:reporter_id(*),
      reported:reported_user_id(*)
    `)
    .order('created_at', { ascending: false });

  return { data, error };
};

export const updateReportStatus = async (reportId: string, status: 'pending' | 'reviewed' | 'resolved') => {
  const { error } = await supabase
    .from('reports')
    .update({ status })
    .eq('id', reportId);

  return { error };
};

export const banUser = async (userId: string) => {
  const { error } = await supabase
    .from('users')
    .update({ is_banned: true })
    .eq('id', userId);

  return { error };
};

export const unbanUser = async (userId: string) => {
  const { error } = await supabase
    .from('users')
    .update({ is_banned: false })
    .eq('id', userId);

  return { error };
};

export const verifyUser = async (userId: string) => {
  const { error } = await supabase
    .from('users')
    .update({ verified: true })
    .eq('id', userId);

  return { error };
};

export const unverifyUser = async (userId: string) => {
  const { error } = await supabase
    .from('users')
    .update({ verified: false })
    .eq('id', userId);

  return { error };
};

export const getUserStats = async () => {
  const { count: totalUsers } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true });

  const { count: verifiedUsers } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('verified', true);

  const { count: bannedUsers } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('is_banned', true);

  const { count: totalMatches } = await supabase
    .from('matches')
    .select('*', { count: 'exact', head: true });

  const { count: pendingReports } = await supabase
    .from('reports')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending');

  return {
    totalUsers: totalUsers || 0,
    verifiedUsers: verifiedUsers || 0,
    bannedUsers: bannedUsers || 0,
    totalMatches: totalMatches || 0,
    pendingReports: pendingReports || 0,
  };
};
