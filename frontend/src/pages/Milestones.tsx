import { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  Sparkles,
  TrendingUp,
  Filter,
  ChevronDown,
  ChevronUp,
  Baby,
  Brain,
  Users,
  MessageSquare,
  Heart,
  ArrowLeft,
  Plus,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useBaby } from '../context/BabyContext';
import { milestoneService, Milestone, AgeGroup } from '../services/milestoneService';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';

const categoryIcons = {
  Motor: TrendingUp,
  Cognitive: Brain,
  Social: Users,
  Communication: MessageSquare,
  Health: Heart,
};

const categoryColors = {
  Motor: 'text-blue-400',
  Cognitive: 'text-purple-400',
  Social: 'text-pink-400',
  Communication: 'text-green-400',
  Health: 'text-orange-400',
};

const Milestones = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [showFilter, setShowFilter] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState('');
  const [newMilestone, setNewMilestone] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    category: '',
    notes: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['milestones', selectedBaby?.id],
    queryFn: () => (selectedBaby ? milestoneService.getMilestones(selectedBaby.id) : null),
    enabled: !!selectedBaby,
  });

  const currentGroupRef = useRef<HTMLDivElement>(null);

  // Auto-expand current age group and scroll to it
  useEffect(() => {
    if (data?.milestones) {
      const currentGroup = data.milestones.find((g) => g.isCurrent);
      if (currentGroup && !expandedGroups.has(currentGroup.ageGroup)) {
        setExpandedGroups((prev) => new Set(prev).add(currentGroup.ageGroup));
        // Scroll to current group after a short delay
        setTimeout(() => {
          currentGroupRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
      }
    }
  }, [data?.milestones, expandedGroups]);

  const toggleMilestoneMutation = useMutation({
    mutationFn: ({ milestoneId, completed, ageGroup }: { milestoneId: string; completed: boolean; ageGroup: string }) =>
      selectedBaby
        ? milestoneService.toggleMilestone(selectedBaby.id, milestoneId, completed, ageGroup)
        : Promise.reject(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones', selectedBaby?.id] });
    },
  });

  const createMilestoneMutation = useMutation({
    mutationFn: (data: { babyId: string; title: string; date: string; category?: string; notes?: string; ageGroup: string }) =>
      milestoneService.createCustomMilestone(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones', selectedBaby?.id] });
      setShowAddModal(false);
      setNewMilestone({
        title: '',
        date: new Date().toISOString().split('T')[0],
        category: '',
        notes: '',
      });
      setSelectedAgeGroup('');
    },
  });

  const deleteMilestoneMutation = useMutation({
    mutationFn: (milestoneId: string) => milestoneService.deleteCustomMilestone(milestoneId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones', selectedBaby?.id] });
    },
  });

  const toggleGroup = (ageGroup: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(ageGroup)) {
        next.delete(ageGroup);
      } else {
        next.add(ageGroup);
      }
      return next;
    });
  };

  // Expand current age group by default
  useMemo(() => {
    if (data?.currentAgeGroup && expandedGroups.size === 0) {
      setExpandedGroups(new Set([data.currentAgeGroup]));
      // Scroll to current age group after a brief delay
      setTimeout(() => {
        const element = document.querySelector(`[data-age-group="${data.currentAgeGroup}"]`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 300);
    }
  }, [data?.currentAgeGroup, expandedGroups.size]);

  const filteredMilestones = useMemo(() => {
    if (!data) return [];
    return data.milestones.map((group) => ({
      ...group,
      milestones: selectedCategory
        ? group.milestones.filter((m) => m.category === selectedCategory)
        : group.milestones,
    }));
  }, [data, selectedCategory]);

  const handleToggleMilestone = (milestone: Milestone, ageGroup: string) => {
    const newCompleted = !milestone.completed;
    toggleMilestoneMutation.mutate({
      milestoneId: milestone.id,
      completed: newCompleted,
      ageGroup,
    });
  };

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Development Milestones" subtitle="Select a baby profile to view milestones" />
              </div>
    );
  }

  if (isLoading) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Development Milestones" />
        <div className="text-text-secondary">Loading milestones...</div>
      </div>
    );
  }

  const categories = ['Motor', 'Cognitive', 'Social', 'Communication', 'Health'];

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 text-text-secondary hover:text-text-primary transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Back to Home</span>
          </button>
          <PageHeader
            title="Development Milestones"
            subtitle={`Tracking ${selectedBaby.name}'s growth from 0 months to 5 years`}
          />
        </div>

        {/* Baby Age Info */}
        {data && (
          <GlassCard className="mb-6 glass-hover">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="icon-container w-16 h-16">
                  <Baby className="w-8 h-8 text-primary" />
                </div>
              <div>
                  <h3 className="text-lg font-semibold text-text-primary">{selectedBaby.name}</h3>
                  <p className="text-text-secondary">{data.babyAge.display}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-text-secondary">Current Period</p>
                <p className="text-lg font-semibold text-primary">
                  {data.milestones.find((g) => g.isCurrent)?.displayName || 'N/A'}
                </p>
              </div>
            </div>
          </GlassCard>
        )}

        {/* Action Buttons */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => setShowFilter(!showFilter)}
            className="glass-button flex items-center space-x-2"
          >
            <Filter className="w-4 h-4" />
            <span>Filter by Category</span>
          </button>
          <div className="flex items-center space-x-3">
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory(null)}
                className="secondary-button text-sm"
              >
                Clear Filter
              </button>
            )}
          </div>
        </div>

        {/* Filter Dropdown */}
        <AnimatePresence>
          {showFilter && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <GlassCard>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {categories.map((category) => {
                    const Icon = categoryIcons[category as keyof typeof categoryIcons];
                    const isSelected = selectedCategory === category;
                  return (
                      <button
                        key={category}
                        onClick={() => {
                          setSelectedCategory(isSelected ? null : category);
                          setShowFilter(false);
                        }}
                        className={`p-3 rounded-xl transition-all ${
                          isSelected
                            ? 'bg-primary/20 border-2 border-primary'
                            : 'bg-background-light/50 border border-border hover:border-primary/30'
                        }`}
                      >
                        <Icon className={`w-5 h-5 mx-auto mb-2 ${categoryColors[category as keyof typeof categoryColors]}`} />
                        <p className={`text-xs font-medium ${isSelected ? 'text-primary' : 'text-text-secondary'}`}>
                          {category}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Milestone Groups */}
        <div className="space-y-4">
          {filteredMilestones.map((group) => {
            const isExpanded = expandedGroups.has(group.ageGroup);
            const hasMilestones = group.milestones.length > 0;

            if (!hasMilestones) return null;

            return (
              <motion.div
                key={group.ageGroup}
                data-age-group={group.ageGroup}
                ref={group.isCurrent ? currentGroupRef : null}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <GlassCard
                  className={`glass-hover ${
                    group.isCurrent ? 'border-2 border-primary/50 shadow-lg shadow-primary/10' : 
                    group.isPast ? 'opacity-60' : 
                    group.isUpcoming ? 'border border-blue-500/30' : ''
                  }`}
                >
                  {/* Age Group Header */}
                  <button
                    onClick={() => toggleGroup(group.ageGroup)}
                    className="w-full flex items-center justify-between mb-4"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`icon-container w-12 h-12 ${group.isCurrent ? 'bg-primary/20' : ''}`}>
                        <Baby className={`w-6 h-6 ${group.isCurrent ? 'text-primary' : 'text-text-secondary'}`} />
                      </div>
                      <div className="text-left">
                        <h3 className="text-lg font-semibold text-text-primary">{group.displayName}</h3>
                        {group.progress && (
                          <p className="text-sm text-text-secondary">
                            {group.progress.completed} / {group.progress.total} completed
                          </p>
                        )}
                                </div>
                              </div>
                      <div className="flex items-center space-x-3">
                        {group.progress && (
                          <div className="w-24 h-2 bg-background-light rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${group.progress.percentage}%` }}
                              className="h-full bg-gradient-to-r from-primary to-primary-light"
                            />
                          </div>
                        )}
                        {group.isCurrent && (
                          <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-semibold">
                            Current
                          </span>
                        )}
                        {group.isPast && !group.isCurrent && (
                          <span className="px-3 py-1 rounded-full bg-background-light text-text-secondary text-xs">
                            Past
                          </span>
                        )}
                        {group.isUpcoming && !group.isCurrent && (
                          <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs">
                            Upcoming
                          </span>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedAgeGroup(group.ageGroup);
                            setShowAddModal(true);
                          }}
                          className="glass-button py-1 px-3 text-xs flex items-center space-x-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add</span>
                        </button>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-text-secondary" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-text-secondary" />
                        )}
                            </div>
                  </button>

                  {/* Milestones List */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-3 pt-4 border-t border-border"
                      >
                        {group.milestones.map((milestone) => {
                          const CategoryIcon = categoryIcons[milestone.category as keyof typeof categoryIcons];
                          const categoryColor = categoryColors[milestone.category as keyof typeof categoryColors];
                          const isCompleted = milestone.completed || false;

                          return (
                            <motion.div
                              key={milestone.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.05 }}
                              className={`p-4 rounded-xl border transition-all cursor-pointer ${
                                isCompleted
                                  ? 'bg-primary/5 border-primary/30'
                                  : 'bg-background-light/50 border-border hover:border-primary/30 hover:bg-background-light'
                              }`}
                              onClick={() => {
                                if (!milestone.isCustom) {
                                  setSelectedMilestone(milestone);
                                  setShowDetailModal(true);
                                }
                              }}
                            >
                              <div className="flex items-start space-x-3">
                                {!milestone.isCustom && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleMilestone(milestone, group.ageGroup);
                                    }}
                                    className="mt-0.5 flex-shrink-0"
                                  >
                                    {isCompleted ? (
                                      <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                        className="relative"
                                      >
                                        <CheckCircle2 className="w-6 h-6 text-primary" />
                                        <Sparkles className="w-3 h-3 text-primary absolute -top-1 -right-1 animate-pulse" />
                                      </motion.div>
                                    ) : (
                                      <Circle className="w-6 h-6 text-text-secondary hover:text-primary transition-colors" />
                                    )}
                                  </button>
                                )}
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-1">
                                    <CategoryIcon className={`w-4 h-4 ${categoryColor}`} />
                                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                      milestone.category === 'Motor' ? 'bg-blue-400/20 text-blue-400' :
                                      milestone.category === 'Cognitive' ? 'bg-purple-400/20 text-purple-400' :
                                      milestone.category === 'Social' ? 'bg-pink-400/20 text-pink-400' :
                                      milestone.category === 'Communication' ? 'bg-green-400/20 text-green-400' :
                                      'bg-orange-400/20 text-orange-400'
                                    }`}>
                                      {milestone.category}
                                    </span>
                                    {milestone.isCustom && (
                                      <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 font-medium">
                                        Custom
                                      </span>
                                    )}
                                    {isCompleted && (
                                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary font-medium">
                                        Achieved
                                      </span>
                                    )}
                                    {!isCompleted && milestone.status === 'upcoming' && (
                                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-medium">
                                        Upcoming
                                      </span>
                                    )}
                                    {!isCompleted && milestone.status === 'past' && (
                                      <span className="text-xs px-2 py-0.5 rounded-full bg-text-secondary/20 text-text-secondary font-medium">
                                        Past
                                      </span>
                                    )}
                                  </div>
                                  <h4 className={`font-semibold mb-1 ${isCompleted ? 'text-primary' : 'text-text-primary'}`}>
                                    {milestone.title}
                                  </h4>
                                  <p className="text-sm text-text-secondary line-clamp-2">{milestone.description}</p>
                                  {isCompleted && milestone.completedAt && (
                                    <p className="text-xs text-primary mt-2">
                                      Completed {new Date(milestone.completedAt).toLocaleDateString()}
                                    </p>
                                  )}
                                </div>
                                {milestone.isCustom && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (window.confirm('Delete this milestone?')) {
                                        deleteMilestoneMutation.mutate(milestone.id);
                                      }
                                    }}
                                    className="p-2 rounded-lg hover:bg-red-500/20 transition-colors group"
                                  >
                                    <X className="w-4 h-4 text-text-secondary group-hover:text-red-400" />
                                  </button>
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </GlassCard>
              </motion.div>
                  );
                })}
              </div>

        {/* Empty State */}
        {filteredMilestones.length === 0 && (
          <GlassCard className="text-center py-12">
            <Baby className="w-16 h-16 text-text-secondary mx-auto mb-4" />
            <p className="text-text-secondary">No milestones found for the selected filter.</p>
          </GlassCard>
        )}

        {/* Milestone Detail Modal */}
        <AnimatePresence>
          {showDetailModal && selectedMilestone && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => {
                setShowDetailModal(false);
                setSelectedMilestone(null);
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-card max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    {(() => {
                      const CategoryIcon = categoryIcons[selectedMilestone.category as keyof typeof categoryIcons];
                      const categoryColor = categoryColors[selectedMilestone.category as keyof typeof categoryColors];
                      return (
                        <>
                          <div className={`icon-container w-10 h-10`}>
                            <CategoryIcon className={`w-5 h-5 ${categoryColor}`} />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-text-primary">{selectedMilestone.title}</h3>
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              selectedMilestone.category === 'Motor' ? 'bg-blue-400/20 text-blue-400' :
                              selectedMilestone.category === 'Cognitive' ? 'bg-purple-400/20 text-purple-400' :
                              selectedMilestone.category === 'Social' ? 'bg-pink-400/20 text-pink-400' :
                              selectedMilestone.category === 'Communication' ? 'bg-green-400/20 text-green-400' :
                              'bg-orange-400/20 text-orange-400'
                            }`}>
                              {selectedMilestone.category}
                            </span>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                  <button
                    onClick={() => {
                      setShowDetailModal(false);
                      setSelectedMilestone(null);
                    }}
                    className="p-1 rounded-lg hover:bg-background-light/50 transition-colors"
                  >
                    <X className="w-5 h-5 text-text-secondary" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-text-secondary mb-2">Description</h4>
                    <p className="text-text-primary">{selectedMilestone.description}</p>
                  </div>

                  {data && (
                    <div>
                      <h4 className="text-sm font-medium text-text-secondary mb-2">Recommended Age</h4>
                      <p className="text-text-primary">
                        {data.milestones.find(g => 
                          g.milestones.some(m => m.id === selectedMilestone.id)
                        )?.displayName || 'N/A'}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between p-4 rounded-xl bg-background-light/50 border border-border">
                    <div>
                      <p className="text-sm font-medium text-text-secondary mb-1">Completion Status</p>
                      <p className={`text-lg font-semibold ${selectedMilestone.completed ? 'text-primary' : 'text-text-secondary'}`}>
                        {selectedMilestone.completed ? 'Completed' : 'Not Completed'}
                      </p>
                      {selectedMilestone.completed && selectedMilestone.completedAt && (
                        <p className="text-xs text-text-secondary mt-1">
                          {new Date(selectedMilestone.completedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        if (selectedMilestone) {
                          const ageGroup = data?.milestones.find(g => 
                            g.milestones.some(m => m.id === selectedMilestone.id)
                          )?.ageGroup || '';
                          handleToggleMilestone(selectedMilestone, ageGroup);
                        }
                      }}
                      className="glass-button"
                    >
                      {selectedMilestone.completed ? (
                        <>
                          <Circle className="w-4 h-4" />
                          <span>Mark Incomplete</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Mark Complete</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add Milestone Modal */}
        <AnimatePresence>
          {showAddModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowAddModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-card max-w-md w-full p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-text-primary">
                    Add Milestone to {data?.milestones.find(g => g.ageGroup === selectedAgeGroup)?.displayName}
                  </h3>
          <button
                      onClick={() => {
                        setShowAddModal(false);
                        setSelectedAgeGroup('');
                      }}
                      className="p-1 rounded-lg hover:bg-background-light/50 transition-colors"
                    >
                    <X className="w-5 h-5 text-text-secondary" />
                  </button>
                </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (selectedBaby && newMilestone.title && selectedAgeGroup) {
                        createMilestoneMutation.mutate({
                          babyId: selectedBaby.id,
                          ...newMilestone,
                          ageGroup: selectedAgeGroup,
                        });
                      }
                    }}
                    className="space-y-4"
                  >
                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Title *
                    </label>
                  <input
                    type="text"
                      value={newMilestone.title}
                      onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                    required
                    className="input-field"
                      placeholder="e.g., First smile, First steps"
                  />
                </div>

                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Date *
                    </label>
                  <input
                    type="date"
                      value={newMilestone.date}
                      onChange={(e) => setNewMilestone({ ...newMilestone, date: e.target.value })}
                    required
                      max={new Date().toISOString().split('T')[0]}
                    className="input-field"
                  />
                </div>

                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Category
                    </label>
                  <select
                      value={newMilestone.category}
                      onChange={(e) => setNewMilestone({ ...newMilestone, category: e.target.value })}
                    className="input-field"
                  >
                      <option value="">Select category</option>
                      <option value="Motor">Motor</option>
                      <option value="Cognitive">Cognitive</option>
                      <option value="Social">Social</option>
                      <option value="Communication">Communication</option>
                      <option value="Health">Health</option>
                      <option value="Custom">Custom</option>
                  </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Notes
                    </label>
                    <textarea
                      value={newMilestone.notes}
                      onChange={(e) => setNewMilestone({ ...newMilestone, notes: e.target.value })}
                      rows={3}
                      className="input-field"
                      placeholder="Add any notes about this milestone..."
                    />
                  </div>

                  <div className="flex space-x-3 pt-2">
                    <button
                      type="submit"
                      disabled={createMilestoneMutation.isPending}
                      className="glass-button flex-1"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{createMilestoneMutation.isPending ? 'Adding...' : 'Add Milestone'}</span>
                    </button>
                  <button
                    type="button"
                      onClick={() => {
                        setShowAddModal(false);
                        setSelectedAgeGroup('');
                      }}
                      className="secondary-button"
                  >
                    Cancel
                  </button>
                </div>
              </form>
              </motion.div>
            </motion.div>
        )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Milestones;