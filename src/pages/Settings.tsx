import { useState, useEffect } from 'react';
import { Crown, Shield, Bell, Lock, Trash2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSubscription, upgradeToPremium, cancelSubscription } from '../services/subscriptionService';
import { getBlockedUsers, unblockUser, reportUser } from '../services/safetyService';
import { Database } from '../lib/database.types';

type Subscription = Database['public']['Tables']['subscriptions']['Row'];

export const Settings = () => {
  const { profile } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [blockedUsers, setBlockedUsers] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'subscription' | 'privacy' | 'safety'>('subscription');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [profile]);

  const loadData = async () => {
    if (!profile) return;

    const { data: subData } = await getSubscription(profile.id);
    if (subData) setSubscription(subData);

    const { data: blocked } = await getBlockedUsers(profile.id);
    if (blocked) setBlockedUsers(blocked);
  };

  const handleUpgrade = async () => {
    if (!profile || loading) return;
    setLoading(true);
    const { error } = await upgradeToPremium(profile.id);
    if (!error) {
      await loadData();
      alert('Successfully upgraded to Premium!');
    } else {
      alert('Failed to upgrade. Please try again.');
    }
    setLoading(false);
  };

  const handleCancelSubscription = async () => {
    if (!profile || loading || !confirm('Cancel premium subscription?')) return;
    setLoading(true);
    const { error } = await cancelSubscription(profile.id);
    if (!error) {
      await loadData();
      alert('Subscription cancelled');
    }
    setLoading(false);
  };

  const handleUnblock = async (blockedId: string) => {
    if (!profile) return;
    await unblockUser(profile.id, blockedId);
    await loadData();
  };

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );
  }

  const isPremium = subscription?.plan_type === 'premium' && subscription?.status === 'active';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Manage your account and preferences</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex">
            <button
              onClick={() => setActiveTab('subscription')}
              className={`flex-1 px-6 py-4 text-center font-medium ${
                activeTab === 'subscription'
                  ? 'border-b-2 border-rose-500 text-rose-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Crown className="w-5 h-5 mx-auto mb-1" />
              Subscription
            </button>
            <button
              onClick={() => setActiveTab('privacy')}
              className={`flex-1 px-6 py-4 text-center font-medium ${
                activeTab === 'privacy'
                  ? 'border-b-2 border-rose-500 text-rose-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Lock className="w-5 h-5 mx-auto mb-1" />
              Privacy
            </button>
            <button
              onClick={() => setActiveTab('safety')}
              className={`flex-1 px-6 py-4 text-center font-medium ${
                activeTab === 'safety'
                  ? 'border-b-2 border-rose-500 text-rose-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Shield className="w-5 h-5 mx-auto mb-1" />
              Safety
            </button>
          </nav>
        </div>

        <div className="p-8">
          {activeTab === 'subscription' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Subscription</h2>
                <div className={`p-6 rounded-xl ${isPremium ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white' : 'bg-gray-50'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold">
                        {isPremium ? 'Premium Plan' : 'Free Plan'}
                      </h3>
                      <p className={`text-sm ${isPremium ? 'text-rose-100' : 'text-gray-600'}`}>
                        {isPremium ? 'All features unlocked' : 'Limited features'}
                      </p>
                    </div>
                    <Crown className={`w-12 h-12 ${isPremium ? 'text-white' : 'text-gray-400'}`} />
                  </div>

                  {isPremium && subscription?.expires_at && (
                    <p className="text-sm text-rose-100 mb-4">
                      Expires on {new Date(subscription.expires_at).toLocaleDateString()}
                    </p>
                  )}

                  {isPremium ? (
                    <button
                      onClick={handleCancelSubscription}
                      disabled={loading}
                      className="w-full bg-white text-rose-600 py-3 rounded-lg font-semibold hover:bg-gray-50 disabled:opacity-50"
                    >
                      Cancel Subscription
                    </button>
                  ) : (
                    <button
                      onClick={handleUpgrade}
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-rose-500 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-rose-600 hover:to-pink-700 disabled:opacity-50"
                    >
                      Upgrade to Premium
                    </button>
                  )}
                </div>
              </div>

              {!isPremium && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">Premium Features</h3>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3">
                      <div className="bg-rose-100 p-2 rounded-full">
                        <Crown className="w-4 h-4 text-rose-600" />
                      </div>
                      <span className="text-gray-700">Unlimited likes per day</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="bg-rose-100 p-2 rounded-full">
                        <Crown className="w-4 h-4 text-rose-600" />
                      </div>
                      <span className="text-gray-700">See who liked you</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="bg-rose-100 p-2 rounded-full">
                        <Crown className="w-4 h-4 text-rose-600" />
                      </div>
                      <span className="text-gray-700">Boost your profile visibility</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="bg-rose-100 p-2 rounded-full">
                        <Crown className="w-4 h-4 text-rose-600" />
                      </div>
                      <span className="text-gray-700">Advanced search filters</span>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Privacy Settings</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h3 className="font-semibold text-gray-900">Profile Visibility</h3>
                      <p className="text-sm text-gray-600">Show your profile to others</p>
                    </div>
                    <input type="checkbox" className="w-5 h-5 text-rose-600" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h3 className="font-semibold text-gray-900">Show Online Status</h3>
                      <p className="text-sm text-gray-600">Let others see when you're active</p>
                    </div>
                    <input type="checkbox" className="w-5 h-5 text-rose-600" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h3 className="font-semibold text-gray-900">Read Receipts</h3>
                      <p className="text-sm text-gray-600">Show when you've read messages</p>
                    </div>
                    <input type="checkbox" className="w-5 h-5 text-rose-600" defaultChecked />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'safety' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Safety & Security</h2>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-blue-900">Safety Tips</h3>
                        <ul className="text-sm text-blue-700 mt-2 space-y-1">
                          <li>• Never share personal information too quickly</li>
                          <li>• Meet in public places for first dates</li>
                          <li>• Report suspicious behavior immediately</li>
                          <li>• Trust your instincts</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Blocked Users</h3>
                    {blockedUsers.length === 0 ? (
                      <p className="text-gray-600 text-sm">No blocked users</p>
                    ) : (
                      <div className="space-y-2">
                        {blockedUsers.map((block) => {
                          const profile = block.profile;
                          if (!profile) return null;
                          return (
                            <div
                              key={block.id}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                            >
                              <span className="text-gray-900">{profile.full_name}</span>
                              <button
                                onClick={() => handleUnblock(block.blocked_id)}
                                className="text-rose-600 hover:text-rose-700 text-sm font-medium"
                              >
                                Unblock
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
