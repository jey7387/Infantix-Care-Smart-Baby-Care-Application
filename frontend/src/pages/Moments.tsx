import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Plus,
  X,
  Camera,
  MapPin,
  Edit2,
  Trash2,
  Heart,
  Star,
  Folder,
  FolderPlus,
  Search,
  Filter,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Image as ImageIcon,
  Grid3x3,
  List,
} from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import { format } from 'date-fns';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const getFullImageUrl = (photoUrl: string) => {
  if (!photoUrl) return '';
  if (photoUrl.startsWith('http')) return photoUrl;
  return `${API_URL}${photoUrl}`;
};

interface Memory {
  id: string;
  photoUrl: string;
  month: string;
  caption?: string;
  location?: string;
  mood?: string;
  notes?: string;
  folderId?: string;
  isFavorite: boolean;
  createdAt: string;
  folder?: {
    id: string;
    name: string;
  };
}

interface Folder {
  id: string;
  name: string;
  createdAt: string;
  _count?: {
    memories: number;
  };
}

const Moments = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();
  const queryClient = useQueryClient();
  
  // State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFolder, setFilterFolder] = useState<string | null>(null);
  const [filterMonth, setFilterMonth] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  
  // Form state
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [uploading, setUploading] = useState(false);

  // Fetch memories
  const { data: memoriesData, isLoading } = useQuery({
    queryKey: ['memories', selectedBaby?.id],
    queryFn: async () => {
      if (!selectedBaby) return null;
      const response = await api.get(`/api/memories?babyId=${selectedBaby.id}`);
      return response.data;
    },
    enabled: !!selectedBaby,
  });

  // Fetch folders
  const { data: foldersData } = useQuery({
    queryKey: ['folders', selectedBaby?.id],
    queryFn: async () => {
      if (!selectedBaby) return null;
      const response = await api.get(`/api/folders?babyId=${selectedBaby.id}`);
      return response.data;
    },
    enabled: !!selectedBaby,
  });

  // Filtered memories
  const filteredMemories = useMemo(() => {
    if (!memoriesData?.memories) return [];
    
    let filtered = memoriesData.memories;
    
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((m: Memory) =>
        m.caption?.toLowerCase().includes(query) ||
        m.location?.toLowerCase().includes(query) ||
        m.notes?.toLowerCase().includes(query)
      );
    }
    
    // Folder filter
    if (filterFolder) {
      filtered = filtered.filter((m: Memory) => m.folderId === filterFolder);
    }
    
    // Month filter
    if (filterMonth) {
      filtered = filtered.filter((m: Memory) => m.month === filterMonth);
    }
    
    return filtered;
  }, [memoriesData?.memories, searchQuery, filterFolder, filterMonth]);

  // Grouped by month
  const groupedByMonth = useMemo(() => {
    if (!memoriesData?.groupedByMonth) return {};
    return memoriesData.groupedByMonth;
  }, [memoriesData?.groupedByMonth]);

  // Grouped by folder
  const groupedByFolder = useMemo(() => {
    const groups: Record<string, Memory[]> = {};
    filteredMemories.forEach((memory: Memory) => {
      const key = memory.folderId || 'unsorted';
      if (!groups[key]) groups[key] = [];
      groups[key].push(memory);
    });
    return groups;
  }, [filteredMemories]);

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!file) throw new Error('No file selected');
      
      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'memory');

      const uploadResponse = await api.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const month = new Date().toISOString().slice(0, 7);
      const response = await api.post('/api/memories', {
        babyId: selectedBaby!.id,
        photoUrl: uploadResponse.data.url,
        month,
        caption: caption || undefined,
        location: location || undefined,
        folderId: folderId || undefined,
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories', selectedBaby?.id] });
      queryClient.invalidateQueries({ queryKey: ['folders', selectedBaby?.id] });
      setShowAddModal(false);
      resetForm();
    },
    onError: (error: any) => {
      console.error('Failed to upload memory:', error);
      const errorMessage = error?.response?.data?.error || error?.message || 'Failed to upload photo. Please try again.';
      alert(errorMessage);
      setUploading(false);
    },
    onSettled: () => {
      setUploading(false);
    },
  });

  // Create folder mutation
  const createFolderMutation = useMutation({
    mutationFn: async (name: string) => {
      const response = await api.post('/api/folders', {
        babyId: selectedBaby!.id,
        name,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders', selectedBaby?.id] });
      setShowFolderModal(false);
      setNewFolderName('');
    },
  });

  // Update memory mutation
  const updateMemoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await api.patch(`/api/memories/${data.id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories', selectedBaby?.id] });
      setShowDetailModal(false);
      setSelectedMemory(null);
    },
  });

  // Delete memory mutation
  const deleteMemoryMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/memories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories', selectedBaby?.id] });
      setShowDetailModal(false);
      setSelectedMemory(null);
    },
  });

  // Delete folder mutation
  const deleteFolderMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/folders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders', selectedBaby?.id] });
      queryClient.invalidateQueries({ queryKey: ['memories', selectedBaby?.id] });
    },
  });

  const resetForm = () => {
    setFile(null);
    setPreview(null);
    setCaption('');
    setLocation('');
    setFolderId(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const openDetailModal = (memory: Memory, index: number) => {
    setSelectedMemory(memory);
    setCurrentPhotoIndex(index);
    setShowDetailModal(true);
  };

  const navigatePhoto = (direction: 'prev' | 'next') => {
    let newIndex;
    if (direction === 'next') {
      newIndex = (currentPhotoIndex + 1) % filteredMemories.length;
    } else {
      newIndex = (currentPhotoIndex - 1 + filteredMemories.length) % filteredMemories.length;
    }
    setCurrentPhotoIndex(newIndex);
    setSelectedMemory(filteredMemories[newIndex]);
  };

  const toggleFavorite = (memory: Memory) => {
    updateMemoryMutation.mutate({
      id: memory.id,
      isFavorite: !memory.isFavorite,
    });
  };

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-6">
        <div className="max-w-4xl mx-auto text-center py-12">
          <GlassCard>
            <div className="py-8">
              <div className="w-16 h-16 rounded-2xl bg-[#7B6CFF]/10 mx-auto mb-4 flex items-center justify-center">
                <Camera className="w-8 h-8 text-[#7B6CFF]" />
              </div>
              <p className="text-text-secondary mb-6">Select a baby profile to view moments</p>
              <button onClick={() => navigate('/profiles')} className="glass-button">
                Go to Profiles
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    );
  }

  const statistics = memoriesData?.statistics || {};
  const folders = foldersData?.folders || [];
  const allMemories = memoriesData?.memories || [];

  return (
    <div className="pt-20 px-4 pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </button>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-text-primary">Baby Moments</h1>
            <p className="text-sm text-text-secondary">Photo memories of {selectedBaby.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="p-2 rounded-xl border border-border hover:border-primary/50 transition-colors"
            >
              {viewMode === 'grid' ? <List className="w-5 h-5 text-text-secondary" /> : <Grid3x3 className="w-5 h-5 text-text-secondary" />}
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="glass-button flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Memory</span>
            </button>
          </div>
        </div>

        {/* Statistics Card */}
        {statistics.totalPhotos > 0 && (
          <GlassCard className="mb-6 p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-text-muted mb-1">Total Photos</p>
                <p className="text-2xl font-semibold text-text-primary">{statistics.totalPhotos}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted mb-1">Folders</p>
                <p className="text-2xl font-semibold text-text-primary">{statistics.totalFolders}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted mb-1">First Memory</p>
                <p className="text-sm font-medium text-text-primary">
                  {statistics.firstMemoryDate ? format(new Date(statistics.firstMemoryDate), 'MMM yyyy') : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-muted mb-1">Latest Memory</p>
                <p className="text-sm font-medium text-text-primary">
                  {statistics.latestMemoryDate ? format(new Date(statistics.latestMemoryDate), 'MMM yyyy') : 'N/A'}
                </p>
              </div>
            </div>
          </GlassCard>
        )}

        {/* Search and Filters */}
        <GlassCard className="mb-6 p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by caption, location..."
                className="input-field pl-10"
              />
            </div>
            <select
              value={filterFolder || ''}
              onChange={(e) => setFilterFolder(e.target.value || null)}
              className="input-field"
            >
              <option value="">All Folders</option>
              {folders.map((folder: Folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name} ({folder._count?.memories || 0})
                </option>
              ))}
            </select>
            <select
              value={filterMonth || ''}
              onChange={(e) => setFilterMonth(e.target.value || null)}
              className="input-field"
            >
              <option value="">All Months</option>
              {Object.keys(groupedByMonth).sort().reverse().map((month) => (
                <option key={month} value={month}>
                  {format(new Date(month + '-01'), 'MMMM yyyy')}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                setFilterFolder(null);
                setFilterMonth(null);
                setSearchQuery('');
              }}
              className="secondary-button whitespace-nowrap"
            >
              Clear Filters
            </button>
          </div>
        </GlassCard>

        {/* Folders Sidebar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-text-primary">Folders</h2>
            <button
              onClick={() => setShowFolderModal(true)}
              className="glass-button flex items-center gap-2 text-sm"
            >
              <FolderPlus className="w-4 h-4" />
              <span>New Folder</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilterFolder(null)}
              className={`px-4 py-2 rounded-xl border transition-all ${
                !filterFolder
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border hover:border-primary/50 text-text-secondary'
              }`}
            >
              All Memories
            </button>
            {folders.map((folder: Folder) => (
              <button
                key={folder.id}
                onClick={() => setFilterFolder(folder.id)}
                className={`px-4 py-2 rounded-xl border transition-all flex items-center gap-2 ${
                  filterFolder === folder.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border hover:border-primary/50 text-text-secondary'
                }`}
              >
                <Folder className="w-4 h-4" />
                <span>{folder.name}</span>
                <span className="text-xs opacity-70">({folder._count?.memories || 0})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Memories Grid */}
        {isLoading ? (
          <GlassCard className="p-12 text-center">
            <p className="text-text-secondary">Loading memories...</p>
          </GlassCard>
        ) : filteredMemories.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <Camera className="w-16 h-16 text-text-secondary mx-auto mb-4" />
            <p className="text-text-secondary">No memories found</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="glass-button mt-4"
            >
              Add Your First Memory
            </button>
          </GlassCard>
        ) : (
          <div className="space-y-8">
            {/* Group by Month */}
            {Object.entries(groupedByMonth)
              .sort(([a], [b]) => b.localeCompare(a))
              .map(([month, memories]: [string, Memory[]]) => {
                const monthMemories = memories.filter((m: Memory) =>
                  !filterFolder || m.folderId === filterFolder
                );
                if (monthMemories.length === 0) return null;

                return (
                  <div key={month}>
                    <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-primary" />
                      {format(new Date(month + '-01'), 'MMMM yyyy')} Memories
                      <span className="text-sm font-normal text-text-secondary">
                        ({monthMemories.length})
                      </span>
                    </h3>
                    <div
                      className={`grid gap-4 ${
                        viewMode === 'grid'
                          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                          : 'grid-cols-1'
                      }`}
                    >
                      {monthMemories.map((memory: Memory, index: number) => (
                        <motion.div
                          key={memory.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="relative group cursor-pointer"
                          onClick={() => openDetailModal(memory, index)}
                        >
                          <GlassCard className="overflow-hidden">
                            <div className="aspect-square relative">
                              <img
                                src={getFullImageUrl(memory.photoUrl)}
                                alt={memory.caption || 'Memory'}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="absolute bottom-0 left-0 right-0 p-4">
                                  {memory.caption && (
                                    <p className="text-white text-sm font-medium mb-1 line-clamp-2">
                                      {memory.caption}
                                    </p>
                                  )}
                                  {memory.location && (
                                    <div className="flex items-center gap-1 text-white/80 text-xs">
                                      <MapPin className="w-3 h-3" />
                                      <span>{memory.location}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              {memory.isFavorite && (
                                <div className="absolute top-2 right-2">
                                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                                </div>
                              )}
                            </div>
                          </GlassCard>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {/* Add Memory Modal */}
        <AnimatePresence>
          {showAddModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => {
                setShowAddModal(false);
                resetForm();
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-card max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-text-primary">Add Memory</h3>
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      resetForm();
                    }}
                    className="p-1 rounded-lg hover:bg-background-light/50 transition-colors"
                  >
                    <X className="w-5 h-5 text-text-secondary" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    uploadMutation.mutate({});
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Photo *
                    </label>
                    {preview ? (
                      <div className="relative">
                        <img
                          src={preview}
                          alt="Preview"
                          className="w-full h-64 object-cover rounded-xl mb-2"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setFile(null);
                            setPreview(null);
                          }}
                          className="absolute top-2 right-2 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary/50 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Camera className="w-12 h-12 text-text-secondary mb-4" />
                          <p className="text-sm text-text-secondary mb-2">
                            <span className="font-semibold">Click to upload</span> or drag and drop
                          </p>
                          <p className="text-xs text-text-muted">PNG, JPG, WEBP up to 5MB</p>
                        </div>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={handleFileSelect}
                          required
                        />
                      </label>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Caption (optional)
                    </label>
                    <textarea
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      className="input-field"
                      rows={3}
                      placeholder="Describe this moment..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Location (optional)
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="input-field"
                      placeholder="Home, Park, Beach..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Folder (optional)
                    </label>
                    <select
                      value={folderId || ''}
                      onChange={(e) => setFolderId(e.target.value || null)}
                      className="input-field"
                    >
                      <option value="">Auto-create monthly folder</option>
                      {folders.map((folder: Folder) => (
                        <option key={folder.id} value={folder.id}>
                          {folder.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddModal(false);
                        resetForm();
                      }}
                      className="flex-1 secondary-button"
                      disabled={uploading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={uploading || !file}
                      className="flex-1 glass-button"
                    >
                      {uploading ? 'Uploading...' : 'Add Memory'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Detail Modal */}
        <AnimatePresence>
          {showDetailModal && selectedMemory && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
              onClick={() => {
                setShowDetailModal(false);
                setSelectedMemory(null);
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="max-w-4xl w-full h-[90vh] flex flex-col"
              >
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    setSelectedMemory(null);
                  }}
                  className="absolute top-4 right-4 p-3 rounded-xl bg-surface/50 backdrop-blur-sm hover:bg-surface transition-colors text-white z-10"
                >
                  <X className="w-6 h-6" />
                </button>

                {filteredMemories.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigatePhoto('prev');
                      }}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-xl bg-surface/50 backdrop-blur-sm hover:bg-surface transition-colors text-white z-10"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigatePhoto('next');
                      }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-xl bg-surface/50 backdrop-blur-sm hover:bg-surface transition-colors text-white z-10"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </>
                )}

                <div className="flex-1 flex items-center justify-center mb-4">
                  <img
                    src={getFullImageUrl(selectedMemory.photoUrl)}
                    alt={selectedMemory.caption || 'Memory'}
                    className="max-w-full max-h-full object-contain rounded-xl"
                  />
                </div>

                <GlassCard className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-text-secondary" />
                        <p className="text-text-secondary text-sm">
                          {format(new Date(selectedMemory.month + '-01'), 'MMMM yyyy')}
                        </p>
                        {selectedMemory.folder && (
                          <>
                            <span className="text-text-muted">•</span>
                            <Folder className="w-4 h-4 text-text-secondary" />
                            <p className="text-text-secondary text-sm">{selectedMemory.folder.name}</p>
                          </>
                        )}
                      </div>
                      {selectedMemory.caption && (
                        <p className="text-text-primary font-medium mb-2">{selectedMemory.caption}</p>
                      )}
                      {selectedMemory.location && (
                        <div className="flex items-center gap-1 text-text-secondary text-sm mb-2">
                          <MapPin className="w-4 h-4" />
                          <span>{selectedMemory.location}</span>
                        </div>
                      )}
                      {selectedMemory.notes && (
                        <p className="text-text-secondary text-sm">{selectedMemory.notes}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(selectedMemory);
                        }}
                        className={`p-2 rounded-xl transition-colors ${
                          selectedMemory.isFavorite
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-background-light/50 text-text-secondary hover:text-yellow-400'
                        }`}
                      >
                        <Star className={`w-5 h-5 ${selectedMemory.isFavorite ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Delete this memory?')) {
                            deleteMemoryMutation.mutate(selectedMemory.id);
                          }
                        }}
                        className="p-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  {filteredMemories.length > 1 && (
                    <p className="text-center text-text-secondary text-sm">
                      {currentPhotoIndex + 1} / {filteredMemories.length}
                    </p>
                  )}
                </GlassCard>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Create Folder Modal */}
        <AnimatePresence>
          {showFolderModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => {
                setShowFolderModal(false);
                setNewFolderName('');
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-card max-w-md w-full p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-text-primary">Create Folder</h3>
                  <button
                    onClick={() => {
                      setShowFolderModal(false);
                      setNewFolderName('');
                    }}
                    className="p-1 rounded-lg hover:bg-background-light/50 transition-colors"
                  >
                    <X className="w-5 h-5 text-text-secondary" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newFolderName.trim()) {
                      createFolderMutation.mutate(newFolderName.trim());
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Folder Name *
                    </label>
                    <input
                      type="text"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      className="input-field"
                      placeholder="e.g., First Birthday, Vacation 2024"
                      required
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowFolderModal(false);
                        setNewFolderName('');
                      }}
                      className="flex-1 secondary-button"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!newFolderName.trim() || createFolderMutation.isPending}
                      className="flex-1 glass-button"
                    >
                      {createFolderMutation.isPending ? 'Creating...' : 'Create Folder'}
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

export default Moments;
