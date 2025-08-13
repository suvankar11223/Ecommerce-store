import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiStar, FiGift, FiTrendingUp, FiClock, FiCheck, FiArrowRight } from 'react-icons/fi';
import { FaCrown, FaCoins, FaFire } from 'react-icons/fa';
import { 
  useGetLoyaltyPointsQuery, 
  useGetLoyaltyTransactionsQuery, 
  useGetAvailableRewardsQuery,
  useRedeemPointsMutation 
} from '../redux/api/loyaltyApiSlice';
import { toast } from 'react-toastify';

// Tier Colors and Icons
const TIER_CONFIG = {
  bronze: { color: '#CD7F32', bgColor: 'bg-amber-50', textColor: 'text-amber-700', icon: FiStar },
  silver: { color: '#C0C0C0', bgColor: 'bg-gray-50', textColor: 'text-gray-700', icon: FiStar },
  gold: { color: '#FFD700', bgColor: 'bg-yellow-50', textColor: 'text-yellow-700', icon: FaCrown },
  platinum: { color: '#E5E4E2', bgColor: 'bg-purple-50', textColor: 'text-purple-700', icon: FaCrown }
};

const LoyaltyDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedReward, setSelectedReward] = useState(null);
  const [showRedeemModal, setShowRedeemModal] = useState(false);

  const { data: loyaltyData, isLoading: pointsLoading } = useGetLoyaltyPointsQuery();
  const { data: transactionsData, isLoading: transactionsLoading } = useGetLoyaltyTransactionsQuery({ page: 1, limit: 10 });
  const { data: rewardsData, isLoading: rewardsLoading } = useGetAvailableRewardsQuery();
  const [redeemPoints, { isLoading: isRedeeming }] = useRedeemPointsMutation();

  const handleRedeemReward = async (reward) => {
    try {
      await redeemPoints({
        points: reward.pointsRequired,
        rewardId: reward.id,
        description: `Redeemed ${reward.name}`
      }).unwrap();
      
      toast.success(`Successfully redeemed ${reward.name}!`);
      setShowRedeemModal(false);
    } catch (error) {
      toast.error(error.data?.message || 'Failed to redeem reward');
    }
  };

  if (pointsLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!loyaltyData?.success) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Failed to load loyalty data</p>
      </div>
    );
  }

  const loyalty = loyaltyData.data;
  const tierConfig = TIER_CONFIG[loyalty.tier];
  const TierIcon = tierConfig.icon;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Loyalty Rewards</h1>
        <p className="text-gray-600">Earn points, unlock rewards, and enjoy exclusive benefits</p>
      </div>

      {/* Tier Status Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`${tierConfig.bgColor} border border-gray-200 rounded-xl p-6 shadow-lg`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`p-3 rounded-full ${tierConfig.bgColor}`} style={{ backgroundColor: `${tierConfig.color}20` }}>
              <TierIcon size={24} style={{ color: tierConfig.color }} />
            </div>
            <div>
              <h2 className={`text-2xl font-bold capitalize ${tierConfig.textColor}`}>
                {loyalty.tier} Member
              </h2>
              <p className="text-gray-600">
                {loyalty.availablePoints} points available
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-3xl font-bold text-gray-900">
              {loyalty.availablePoints.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">
              Lifetime: {loyalty.lifetimeEarned.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Progress to next tier */}
        {loyalty.nextTier && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Progress to {loyalty.nextTier}</span>
              <span className="text-gray-600">
                {loyalty.pointsToNextTier} points to go
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <motion.div
                className="h-3 rounded-full"
                style={{ backgroundColor: tierConfig.color }}
                initial={{ width: 0 }}
                animate={{ width: `${loyalty.tierProgress}%` }}
                transition={{ duration: 1, delay: 0.5 }}
              />
            </div>
          </div>
        )}
      </motion.div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {['overview', 'rewards', 'history'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Benefits */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
                <FiTrendingUp size={32} className="text-green-600 mb-3" />
                <h3 className="font-semibold mb-2">Points Multiplier</h3>
                <p className="text-2xl font-bold text-green-600">
                  {loyalty.tier === 'bronze' ? '1x' : 
                   loyalty.tier === 'silver' ? '1.25x' :
                   loyalty.tier === 'gold' ? '1.5x' : '2x'}
                </p>
                <p className="text-sm text-gray-600">Per dollar spent</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
                <FiGift size={32} className="text-purple-600 mb-3" />
                <h3 className="font-semibold mb-2">Available Rewards</h3>
                <p className="text-2xl font-bold text-purple-600">
                  {rewardsData?.data?.filter(r => r.available).length || 0}
                </p>
                <p className="text-sm text-gray-600">Ready to redeem</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
                <FaFire size={32} className="text-orange-600 mb-3" />
                <h3 className="font-semibold mb-2">Tier Benefits</h3>
                <p className="text-2xl font-bold text-orange-600">
                  {loyalty.benefits?.length || 0}
                </p>
                <p className="text-sm text-gray-600">Active perks</p>
              </div>
            </div>

            {/* Current Tier Benefits */}
            <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
              <h3 className="text-lg font-semibold mb-4">Your {loyalty.tier} Benefits</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {loyalty.benefits?.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <FiCheck size={16} className="text-green-600" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'rewards' && (
          <motion.div
            key="rewards"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rewardsLoading ? (
                <div className="col-span-full text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : (
                rewardsData?.data?.map((reward) => (
                  <motion.div
                    key={reward.id}
                    whileHover={{ scale: 1.02 }}
                    className={`bg-white p-6 rounded-lg shadow border-2 transition-all ${
                      reward.available 
                        ? 'border-blue-200 hover:border-blue-400' 
                        : 'border-gray-200 opacity-75'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <FiGift size={24} className={reward.available ? 'text-blue-600' : 'text-gray-400'} />
                        <div>
                          <h3 className="font-semibold">{reward.name}</h3>
                          <p className="text-sm text-gray-600">{reward.description}</p>
                        </div>
                      </div>
                      {reward.tierRestricted && (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                          {reward.tierRestricted}+
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <FaCoins className="text-yellow-600" />
                        <span className="font-semibold">{reward.pointsRequired} points</span>
                      </div>
                      
                      <button
                        onClick={() => {
                          setSelectedReward(reward);
                          setShowRedeemModal(true);
                        }}
                        disabled={!reward.available || isRedeeming}
                        className={`px-4 py-2 rounded-lg transition-colors ${
                          reward.available
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        {reward.available ? 'Redeem' : 'Unavailable'}
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'history' && (
          <motion.div
            key="history"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white rounded-lg shadow border border-gray-100"
          >
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold">Transaction History</h3>
            </div>
            
            <div className="divide-y divide-gray-200">
              {transactionsLoading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : transactionsData?.data?.transactions?.length > 0 ? (
                transactionsData.data.transactions.map((transaction, index) => (
                  <div key={index} className="p-6 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`p-2 rounded-full ${
                        transaction.type === 'earned' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {transaction.type === 'earned' ? (
                          <FiTrendingUp className="text-green-600" />
                        ) : (
                          <FiGift className="text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{transaction.description}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(transaction.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className={`font-semibold ${
                      transaction.type === 'earned' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'earned' ? '+' : '-'}{Math.abs(transaction.points)}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500">
                  No transactions yet. Start shopping to earn points!
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Redeem Modal */}
      <AnimatePresence>
        {showRedeemModal && selectedReward && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-lg p-6 max-w-md w-full"
            >
              <h3 className="text-xl font-semibold mb-4">Confirm Redemption</h3>
              
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <h4 className="font-medium">{selectedReward.name}</h4>
                <p className="text-sm text-gray-600 mb-2">{selectedReward.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold">{selectedReward.pointsRequired} points</span>
                  <span className="text-sm text-gray-500">
                    You'll have {loyalty.availablePoints - selectedReward.pointsRequired} points left
                  </span>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowRedeemModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleRedeemReward(selectedReward)}
                  disabled={isRedeeming}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isRedeeming ? 'Redeeming...' : 'Redeem'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LoyaltyDashboard;
