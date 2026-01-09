import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, X, FileText, Download, Trash2, File, Image, Eye, RefreshCw } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import { format } from 'date-fns';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const getFullFileUrl = (fileUrl: string) => {
  if (!fileUrl) return '';
  if (fileUrl.startsWith('http')) return fileUrl;
  return `${API_URL}${fileUrl}`;
};

const REPORT_TYPES = [
  { value: 'growth', label: 'Growth Check', icon: '📊', color: '#7B6CFF' },
  { value: 'vaccination', label: 'Vaccination', icon: '💉', color: '#7CECC3' },
  { value: 'checkup', label: 'General Checkup', icon: '🩺', color: '#FFBFA3' },
  { value: 'lab', label: 'Lab Results', icon: '🧪', color: '#A8D8FF' },
  { value: 'specialist', label: 'Specialist Visit', icon: '👨‍⚕️', color: '#FFCCE5' },
  { value: 'other', label: 'Other', icon: '📋', color: '#CFC7FF' },
];

const Reports = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();
  const queryClient = useQueryClient();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingReport, setViewingReport] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [reportType, setReportType] = useState('growth');
  const [doctorNotes, setDoctorNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const { data: reportsData, isLoading } = useQuery({
    queryKey: ['reports', selectedBaby?.id],
    queryFn: async () => {
      if (!selectedBaby) return null;
      const response = await api.get(`/api/reports?babyId=${selectedBaby.id}`);
      return response.data;
    },
    enabled: !!selectedBaby,
  });

  const createReportMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!file) throw new Error('No file selected');
      
      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      const uploadResponse = await api.post('/api/upload/report-file', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const fileUrl = uploadResponse.data.fileUrl;
      const detectedFileType = uploadResponse.data.fileType;
      
      const response = await api.post('/api/reports', { 
        ...data, 
        fileUrl, 
        fileType: detectedFileType 
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports', selectedBaby?.id] });
      setShowAddModal(false);
      setTitle('');
      setDoctorNotes('');
      setReportType('growth');
      setFile(null);
      setDate(format(new Date(), 'yyyy-MM-dd'));
      setUploading(false);
    },
    onError: (error) => {
      console.error('Failed to upload report:', error);
      alert('Failed to upload report. Please try again.');
      setUploading(false);
    },
  });

  const replaceReportMutation = useMutation({
    mutationFn: async (data: any) => {
      let fileUrl = data.fileUrl;
      let detectedFileType = data.fileType;
      
      if (file) {
        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        const uploadResponse = await api.post('/api/upload/report-file', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        fileUrl = uploadResponse.data.fileUrl;
        detectedFileType = uploadResponse.data.fileType;
      }
      
      const response = await api.put(`/api/reports/${data.id}`, { 
        ...data, 
        fileUrl, 
        fileType: detectedFileType 
      });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['reports', selectedBaby?.id] });
      if (viewingReport?.id === data.id) {
        setViewingReport({ ...viewingReport, fileUrl: data.fileUrl, fileType: data.fileType });
      }
      setFile(null);
      setUploading(false);
    },
    onError: (error) => {
      console.error('Failed to replace file:', error);
      alert('Failed to replace file. Please try again.');
      setUploading(false);
    },
  });

  const deleteReportMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/api/reports/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports', selectedBaby?.id] });
      setShowViewModal(false);
      setViewingReport(null);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBaby || !file || !date) return;

    createReportMutation.mutate({
      babyId: selectedBaby.id,
      title: title || file.name,
      date,
      reportType,
      notes: doctorNotes || undefined,
    });
  };

  const handleViewReport = (report: any) => {
    setViewingReport(report);
    
    // If it's a PDF, open it in a new tab directly
    if (report.fileType === 'pdf') {
      window.open(getFullFileUrl(report.fileUrl), '_blank');
    } else {
      // For images, show the modal
      setShowViewModal(true);
    }
  };

  const handleReplaceFile = async (reportId: string) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,image/*';
    input.onchange = async (e: any) => {
      const newFile = e.target.files?.[0];
      if (!newFile) return;
      setFile(newFile);
      
      const report = reportsData?.reports.find((r: any) => r.id === reportId);
      if (!report) return;

      replaceReportMutation.mutate({
        id: reportId,
        ...report,
      });
    };
    input.click();
  };

  const getReportTypeData = (type: string) => REPORT_TYPES.find(t => t.value === type) || REPORT_TYPES[5];

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-6">
        <div className="max-w-4xl mx-auto text-center py-12">
          <GlassCard>
            <div className="py-8">
              <div className="w-16 h-16 rounded-2xl bg-[#7B6CFF]/10 mx-auto mb-4 flex items-center justify-center">
                <FileText className="w-8 h-8 text-[#7B6CFF]" />
              </div>
              <p className="text-text-secondary mb-6">Select a baby profile to manage reports</p>
              <button onClick={() => navigate('/profiles')} className="glass-button">
                Go to Profiles
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 px-6 pb-24">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </button>

        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-text-primary">Reports & Analysis</h1>
          <p className="text-sm text-text-secondary">Medical reports for {selectedBaby.name}</p>
        </div>

        <GlassCard className="mb-6">
          {isLoading ? (
            <p className="text-sm text-text-secondary text-center py-8">Loading...</p>
          ) : reportsData?.reports && reportsData.reports.length > 0 ? (
            <div className="space-y-3">
              {reportsData.reports.map((report: any) => {
                const typeData = getReportTypeData(report.reportType || 'other');
                return (
                  <div key={report.id} className="p-4 rounded-xl bg-background-light border border-border hover:border-[#7B6CFF]/30 transition-all group cursor-pointer" onClick={() => handleViewReport(report)}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3 flex-1">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${typeData.color}20` }}
                        >
                          {report.fileType === 'pdf' ? (
                            <File className="w-5 h-5" style={{ color: typeData.color }} />
                          ) : (
                            <Image className="w-5 h-5" style={{ color: typeData.color }} />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-semibold text-text-primary">{report.title || 'Untitled Report'}</h3>
                            <span 
                              className="px-2 py-0.5 rounded-full text-xs font-medium"
                              style={{ 
                                backgroundColor: `${typeData.color}20`,
                                color: typeData.color 
                              }}
                            >
                              {typeData.icon} {typeData.label}
                            </span>
                          </div>
                          <p className="text-xs text-primary font-medium mb-1">{format(new Date(report.date), 'MMMM d, yyyy')}</p>
                          {report.notes && <p className="text-xs text-text-secondary line-clamp-2">{report.notes}</p>}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewReport(report);
                          }}
                          className="p-2 rounded-lg hover:bg-[#7B6CFF]/10 text-text-secondary hover:text-[#7B6CFF] transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <a
                          href={getFullFileUrl(report.fileUrl)}
                          download
                          className="p-2 rounded-lg hover:bg-[#7B6CFF]/10 text-text-secondary hover:text-[#7B6CFF] transition-colors"
                          title="Download"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm('Delete this report?')) {
                              deleteReportMutation.mutate(report.id);
                            }
                          }}
                          className="p-2 rounded-lg hover:bg-[#FFBFA3]/10 text-text-secondary hover:text-[#FF9A76] transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-[#7B6CFF]/10 mx-auto mb-4 flex items-center justify-center">
                <FileText className="w-8 h-8 text-[#7B6CFF]" />
              </div>
              <p className="text-sm text-text-secondary">No reports uploaded yet</p>
              <p className="text-xs text-text-muted mt-1">Upload medical reports and documents</p>
            </div>
          )}
        </GlassCard>

        <button
          onClick={() => setShowAddModal(true)}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#7B6CFF] to-[#3A2E91] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>

        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
            <div className="bg-surface rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto border border-border" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-text-primary">Upload Report</h3>
                <button onClick={() => setShowAddModal(false)} className="p-2 rounded-lg hover:bg-background-light">
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Title (optional)</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="input-field"
                    placeholder="Blood test results..."
                  />
                </div>
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Report Type</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="input-field"
                  >
                    {REPORT_TYPES.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.icon} {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">File (PDF or Image)</label>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    required
                    className="input-field"
                  />
                  {file && (
                    <p className="text-xs text-text-muted mt-1">
                      Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Doctor Notes (optional)</label>
                  <textarea
                    value={doctorNotes}
                    onChange={(e) => setDoctorNotes(e.target.value)}
                    className="input-field"
                    rows={3}
                    placeholder="Summary or additional details..."
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 px-4 py-3 border border-border rounded-xl text-text-secondary hover:bg-background-light transition-colors"
                    disabled={uploading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="flex-1 glass-button"
                  >
                    {uploading ? 'Uploading...' : 'Upload Report'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showViewModal && viewingReport && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4" onClick={() => {
            setShowViewModal(false);
            setViewingReport(null);
          }}>
            <div className="relative max-w-5xl w-full h-[90vh] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">{viewingReport.title}</h3>
                  <p className="text-sm text-white/70">{format(new Date(viewingReport.date), 'MMMM d, yyyy')}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReplaceFile(viewingReport.id);
                    }}
                    className="p-2.5 rounded-xl bg-surface/50 backdrop-blur-sm hover:bg-surface transition-colors text-white"
                    title="Replace File"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                  <a
                    href={getFullFileUrl(viewingReport.fileUrl)}
                    download
                    className="p-2.5 rounded-xl bg-surface/50 backdrop-blur-sm hover:bg-surface transition-colors text-white"
                    title="Download"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Download className="w-5 h-5" />
                  </a>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Delete this report?')) {
                        deleteReportMutation.mutate(viewingReport.id);
                      }
                    }}
                    className="p-2.5 rounded-xl bg-surface/50 backdrop-blur-sm hover:bg-[#FFBFA3]/20 transition-colors text-[#FF9A76]"
                    title="Delete"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowViewModal(false);
                      setViewingReport(null);
                    }}
                    className="p-2.5 rounded-xl bg-surface/50 backdrop-blur-sm hover:bg-surface transition-colors text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="flex-1 bg-surface/20 backdrop-blur-sm rounded-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
                {viewingReport.fileType === 'pdf' ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <button
                      onClick={() => window.open(getFullFileUrl(viewingReport.fileUrl), '_blank')}
                      className="px-8 py-4 bg-gradient-to-br from-[#7B6CFF] to-[#3A2E91] text-white rounded-xl hover:scale-105 transition-all shadow-lg flex items-center gap-3"
                    >
                      <FileText className="w-6 h-6" />
                      <span className="font-medium">Open PDF in New Tab</span>
                    </button>
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-4">
                    <img
                      src={getFullFileUrl(viewingReport.fileUrl)}
                      alt={viewingReport.title}
                      className="max-w-full max-h-full object-contain rounded-xl"
                    />
                  </div>
                )}
              </div>
              {viewingReport.notes && (
                <div className="mt-4 p-4 bg-surface/50 backdrop-blur-sm rounded-xl">
                  <p className="text-sm text-white/90">{viewingReport.notes}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;