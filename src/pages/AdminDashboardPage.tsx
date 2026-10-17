import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Calendar,
  Bell,
  Users,
  HeartHandshake,
  Mail,
  Settings,
  LogOut,
  Plus,
  Trash2,
  CheckCircle,
  Upload,
  Database,
  ExternalLink,
  Save,
  RotateCcw,
  MessageSquare,
  MessageCircle,
  Phone,
  Search,
  Download,
  Copy,
  Check,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  MapPin,
  ChevronDown,
  Tag,
  Shield,
  BookOpen,
  FileText,
  Target,
  Pencil,
  Folder,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DataService, resetToDefaultData } from '../services/dataService';
import { uploadEventPhoto, deleteEventPhoto, validateImageFile } from '../services/storageService';
import {
  EventItem,
  PhotoAlbum,
  GalleryImage,
  Announcement,
  CommitteeMember,
  VolunteerApplication,
  ContactMessage,
  WebsiteSettings
} from '../types';

interface AdminDashboardPageProps {
  events: EventItem[];
  photoAlbums?: PhotoAlbum[];
  galleryImages: GalleryImage[];
  announcements: Announcement[];
  committee: CommitteeMember[];
  volunteerApps: VolunteerApplication[];
  contactMessages: ContactMessage[];
  settings: WebsiteSettings;
  onRefreshData: () => void;
  onNavigateHome: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  events,
  photoAlbums = [],
  galleryImages,
  announcements,
  committee,
  volunteerApps,
  contactMessages,
  settings,
  onRefreshData,
  onNavigateHome,
}) => {
  const { logout, isSupabaseConnected } = useAuth();
  const [activeTab, setActiveTab] = useState<
    'inquiries' | 'albums' | 'gallery' | 'events' | 'about' | 'announcements' | 'committee' | 'volunteers' | 'contacts' | 'settings'
  >('inquiries');

  // Inquiries Filters, Search & Template State
  const [inquirySearch, setInquirySearch] = useState('');
  const [inquirySubFilter, setInquirySubFilter] = useState<'all' | 'contacts' | 'volunteers' | 'unread' | 'resolved'>('all');
  const [inquiryStatusFilter, _setInquiryStatusFilter] = useState<'all' | 'pending' | 'contacted' | 'resolved'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTemplateMsgId, setActiveTemplateMsgId] = useState<string | null>(null);

  // Photo Upload State
  const [newPhoto, setNewPhoto] = useState({
    title: '',
    caption: '',
    album_id: '',
    category: 'garba' as GalleryImage['category'],
    year: '२०२४',
    description: '',
    image_url: '',
  });
  const [selectedPhotoFile, setSelectedPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoUploadProgress, setPhotoUploadProgress] = useState<number>(0);

  // Photo Album Management State
  const [newAlbum, setNewAlbum] = useState({
    title: '',
    event_name: '',
    date: '',
    description: '',
    cover_image_url: '',
    category: 'garba' as PhotoAlbum['category'],
    year: '२०२४',
  });
  const [selectedAlbumCoverFile, setSelectedAlbumCoverFile] = useState<File | null>(null);
  const [albumCoverPreview, setAlbumCoverPreview] = useState<string>('');
  const [albumUploading, setAlbumUploading] = useState(false);
  const [albumUploadProgress, setAlbumUploadProgress] = useState(0);
  const [editingAlbum, setEditingAlbum] = useState<PhotoAlbum | null>(null);

  // New Event State
  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'garba' as EventItem['category'],
    category_label: 'उत्सव व संस्कृती',
    tradition_years: '',
    year: '२०२४',
    image_url: '/images/garba.jpg',
    status: 'published' as EventItem['status'],
    short_desc: '',
    full_desc: '',
    date_text: '',
    location: 'नागपूर',
  });
  const [selectedEventCoverFile, setSelectedEventCoverFile] = useState<File | null>(null);
  const [eventCoverPreview, setEventCoverPreview] = useState<string>('');
  const [eventUploading, setEventUploading] = useState(false);
  const [eventUploadProgress, setEventUploadProgress] = useState(0);

  // Modal Upload State
  const [modalUploading, setModalUploading] = useState(false);
  const [modalUploadProgress, setModalUploadProgress] = useState(0);

  // Settings State
  const [settingsForm, setSettingsForm] = useState<WebsiteSettings>(settings);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Sync settingsForm with incoming settings prop
  React.useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  // New Announcement
  const [newAnn, setNewAnn] = useState({
    title: '',
    content: '',
    badge: 'महत्त्वाची सूचना',
    publish_date: new Date().toLocaleDateString('mr-IN'),
  });

  // New Committee Member
  const [newMember, setNewMember] = useState({
    name: '',
    designation: '',
    role_category: 'core' as CommitteeMember['role_category'],
    phone: '',
    photo_url: '/images/logo.jpg',
  });

  // Editing Modals State
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [editingMember, setEditingMember] = useState<CommitteeMember | null>(null);
  const [editingPhoto, setEditingPhoto] = useState<GalleryImage | null>(null);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);

  // Cloud Database (Supabase) Sync State
  const initialCloud = DataService.getCloudConfig();
  const [cloudUrl, setCloudUrl] = useState(initialCloud.url);
  const [cloudKey, setCloudKey] = useState(initialCloud.anonKey);
  const [cloudTesting, setCloudTesting] = useState(false);
  const [cloudStatusMsg, setCloudStatusMsg] = useState<{ text: string; isError?: boolean } | null>(null);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudSyncMsg, setCloudSyncMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const handleSaveAndTestCloud = async (e: React.FormEvent) => {
    e.preventDefault();
    setCloudTesting(true);
    setCloudStatusMsg(null);
    const saveRes = DataService.saveCloudConfig(cloudUrl, cloudKey);
    if (!saveRes.success) {
      setCloudTesting(false);
      setCloudStatusMsg({ text: saveRes.error || 'अवैध क्रेडेंशियल्स', isError: true });
      return;
    }
    const testRes = await DataService.testCloudConnection();
    setCloudTesting(false);
    setCloudStatusMsg({ text: testRes.message, isError: !testRes.success });
    if (testRes.success) {
      onRefreshData();
    }
  };

  const handleSyncAllToCloud = async () => {
    if (!confirm('या मोबाईलमधील सर्व बदल (माहिती, उपक्रम, फोटो) Supabase क्लाउडवर पाठवायचे आहेत का? यामुळे हे बदल सर्व मोबाईलवर दिसू लागतील.')) return;
    setCloudSyncing(true);
    setCloudSyncMsg(null);
    const res = await DataService.syncAllLocalDataToSupabase();
    setCloudSyncing(false);
    setCloudSyncMsg({ text: res.message, isError: !res.success });
    if (res.success) {
      onRefreshData();
    }
  };

  const handleDisconnectCloud = () => {
    if (!confirm('क्लाउड डेटाबेस जोडणी काढायची आहे का? त्यानंतर बदल फक्त याच डिव्हाइसवर स्थानिकपणे सेव्ह होतील.')) return;
    DataService.clearCloudConfig();
    setCloudUrl('');
    setCloudKey('');
    setCloudStatusMsg({ text: 'क्लाउड जोडणी काढण्यात आली. आता स्थानिक मोड सक्रिय आहे.', isError: false });
    onRefreshData();
  };

  const handleExportBackup = () => {
    const jsonStr = DataService.exportAllDataAsJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shivaji_brigade_data_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const res = DataService.importAllDataFromJson(text);
      if (res.success) {
        alert(res.message);
        onRefreshData();
      } else {
        alert(res.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Handle local image file selection with validation and instant preview
  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }
      setSelectedPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPhotoPreview(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEventCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }
      setSelectedEventCoverFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEventCoverPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditEventFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingEvent) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }
      setModalUploading(true);
      setModalUploadProgress(20);
      const uploadRes = await uploadEventPhoto(file, 'events', (pct) => {
        setModalUploadProgress(pct);
      });
      setModalUploading(false);
      if (uploadRes.success && uploadRes.publicUrl) {
        setEditingEvent((prev) => (prev ? { ...prev, image_url: uploadRes.publicUrl! } : null));
      } else {
        alert(uploadRes.error || 'फोटो अपलोड करताना त्रुटी आली.');
      }
    }
  };

  const handleEditMemberPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingMember) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }
      setModalUploading(true);
      setModalUploadProgress(20);
      const uploadRes = await uploadEventPhoto(file, 'committee', (pct) => {
        setModalUploadProgress(pct);
      });
      setModalUploading(false);
      if (uploadRes.success && uploadRes.publicUrl) {
        setEditingMember((prev) => (prev ? { ...prev, photo_url: uploadRes.publicUrl! } : null));
      } else {
        alert(uploadRes.error || 'सदस्याचा फोटो अपलोड करताना त्रुटी आली.');
      }
    }
  };

  const handleEditPhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingPhoto) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }
      setModalUploading(true);
      setModalUploadProgress(20);
      const uploadRes = await uploadEventPhoto(file, 'gallery', (pct) => {
        setModalUploadProgress(pct);
      });
      setModalUploading(false);
      if (uploadRes.success && uploadRes.publicUrl) {
        setEditingPhoto((prev) => (prev ? { ...prev, image_url: uploadRes.publicUrl! } : null));
      } else {
        alert(uploadRes.error || 'फोटो अपलोड करताना त्रुटी आली.');
      }
    }
  };

  const handleEditAlbumFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingAlbum) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }
      setModalUploading(true);
      setModalUploadProgress(20);
      const uploadRes = await uploadEventPhoto(file, 'albums', (pct) => {
        setModalUploadProgress(pct);
      });
      setModalUploading(false);
      if (uploadRes.success && uploadRes.publicUrl) {
        setEditingAlbum((prev) => (prev ? { ...prev, cover_image_url: uploadRes.publicUrl! } : null));
      } else {
        alert(uploadRes.error || 'अल्बम कव्हर फोटो अपलोड करताना त्रुटी आली.');
      }
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhoto.title.trim()) {
      alert('कृपया फोटोचे शीर्षक प्रविष्ट करा');
      return;
    }

    let finalImageUrl = newPhoto.image_url.trim();

    // If a local file was selected, upload directly to Supabase Storage bucket 'event-photos'
    if (selectedPhotoFile) {
      setPhotoUploading(true);
      setPhotoUploadProgress(15);
      const uploadRes = await uploadEventPhoto(selectedPhotoFile, 'gallery', (pct) => {
        setPhotoUploadProgress(pct);
      });

      if (!uploadRes.success || !uploadRes.publicUrl) {
        setPhotoUploading(false);
        alert(uploadRes.error || 'फोटो Supabase स्टोरेजवर अपलोड करताना त्रुटी आली.');
        return;
      }
      finalImageUrl = uploadRes.publicUrl;
    }

    if (!finalImageUrl) {
      alert('कृपया फोटो निवडा किंवा फोटोची लिंक द्या');
      return;
    }

    setPhotoUploading(true);
    const categoryLabels: Record<string, string> = {
      garba: 'गरबा महोत्सव',
      'dahi-handi': 'दहीहंडी उत्सव',
      'blood-donation': 'रक्तदान शिबिर',
      'tree-plantation': 'वृक्षारोपण',
      community: 'सामूहिक सोहळे',
      vip: 'मान्यवर व सत्कार (VIP)',
      other: 'इतर उपक्रम',
    };

    try {
      await DataService.addGalleryImage({
        title: newPhoto.title.trim(),
        caption: newPhoto.caption.trim(),
        album_id: newPhoto.album_id || undefined,
        category: newPhoto.category,
        category_label: categoryLabels[newPhoto.category] || 'उपक्रम',
        year: newPhoto.year,
        image_url: finalImageUrl,
        description: newPhoto.description.trim(),
        is_featured: false,
        order_index: galleryImages.length + 1,
      });

      setNewPhoto({
        title: '',
        caption: '',
        album_id: '',
        category: 'garba',
        year: '२०२४',
        description: '',
        image_url: '',
      });
      setSelectedPhotoFile(null);
      setPhotoPreview('');
      setPhotoUploadProgress(0);
      onRefreshData();
      alert('नवीन फोटो Supabase डेटाबेस आणि स्टोरेजमध्ये यशस्वीरीत्या जोडला गेला!');
    } catch (err) {
      console.error(err);
      alert('फोटो जोडताना अडचण आली: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleDeletePhoto = async (id: string, imageUrl?: string) => {
    if (confirm('हा फोटो गॅलरीतून कायमचा हटवायचा आहे का?')) {
      if (imageUrl && imageUrl.includes('event-photos')) {
        await deleteEventPhoto(imageUrl);
      }
      await DataService.deleteGalleryImage(id);
      onRefreshData();
    }
  };

  // Photo Album Handlers
  const handleAlbumCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }
      setSelectedAlbumCoverFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAlbumCoverPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlbum.title.trim()) {
      alert('कृपया अल्बमचे शीर्षक प्रविष्ट करा.');
      return;
    }

    let coverUrl = newAlbum.cover_image_url.trim();

    if (selectedAlbumCoverFile) {
      setAlbumUploading(true);
      setAlbumUploadProgress(20);
      const uploadRes = await uploadEventPhoto(selectedAlbumCoverFile, 'albums', (pct) => {
        setAlbumUploadProgress(pct);
      });
      if (!uploadRes.success || !uploadRes.publicUrl) {
        setAlbumUploading(false);
        alert(uploadRes.error || 'अल्बम कव्हर फोटो अपलोड करताना त्रुटी आली.');
        return;
      }
      coverUrl = uploadRes.publicUrl;
    }

    setAlbumUploading(true);
    try {
      await DataService.addPhotoAlbum({
        title: newAlbum.title.trim(),
        event_name: newAlbum.event_name.trim() || undefined,
        date: newAlbum.date.trim() || undefined,
        description: newAlbum.description.trim() || undefined,
        cover_image_url: coverUrl || '/images/hero_banner.jpg',
        category: newAlbum.category,
        year: newAlbum.year,
      });

      setNewAlbum({
        title: '',
        event_name: '',
        date: '',
        description: '',
        cover_image_url: '',
        category: 'garba',
        year: '२०२४',
      });
      setSelectedAlbumCoverFile(null);
      setAlbumCoverPreview('');
      setAlbumUploadProgress(0);
      onRefreshData();
      alert('नवीन फोटो अल्बम यशस्वीरीत्या तयार करण्यात आला!');
    } catch (err) {
      alert('अल्बम तयार करताना त्रुटी: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setAlbumUploading(false);
    }
  };

  const handleDeleteAlbum = async (id: string, coverUrl?: string) => {
    if (!confirm('हा फोटो अल्बम कायमचा हटवायचा आहे का?')) return;
    try {
      if (coverUrl && coverUrl.includes('event-photos')) {
        await deleteEventPhoto(coverUrl);
      }
      await DataService.deletePhotoAlbum(id);
      onRefreshData();
      alert('अल्बम यशस्वीरीत्या हटवण्यात आला!');
    } catch (err) {
      alert('अल्बम हटवताना त्रुटी: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleUpdateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAlbum) return;
    try {
      await DataService.updatePhotoAlbum(editingAlbum.id, editingAlbum);
      setEditingAlbum(null);
      onRefreshData();
      alert('अल्बम यशस्वीरीत्या अपडेट करण्यात आला!');
    } catch (err) {
      alert('अल्बम अपडेट करताना त्रुटी: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title.trim() || !newEvent.short_desc.trim()) {
      alert('कृपया उपक्रमाचे शीर्षक आणि थोडक्यात माहिती भरा.');
      return;
    }

    let finalImageUrl = newEvent.image_url.trim() || '/images/garba.jpg';

    if (selectedEventCoverFile) {
      setEventUploading(true);
      setEventUploadProgress(20);
      const uploadRes = await uploadEventPhoto(selectedEventCoverFile, 'events', (pct) => {
        setEventUploadProgress(pct);
      });
      if (!uploadRes.success || !uploadRes.publicUrl) {
        setEventUploading(false);
        alert(uploadRes.error || 'उपक्रमाचा कव्हर फोटो अपलोड करताना त्रुटी आली.');
        return;
      }
      finalImageUrl = uploadRes.publicUrl;
    }

    setEventUploading(true);
    try {
      const slug = newEvent.title.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now();
      await DataService.addEvent({
        ...newEvent,
        image_url: finalImageUrl,
        slug,
        is_featured: true,
        published: true,
      });
      setNewEvent({
        title: '',
        category: 'garba',
        category_label: 'उत्सव व संस्कृती',
        tradition_years: '',
        year: '२०२४',
        image_url: '/images/garba.jpg',
        status: 'published',
        short_desc: '',
        full_desc: '',
        date_text: '',
        location: 'नागपूर',
      });
      setSelectedEventCoverFile(null);
      setEventCoverPreview('');
      setEventUploadProgress(0);
      onRefreshData();
      alert('नवीन उपक्रम यशस्वीरीत्या जोडला गेला!');
    } catch (err) {
      alert('उपक्रम जोडताना त्रुटी: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setEventUploading(false);
    }
  };

  const handleDeleteEvent = async (id: string, imageUrl?: string) => {
    if (confirm('हा उपक्रम हटवायचा आहे का?')) {
      try {
        if (imageUrl && imageUrl.includes('event-photos')) {
          await deleteEventPhoto(imageUrl);
        }
        await DataService.deleteEvent(id);
        onRefreshData();
        alert('उपक्रम यशस्वीरीत्या हटवण्यात आला!');
      } catch (err) {
        alert('उपक्रम हटवताना त्रुटी: ' + (err instanceof Error ? err.message : String(err)));
      }
    }
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnn.title.trim() || !newAnn.content.trim()) return;
    await DataService.addAnnouncement({
      title: newAnn.title,
      content: newAnn.content,
      badge: newAnn.badge,
      publish_date: newAnn.publish_date,
      is_active: true,
    });
    setNewAnn({
      title: '',
      content: '',
      badge: 'महत्त्वाची सूचना',
      publish_date: new Date().toLocaleDateString('mr-IN'),
    });
    onRefreshData();
  };

  const handleDeleteAnnouncement = async (id: string) => {
    await DataService.deleteAnnouncement(id);
    onRefreshData();
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name.trim() || !newMember.designation.trim()) return;
    await DataService.addCommitteeMember({
      name: newMember.name,
      designation: newMember.designation,
      role_category: newMember.role_category,
      phone: newMember.phone || undefined,
      photo_url: newMember.photo_url || '/images/logo.jpg',
      order_index: committee.length + 1,
    });
    setNewMember({
      name: '',
      designation: '',
      role_category: 'core',
      phone: '',
      photo_url: '/images/logo.jpg',
    });
    onRefreshData();
  };

  const handleDeleteMember = async (id: string) => {
    if (confirm('सदस्य हटवायचे आहे का?')) {
      await DataService.deleteCommitteeMember(id);
      onRefreshData();
    }
  };

  const handleVolunteerStatus = async (id: string, status: 'pending' | 'contacted' | 'approved') => {
    await DataService.updateVolunteerStatus(id, status);
    onRefreshData();
  };

  const handleSaveSettings = async (e?: React.SyntheticEvent) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }
    const updated = await DataService.updateSettings(settingsForm);
    setSettingsForm(updated);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3000);
    onRefreshData();
  };

  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    await DataService.updateEvent(editingEvent.id, editingEvent);
    setEditingEvent(null);
    onRefreshData();
    alert('उपक्रमाची माहिती यशस्वीरीत्या अद्ययावत झाली!');
  };

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    await DataService.updateCommitteeMember(editingMember.id, editingMember);
    setEditingMember(null);
    onRefreshData();
    alert('कार्यकारणी सदस्याची माहिती यशस्वीरीत्या अद्ययावत झाली!');
  };

  const handleUpdatePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;
    await DataService.updateGalleryImage(editingPhoto.id, editingPhoto);
    setEditingPhoto(null);
    onRefreshData();
    alert('गॅलरी फोटोची माहिती यशस्वीरीत्या अद्ययावत झाली!');
  };

  const handleUpdateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnnouncement) return;
    await DataService.updateAnnouncement(editingAnnouncement.id, editingAnnouncement);
    setEditingAnnouncement(null);
    onRefreshData();
    alert('सूचना यशस्वीरीत्या अद्ययावत झाली!');
  };

  const handleResetData = () => {
    if (confirm('सर्व डेटा पूर्वनिर्धारित (Default) मराठी डेटावर रिसेट करायचा आहे का?')) {
      resetToDefaultData();
      onRefreshData();
      alert('डेटा रिसेट झाला!');
    }
  };

  const handleResetAboutToDefault = () => {
    if (confirm('आमच्याबद्दल माहितीचे सर्व मजकूर मूळ (Default) स्वरूपात रिसेट करायचे का?')) {
      setSettingsForm((prev) => ({
        ...prev,
        about_title: 'आमच्याबद्दल माहिती',
        about_subtitle: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर — १७ वर्षांची अविरत समाजसेवा आणि संस्कृती जतन',
        about_history_heading: 'छत्रपती शिवाजी महाराजांच्या लोककल्याणकारी विचारांची प्रेरणा',
        about_history_p1: "नागपूरच्या ऐतिहासिक भूमीत २००७ साली काही निष्ठावंत आणि समाजहितैषी तरुणांनी एकत्र येऊन 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना' ची स्थापना केली. या संघटनेचा मूळ उद्देश केवळ सण-उत्सव साजरे करणे नव्हे, तर उत्सवांच्या माध्यमातून समाजप्रबोधन, संस्कृती जतन आणि गरजूंची सेवा करणे हा राहिला आहे.",
        about_history_p2: 'गेल्या १७ वर्षांत संघटनेने नागपुरात भव्य गरबा महोत्सवाचे यशस्वी आयोजन करून एक सुरक्षित आणि कौटुंबिक वातावरण निर्माण केले आहे. त्याचप्रमाणे ३ वर्षांपासून आयोजित होणारा भव्य दहीहंडी उत्सव संपूर्ण विदर्भात नावाजला जात आहे.',
        about_vision: 'एक असा सुसंस्कृत, स्वावलंबी आणि जागरूक समाज घडवणे, जिथे प्रत्येक युवकामध्ये छत्रपती शिवाजी महाराजांचे शौर्य, नीतिमत्ता आणि लोककल्याणकारी विचार रुजलेले असतील.',
        about_mission: 'नागपूर व विदर्भातील उपेक्षित घटकांना शिक्षण, आरोग्य, आपत्कालीन मदत पुरवणे आणि पारंपारिक उत्सवांच्या माध्यमातून युवकांमध्ये राष्ट्रभक्ती व सामाजिक ऐक्य जागवणे.',
        about_values: 'पारदर्शकता, बंधुभाव, महिलांचा सन्मान, निस्वार्थ सेवा आणि निसर्गाचे संरक्षण हे संघटनेच्या प्रत्येक कार्याचे मूलभूत अधिष्ठान आहे.',
        about_tag1: 'बिगर राजकीय संघटना',
        about_tag2: 'सर्वधर्मीय सामाजिक ऐक्य',
        about_tag3: 'युवक सक्षमीकरण',
      }));
    }
  };

  // =========================================================================
  // INQUIRIES & LEADS COMPUTATIONS & HANDLERS
  // =========================================================================
  const unreadContactCount = contactMessages.filter((m) => !m.is_read).length;
  const pendingVolunteerCount = volunteerApps.filter((v) => v.status === 'pending').length;
  const _contactedCount = volunteerApps.filter((v) => v.status === 'contacted').length;
  const resolvedCount = contactMessages.filter((m) => m.is_read).length + volunteerApps.filter((v) => v.status === 'approved').length;
  const totalPendingInquiries = unreadContactCount + pendingVolunteerCount;
  const totalInquiries = contactMessages.length + volunteerApps.length;

  const handleToggleContactRead = async (id: string, currentRead: boolean) => {
    await DataService.markContactMessageRead(id, !currentRead);
    onRefreshData();
  };

  const handleMarkAllContactsRead = async () => {
    if (confirm('सर्व न वाचलेले संपर्क संदेश वाचले म्हणून चिन्हांकित करायचे का?')) {
      for (const msg of contactMessages) {
        if (!msg.is_read) {
          await DataService.markContactMessageRead(msg.id, true);
        }
      }
      onRefreshData();
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (confirm('हा संपर्क संदेश कायमचा हटवायचा आहे का?')) {
      await DataService.deleteContactMessage(id);
      onRefreshData();
    }
  };

  const handleDeleteVolunteer = async (id: string) => {
    if (confirm('हा स्वयंसेवक अर्ज कायमचा हटवायचा आहे का?')) {
      await DataService.deleteVolunteerApplication(id);
      onRefreshData();
    }
  };

  const handleCopyInquiryInfo = (text: string, id: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleSendWhatsApp = (mobile: string, name: string, customText?: string) => {
    const cleanNumber = mobile.replace(/\D/g, '');
    const finalNumber = cleanNumber.startsWith('91') ? cleanNumber : `91${cleanNumber}`;
    const defaultText = `जय शिवराय! नमस्कार ${name} जी,\n\nश्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर कडून आपल्या चौकशीबाबत संपर्क करत आहोत.`;
    const textToSend = customText || defaultText;
    window.open(`https://wa.me/${finalNumber}?text=${encodeURIComponent(textToSend)}`, '_blank');
  };

  const handleExportCSV = () => {
    const headers = ['प्रकार', 'तारीख', 'नाव', 'मोबाईल', 'ई-मेल', 'विषय/कार्यक्षेत्र', 'संदेश/माहिती', 'स्थिती'];
    const contactRows = contactMessages.map((c) => [
      'नागरिक संपर्क संदेश',
      new Date(c.created_at).toLocaleDateString('mr-IN'),
      `"${(c.full_name || '').replace(/"/g, '""')}"`,
      `"${c.mobile}"`,
      `"${c.email || '-'}"`,
      `"${(c.subject || '').replace(/"/g, '""')}"`,
      `"${(c.message || '').replace(/"/g, '""')}"`,
      c.is_read ? 'वाचले' : 'नवीन / न वाचलेले'
    ]);
    const volunteerRows = volunteerApps.map((v) => [
      'स्वयंसेवक नोंदणी अर्ज',
      new Date(v.created_at).toLocaleDateString('mr-IN'),
      `"${(v.full_name || '').replace(/"/g, '""')}"`,
      `"${v.mobile}"`,
      `"${v.email || '-'}"`,
      `"${(v.interest_areas || []).join(', ').replace(/"/g, '""')}"`,
      `"${(v.message || `वय: ${v.age}, रक्तगट: ${v.blood_group || '-'}, पत्ता: ${v.address}`).replace(/"/g, '""')}"`,
      v.status === 'approved' ? 'मंजूर' : v.status === 'contacted' ? 'संपर्क केला' : 'प्रलंबित'
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...contactRows.map((r) => r.join(',')), ...volunteerRows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shivaji-brigade-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const formatInquiryDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleString('mr-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const getRelativeTime = (isoString: string) => {
    try {
      const diff = Date.now() - new Date(isoString).getTime();
      const minutes = Math.floor(diff / (1000 * 60));
      if (minutes < 60) return `${Math.max(1, minutes)} मि. पूर्वी`;
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return `${hours} तासांपूर्वी`;
      const days = Math.floor(hours / 24);
      if (days === 1) return 'काल';
      return `${days} दिवसांपूर्वी`;
    } catch {
      return '';
    }
  };

  const QUICK_TEMPLATES = [
    {
      id: 'garba',
      title: 'गरबा महोत्सव माहिती',
      desc: 'पासेस व नवरात्र महोत्सवाचे नियम',
      getText: (name: string) =>
        `जय शिवराय! नमस्कार ${name} जी,\n\nश्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर कडून संपर्क करत आहोत. यंदाच्या १७ व्या भव्य कौटुंबिक गरबा महोत्सवाच्या पासेस व सहभागाविषयी आपली चौकशी प्राप्त झाली आहे.\n\nअधिक माहिती व पासेस संदर्भात आमचे प्रतिनिधी लवकरच आपल्याशी संपर्क करतील किंवा आपण आमच्या पारडी, नागपूर कार्यालयाशी संपर्क साधू शकता.\n\n॥ जय भवानी जय शिवाजी ॥ 🚩`
    },
    {
      id: 'dahihandi',
      title: 'दहीहंडी सहभाग माहिती',
      desc: 'गोविंदा पथक नावनोंदणी व नियम',
      getText: (name: string) =>
        `जय शिवराय! नमस्कार ${name} जी,\n\nश्री छत्रपती शिवाजी ब्रिगेड नागपूरच्या ३ ऱ्या भव्य दहीहंडी उत्सवामध्ये गोविंदा पथक सहभागाबाबत आपली विचारणा प्राप्त झाली. यंदाच्या भव्य दहीहंडी उत्सवाची नियमावली व नोंदणी प्रक्रिया सुरू झाली आहे. अधिक माहितीसाठी आपण संस्थेच्या कार्यालयात संपर्क साधावा.\n\n॥ जय शिवराय ॥ 🚩`
    },
    {
      id: 'volunteer',
      title: 'स्वयंसेवक स्वागत संदेश',
      desc: 'संस्थेत सहभाग व पुढील बैठक',
      getText: (name: string) =>
        `जय शिवराय! नमस्कार ${name} जी,\n\nश्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर मध्ये स्वयंसेवक म्हणून सहभागासाठी आपण नोंदणी केल्याबद्दल आपले मनःपूर्वक आभार व स्वागत! छत्रपती शिवरायांच्या प्रेरणेतून समाजकार्य करण्याच्या आपल्या या भावनेचा आम्हाला सार्थ अभिमान आहे.\n\nपुढील बैठक व उपक्रमाची रूपरेषा लवकरच कळवली जाईल.\n\nआपली संघटना - आपली ताकद! 🚩`
    },
    {
      id: 'general',
      title: 'सामान्य प्रतिसाद',
      desc: 'चौकशी नोंद व धन्यवाद',
      getText: (name: string) =>
        `जय शिवराय! नमस्कार ${name} जी,\n\nश्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर कडून आपल्या चौकशी संदेशाबद्दल धन्यवाद. आपल्या विचारणेची नोंद घेतली असून आमची टीम आपल्या प्रश्नाचे निवारण करण्यासाठी सदैव तत्पर आहे.\n\nमुख्यालय: पारडी, नागपूर.\n॥ जय शिवराय ॥ 🚩`
    }
  ];

  type UnifiedInquiry =
    | {
        kind: 'contact';
        id: string;
        fullName: string;
        mobile: string;
        email?: string;
        title: string;
        message: string;
        extraInfo?: string;
        interests?: string[];
        status: 'pending' | 'resolved';
        isRead: boolean;
        createdAt: string;
        raw: ContactMessage;
      }
    | {
        kind: 'volunteer';
        id: string;
        fullName: string;
        mobile: string;
        email?: string;
        title: string;
        message: string;
        extraInfo?: string;
        interests?: string[];
        status: 'pending' | 'contacted' | 'approved';
        isRead: boolean;
        createdAt: string;
        raw: VolunteerApplication;
      };

  const unifiedInquiries: UnifiedInquiry[] = [
    ...contactMessages.map((c) => ({
      kind: 'contact' as const,
      id: c.id,
      fullName: c.full_name,
      mobile: c.mobile,
      email: c.email,
      title: c.subject || 'सामान्य चौकशी संदेश',
      message: c.message,
      extraInfo: undefined,
      interests: undefined,
      status: (c.is_read ? 'resolved' : 'pending') as 'pending' | 'resolved',
      isRead: c.is_read,
      createdAt: c.created_at,
      raw: c,
    })),
    ...volunteerApps.map((v) => ({
      kind: 'volunteer' as const,
      id: v.id,
      fullName: v.full_name,
      mobile: v.mobile,
      email: v.email,
      title: `स्वयंसेवक अर्ज (वय: ${v.age}, रक्तगट: ${v.blood_group || 'अज्ञात'})`,
      message: v.message || 'महाराजांच्या प्रेरणेने समाजसेवेसाठी स्वयंसेवक म्हणून सहभाग नोंदवला आहे.',
      extraInfo: `पत्ता: ${v.address}${v.occupation ? ` • व्यवसाय: ${v.occupation}` : ''}`,
      interests: v.interest_areas,
      status: v.status,
      isRead: v.status !== 'pending',
      createdAt: v.created_at,
      raw: v,
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const filteredInquiries = unifiedInquiries.filter((item) => {
    if (inquirySubFilter === 'contacts' && item.kind !== 'contact') return false;
    if (inquirySubFilter === 'volunteers' && item.kind !== 'volunteer') return false;
    if (inquirySubFilter === 'unread' && item.isRead) return false;
    if (inquirySubFilter === 'resolved' && !item.isRead && item.status === 'pending') return false;

    if (inquiryStatusFilter === 'pending' && (item.isRead || item.status !== 'pending')) return false;
    if (inquiryStatusFilter === 'contacted' && item.status !== 'contacted') return false;
    if (inquiryStatusFilter === 'resolved' && (item.status !== 'resolved' && item.status !== 'approved')) return false;

    if (inquirySearch.trim()) {
      const q = inquirySearch.toLowerCase().trim();
      const match =
        item.fullName.toLowerCase().includes(q) ||
        item.mobile.toLowerCase().includes(q) ||
        (item.email && item.email.toLowerCase().includes(q)) ||
        item.title.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        (item.extraInfo && item.extraInfo.toLowerCase().includes(q)) ||
        (item.interests && item.interests.some((i) => i.toLowerCase().includes(q)));
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-stone-100/70 pb-20">
      {/* Top Admin Header */}
      <div className="bg-maroon-900 text-white px-4 py-3 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img src="/images/logo.jpg" alt="Logo" className="w-10 h-10 rounded-full border border-amber-400" />
            <div>
              <div className="font-extrabold text-sm sm:text-base leading-tight">
                प्रशासक नियंत्रण कक्ष (Admin Dashboard)
              </div>
              <div className="text-[11px] text-amber-300">
                श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onNavigateHome}
              className="hidden sm:flex items-center space-x-1 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
              <span>वेबसाइट पहा</span>
            </button>
            <button
              onClick={() => {
                logout();
                onNavigateHome();
              }}
              className="flex items-center space-x-1 text-xs bg-rose-600 hover:bg-rose-700 px-3 py-1.5 rounded-lg font-bold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>लॉगआउट</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Admin Workspace */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Device Sync Status Notice */}
        {!isSupabaseConnected && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 mb-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900">
            <div className="flex items-start sm:items-center space-x-3">
              <div className="p-2 bg-amber-200 text-amber-800 rounded-xl shrink-0 mt-0.5 sm:mt-0">
                <AlertCircle className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-maroon-900">
                  📱 सध्या बदल फक्त याच मोबाईलमध्ये सेव्ह होत आहेत (स्थानिक मोड)
                </h4>
                <p className="text-[11px] sm:text-xs text-stone-600 mt-0.5">
                  इतर सर्व लोकांच्या मोबाईल व संगणकावर बदल लाईव्ह दिसण्यासाठी खाली 'सेटिंग्ज' टॅबमध्ये Supabase जोडा किंवा १-क्लिक सिंक करा.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('settings')}
              className="bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl transition-colors shrink-0 shadow-sm cursor-pointer"
            >
              डेटाबेस सेटिंग्ज पहा →
            </button>
          </div>
        )}
        {/* Quick Pending Inquiries Alert Banner */}
        {totalPendingInquiries > 0 && activeTab !== 'inquiries' && (
          <div className="bg-gradient-to-r from-amber-500 via-saffron-600 to-amber-600 text-white rounded-2xl p-4 mb-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-white/20 rounded-xl">
                <Bell className="w-5 h-5 text-white animate-bounce" />
              </div>
              <div>
                <div className="font-extrabold text-sm sm:text-base">
                  नवीन चौकशी व संपर्क संदेश प्राप्त झाले आहेत!
                </div>
                <div className="text-xs text-amber-100 mt-0.5">
                  {unreadContactCount} न वाचलेले संपर्क संदेश आणि {pendingVolunteerCount} प्रलंबित स्वयंसेवक अर्ज कृतीसाठी बाकी आहेत.
                </div>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('inquiries')}
              className="bg-white text-saffron-700 hover:bg-amber-50 text-xs font-bold px-4 py-2 rounded-xl shadow transition-colors whitespace-nowrap self-start sm:self-auto flex items-center space-x-1.5"
            >
              <MessageSquare className="w-4 h-4 text-saffron-600" />
              <span>आताच सर्व चौकशी पहा</span>
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
          <button
            onClick={() => setActiveTab('inquiries')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all shadow-sm ${
              activeTab === 'inquiries'
                ? 'bg-gradient-to-r from-saffron-600 to-amber-600 text-white shadow-saffron ring-2 ring-amber-300'
                : 'bg-white text-maroon-900 hover:bg-amber-50 border border-amber-300'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>प्राप्त चौकशी व संदेश ({totalInquiries})</span>
            {totalPendingInquiries > 0 && (
              <span className="bg-rose-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full animate-pulse shadow">
                {totalPendingInquiries} नवीन
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('albums')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'albums'
                ? 'bg-saffron-600 text-white shadow-saffron'
                : 'bg-white text-stone-700 hover:bg-amber-50 border border-stone-200'
            }`}
          >
            <Folder className="w-4 h-4 text-amber-500" />
            <span>फोटो अल्बम्स ({photoAlbums.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('gallery')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'gallery'
                ? 'bg-saffron-600 text-white shadow-saffron'
                : 'bg-white text-stone-700 hover:bg-amber-50 border border-stone-200'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>फोटो गॅलरी व्यवस्थापन ({galleryImages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('events')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'events'
                ? 'bg-saffron-600 text-white shadow-saffron'
                : 'bg-white text-stone-700 hover:bg-amber-50 border border-stone-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>उत्सव व उपक्रम ({events.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('about')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'about'
                ? 'bg-gradient-to-r from-saffron-600 to-amber-600 text-white shadow-saffron ring-2 ring-amber-300'
                : 'bg-white text-stone-700 hover:bg-amber-50 border border-stone-200'
            }`}
          >
            <Shield className="w-4 h-4 text-amber-500" />
            <span>आमच्याबद्दल माहिती संपादन</span>
          </button>

          <button
            onClick={() => setActiveTab('volunteers')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'volunteers'
                ? 'bg-saffron-600 text-white shadow-saffron'
                : 'bg-white text-stone-700 hover:bg-amber-50 border border-stone-200'
            }`}
          >
            <HeartHandshake className="w-4 h-4" />
            <span>स्वयंसेवक अर्ज ({volunteerApps.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('contacts')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'contacts'
                ? 'bg-saffron-600 text-white shadow-saffron'
                : 'bg-white text-stone-700 hover:bg-amber-50 border border-stone-200'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>संपर्क संदेश ({contactMessages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('committee')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'committee'
                ? 'bg-saffron-600 text-white shadow-saffron'
                : 'bg-white text-stone-700 hover:bg-amber-50 border border-stone-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>कार्यकारणी ({committee.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('announcements')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'announcements'
                ? 'bg-saffron-600 text-white shadow-saffron'
                : 'bg-white text-stone-700 hover:bg-amber-50 border border-stone-200'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>सूचना ({announcements.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'settings'
                ? 'bg-saffron-600 text-white shadow-saffron'
                : 'bg-white text-stone-700 hover:bg-amber-50 border border-stone-200'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>वेबसाइट सेटिंग्ज व DB</span>
          </button>
        </div>

        {/* =========================================================================
            TAB 0: INQUIRIES & LEADS HUB (Dedicated Enquiries Management)
            ========================================================================= */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            {/* Top 4 KPI Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white rounded-2xl p-4 border border-amber-200 shadow-sm flex items-center space-x-3">
                <div className="p-3 bg-saffron-100 text-saffron-600 rounded-xl shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-stone-500">एकूण चौकशी व अर्ज</div>
                  <div className="text-xl sm:text-2xl font-black text-maroon-900 leading-tight">
                    {totalInquiries}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-rose-200 shadow-sm flex items-center space-x-3 relative overflow-hidden">
                <div className="p-3 bg-rose-100 text-rose-600 rounded-xl shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-stone-500">न वाचलेले संदेश</div>
                  <div className="text-xl sm:text-2xl font-black text-rose-600 leading-tight flex items-center space-x-1.5">
                    <span>{unreadContactCount}</span>
                    {unreadContactCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-amber-200 shadow-sm flex items-center space-x-3">
                <div className="p-3 bg-amber-100 text-amber-700 rounded-xl shrink-0">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-stone-500">प्रलंबित स्वयंसेवक</div>
                  <div className="text-xl sm:text-2xl font-black text-amber-700 leading-tight">
                    {pendingVolunteerCount}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-sm flex items-center space-x-3">
                <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl shrink-0">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-stone-500">सोडवलेले / मंजूर</div>
                  <div className="text-xl sm:text-2xl font-black text-emerald-700 leading-tight">
                    {resolvedCount}
                  </div>
                </div>
              </div>
            </div>

            {/* Filter, Search & Export Control Bar */}
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-stone-200/90 shadow-sm space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-maroon-900 flex items-center space-x-2">
                    <MessageSquare className="w-5 h-5 text-saffron-600" />
                    <span>नागरिकांच्या चौकशी व स्वयंसेवक अर्ज नियंत्रण कक्ष</span>
                  </h2>
                  <p className="text-stone-500 text-xs">
                    वेबसाइटवरून नागरिकांनी पाठवलेले सर्व प्रश्न, उत्सव माहिती विचारणा व स्वयंसेवक अर्ज येथे पहा आणि थेट व्हॉट्सॲपवर उत्तर द्या.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleExportCSV}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors border border-stone-300"
                    title="सर्व डेटा एक्सेल/CSV मध्ये सेव्ह करा"
                  >
                    <Download className="w-3.5 h-3.5 text-stone-600" />
                    <span>CSV एक्सेल डाऊनलोड</span>
                  </button>

                  {unreadContactCount > 0 && (
                    <button
                      onClick={handleMarkAllContactsRead}
                      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition-colors border border-amber-200"
                    >
                      <Eye className="w-3.5 h-3.5 text-amber-600" />
                      <span>सर्व वाचले करा</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Search Bar & Sub-Filters */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-stone-100">
                {/* Search Input */}
                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={inquirySearch}
                    onChange={(e) => setInquirySearch(e.target.value)}
                    placeholder="नाव, मोबाईल, विषय किंवा संदेश शोधा..."
                    className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-devanagari"
                  />
                  {inquirySearch && (
                    <button
                      onClick={() => setInquirySearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs font-bold p-1"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Sub-Filters Tabs */}
                <div className="md:col-span-7 flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => setInquirySubFilter('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      inquirySubFilter === 'all'
                        ? 'bg-maroon-900 text-white shadow-sm'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    सर्व चौकशी ({totalInquiries})
                  </button>

                  <button
                    onClick={() => setInquirySubFilter('contacts')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      inquirySubFilter === 'contacts'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                    }`}
                  >
                    📩 संपर्क संदेश ({contactMessages.length})
                  </button>

                  <button
                    onClick={() => setInquirySubFilter('volunteers')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      inquirySubFilter === 'volunteers'
                        ? 'bg-saffron-600 text-white shadow-sm'
                        : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    🤝 स्वयंसेवक अर्ज ({volunteerApps.length})
                  </button>

                  <button
                    onClick={() => setInquirySubFilter('unread')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      inquirySubFilter === 'unread'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                    }`}
                  >
                    🔴 न वाचलेले ({totalPendingInquiries})
                  </button>

                  <button
                    onClick={() => setInquirySubFilter('resolved')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      inquirySubFilter === 'resolved'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    🟢 सोडवलेले ({resolvedCount})
                  </button>
                </div>
              </div>
            </div>

            {/* Inquiries List */}
            {filteredInquiries.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm space-y-3">
                <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-saffron-500">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <h3 className="text-base font-extrabold text-maroon-900">
                  कोणतीही चौकशी सापडली नाही
                </h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  {inquirySearch
                    ? 'आपण शोधत असलेल्या शब्दाशी जुळणारे कोणतेही परिणाम नाहीत. कृपया दुसरे शब्द शोधून पहा.'
                    : 'निवडलेल्या फिल्टरनुसार सध्या कोणतीही चौकशी उपलब्ध नाही.'}
                </p>
                {inquirySearch && (
                  <button
                    onClick={() => setInquirySearch('')}
                    className="text-xs font-bold text-saffron-600 hover:underline"
                  >
                    शोध फिल्टर हटवा
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredInquiries.map((item) => (
                  <div
                    key={`${item.kind}-${item.id}`}
                    className={`bg-white rounded-3xl p-5 sm:p-6 border transition-all duration-200 shadow-sm space-y-4 ${
                      !item.isRead
                        ? 'border-l-4 border-l-rose-500 border-rose-200/90 bg-rose-50/20'
                        : 'border-stone-200 hover:border-amber-200'
                    }`}
                  >
                    {/* Inquiry Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex items-start space-x-3">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white font-extrabold text-sm shrink-0 shadow-sm ${
                            item.kind === 'volunteer'
                              ? 'bg-gradient-to-br from-saffron-600 to-amber-600'
                              : 'bg-gradient-to-br from-maroon-900 to-saffron-700'
                          }`}
                        >
                          {item.fullName.charAt(0) || 'शि'}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-extrabold text-stone-900 text-sm sm:text-base">
                              {item.fullName}
                            </span>

                            {/* Kind Badge */}
                            {item.kind === 'contact' ? (
                              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                📩 नागरिक संपर्क संदेश
                              </span>
                            ) : (
                              <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                🤝 स्वयंसेवक नोंदणी अर्ज
                              </span>
                            )}

                            {/* Status Badge */}
                            {!item.isRead ? (
                              <span className="bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center space-x-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse"></span>
                                <span>नवीन / प्रलंबित</span>
                              </span>
                            ) : item.status === 'contacted' ? (
                              <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                🟡 संपर्क साधला
                              </span>
                            ) : (
                              <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                🟢 सोडवले / मंजूर
                              </span>
                            )}
                          </div>

                          {/* Contact Info Pills */}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600 mt-1">
                            <div className="flex items-center space-x-1">
                              <Phone className="w-3.5 h-3.5 text-saffron-600" />
                              <a
                                href={`tel:${item.mobile}`}
                                className="font-bold text-saffron-700 hover:underline"
                              >
                                {item.mobile}
                              </a>
                            </div>

                            {item.email && (
                              <div className="flex items-center space-x-1 text-stone-500">
                                <Mail className="w-3.5 h-3.5" />
                                <a
                                  href={`mailto:${item.email}`}
                                  className="hover:underline hover:text-stone-800"
                                >
                                  {item.email}
                                </a>
                              </div>
                            )}

                            {item.extraInfo && (
                              <div className="flex items-center space-x-1 text-stone-500 text-[11px]">
                                <MapPin className="w-3 h-3 text-amber-600" />
                                <span>{item.extraInfo}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Timestamp & Relative Time */}
                      <div className="text-right shrink-0">
                        <div className="text-[11px] font-bold text-stone-700">
                          {formatInquiryDate(item.createdAt)}
                        </div>
                        <div className="text-[10px] text-saffron-600 font-semibold mt-0.5">
                          {getRelativeTime(item.createdAt)}
                        </div>
                      </div>
                    </div>

                    {/* Inquiry Message Box */}
                    <div className="bg-stone-50/80 rounded-2xl p-3.5 sm:p-4 border border-stone-200/80 space-y-2">
                      <div className="text-xs font-extrabold text-maroon-900 flex items-center space-x-1.5">
                        <Tag className="w-3.5 h-3.5 text-saffron-600" />
                        <span>विषय / तपशील: {item.title}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-stone-800 leading-relaxed font-devanagari whitespace-pre-line">
                        {item.message}
                      </p>

                      {/* Volunteer Interests Areas if available */}
                      {item.interests && item.interests.length > 0 && (
                        <div className="pt-2 border-t border-stone-200/60">
                          <div className="text-[11px] font-bold text-stone-600 mb-1.5">
                            सहभागाची आवडीची कार्यक्षेत्रे:
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {item.interests.map((interest, idx) => (
                              <span
                                key={idx}
                                className="bg-amber-100/80 text-maroon-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-lg"
                              >
                                ✓ {interest}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-stone-100">
                      {/* Left Actions: WhatsApp, Call, Templates */}
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Direct WhatsApp Button */}
                        <button
                          onClick={() => handleSendWhatsApp(item.mobile, item.fullName)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm flex items-center space-x-1.5 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>थेट व्हॉट्सॲप उत्तर</span>
                        </button>

                        {/* Direct Phone Call Button */}
                        <a
                          href={`tel:${item.mobile}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm flex items-center space-x-1.5 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>कॉल करा</span>
                        </a>

                        {/* Quick Templates Toggle */}
                        <button
                          onClick={() =>
                            setActiveTemplateMsgId(activeTemplateMsgId === item.id ? null : item.id)
                          }
                          className="bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold px-2.5 py-1.5 rounded-xl flex items-center space-x-1 transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-saffron-600" />
                          <span>झटपट उत्तरे</span>
                          <ChevronDown className="w-3 h-3" />
                        </button>

                        {/* Copy Info Button */}
                        <button
                          onClick={() => {
                            const info = `नाव: ${item.fullName}\nमोबाईल: ${item.mobile}\nई-मेल: ${item.email || '-'}\nविषय: ${item.title}\nमाहिती: ${item.message}\n${item.extraInfo || ''}`;
                            handleCopyInquiryInfo(info, item.id);
                          }}
                          className="bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold px-2.5 py-1.5 rounded-xl border border-stone-200 flex items-center space-x-1 transition-colors"
                          title="माहिती कॉपी करा"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700 font-extrabold">कॉपी झाले!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>कॉपी</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Right Actions: Read/Status Toggle & Delete */}
                      <div className="flex items-center space-x-2">
                        {item.kind === 'contact' ? (
                          <button
                            onClick={() => handleToggleContactRead(item.id, item.isRead)}
                            className={`text-xs font-bold px-2.5 py-1.5 rounded-xl border transition-colors flex items-center space-x-1 ${
                              item.isRead
                                ? 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                            }`}
                          >
                            {item.isRead ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            <span>{item.isRead ? 'न वाचलेले करा' : 'वाचले म्हणून खूण करा'}</span>
                          </button>
                        ) : (
                          <div className="flex items-center space-x-1 text-xs">
                            <span className="text-stone-500 font-bold hidden sm:inline">स्थिती:</span>
                            <select
                              value={item.status}
                              onChange={(e) =>
                                handleVolunteerStatus(item.id, e.target.value as 'pending' | 'contacted' | 'approved')
                              }
                              className="text-xs font-bold px-2 py-1 rounded-xl bg-white border border-stone-300 text-stone-800 focus:outline-none focus:border-saffron-500"
                            >
                              <option value="pending">🔴 प्रलंबित</option>
                              <option value="contacted">🟡 संपर्क केला</option>
                              <option value="approved">🟢 मंजूर / पूर्ण</option>
                            </select>
                          </div>
                        )}

                        {/* Delete Button */}
                        <button
                          onClick={() => {
                            if (item.kind === 'contact') {
                              handleDeleteContact(item.id);
                            } else {
                              handleDeleteVolunteer(item.id);
                            }
                          }}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                          title="हटवा"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Expandable Quick WhatsApp Templates Drawer */}
                    {activeTemplateMsgId === item.id && (
                      <div className="bg-amber-50/80 rounded-2xl p-4 border border-amber-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-maroon-900 flex items-center space-x-1.5">
                            <Sparkles className="w-4 h-4 text-saffron-600" />
                            <span>झटपट व्हॉट्सॲप उत्तरे (Quick WhatsApp Templates)</span>
                          </div>
                          <button
                            onClick={() => setActiveTemplateMsgId(null)}
                            className="text-[11px] text-stone-500 hover:text-stone-800 font-bold"
                          >
                            बंद करा ✕
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {QUICK_TEMPLATES.map((tmpl) => (
                            <button
                              key={tmpl.id}
                              onClick={() => {
                                handleSendWhatsApp(item.mobile, item.fullName, tmpl.getText(item.fullName));
                                setActiveTemplateMsgId(null);
                              }}
                              className="text-left p-2.5 rounded-xl bg-white hover:bg-amber-100/60 border border-amber-200/90 transition-all group"
                            >
                              <div className="font-bold text-xs text-maroon-900 group-hover:text-saffron-700 flex items-center justify-between">
                                <span>{tmpl.title}</span>
                                <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              </div>
                              <div className="text-[10px] text-stone-500 mt-0.5 truncate">
                                {tmpl.desc}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB: PHOTO ALBUMS MANAGEMENT
            ========================================================================= */}
        {activeTab === 'albums' && (
          <div className="space-y-6">
            {/* Create Album Box */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/90 shadow-sm">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                  <Folder className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-maroon-900 font-devanagari">
                    नवीन फोटो अल्बम तयार करा (Create Photo Album)
                  </h2>
                  <p className="text-stone-500 text-xs">
                    सण व उत्सवांसाठी अल्बम तयार करा, ज्यामुळे सर्व फोटो सुसज्ज आणि श्रेणीबद्ध दिसतील.
                  </p>
                </div>
              </div>

              <form onSubmit={handleAddAlbum} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Cover Image Picker */}
                  <div className="md:col-span-5">
                    <label className="block text-xs font-bold text-stone-700 mb-2">
                      अल्बम कव्हर फोटो (Album Cover Photo)
                    </label>

                    <div className="border-2 border-dashed border-amber-300 hover:border-saffron-500 rounded-2xl p-4 text-center bg-amber-50/40 relative">
                      {albumCoverPreview ? (
                        <div className="space-y-2">
                          <img
                            src={albumCoverPreview}
                            alt="Album Cover Preview"
                            className="max-h-40 mx-auto rounded-xl object-contain shadow-sm border border-stone-200"
                          />
                          <p className="text-[11px] text-emerald-700 font-bold">✓ कव्हर फोटो निवडला</p>
                        </div>
                      ) : (
                        <div className="py-6 space-y-2">
                          <ImageIcon className="w-10 h-10 text-saffron-500 mx-auto" />
                          <div className="text-xs font-bold text-stone-700">कव्हर फोटो निवडा</div>
                          <div className="text-[10px] text-stone-500">JPG, PNG, WebP (कमाल १० MB)</div>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAlbumCoverChange}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                    </div>

                    <div className="mt-2 text-center">
                      <span className="text-[11px] text-stone-500">किंवा कव्हर इमेज लिंक (URL):</span>
                      <input
                        type="url"
                        placeholder="https://example.com/cover.jpg"
                        value={newAlbum.cover_image_url}
                        onChange={(e) => {
                          setNewAlbum({ ...newAlbum, cover_image_url: e.target.value });
                          if (e.target.value) setAlbumCoverPreview(e.target.value);
                        }}
                        className="w-full mt-1 px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:border-saffron-500"
                      />
                    </div>
                  </div>

                  {/* Album Details */}
                  <div className="md:col-span-7 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        अल्बमचे शीर्षक (Album Title) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="उदा. भव्य गरबा महोत्सव २०२४ (१७ वे वर्ष)"
                        value={newAlbum.title}
                        onChange={(e) => setNewAlbum({ ...newAlbum, title: e.target.value })}
                        className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-devanagari font-bold"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          संबंधित कार्यक्रम (Event Reference)
                        </label>
                        <input
                          type="text"
                          placeholder="उदा. भव्य गरबा महोत्सव"
                          value={newAlbum.event_name}
                          onChange={(e) => setNewAlbum({ ...newAlbum, event_name: e.target.value })}
                          className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-devanagari"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          श्रेणी (Category)
                        </label>
                        <select
                          value={newAlbum.category}
                          onChange={(e) =>
                            setNewAlbum({ ...newAlbum, category: e.target.value as PhotoAlbum['category'] })
                          }
                          className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                        >
                          <option value="garba">भव्य गरबा महोत्सव</option>
                          <option value="dahi-handi">भव्य दहीहंडी उत्सव</option>
                          <option value="blood-donation">रक्तदान शिबिर</option>
                          <option value="tree-plantation">वृक्षारोपण मोहीम</option>
                          <option value="community">सामूहिक सोहळे व सत्कार</option>
                          <option value="vip">मान्यवर व सत्कार (VIP)</option>
                          <option value="other">इतर उपक्रम</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">तारीख / महिना</label>
                        <input
                          type="text"
                          placeholder="उदा. ऑक्टोबर २०२४"
                          value={newAlbum.date}
                          onChange={(e) => setNewAlbum({ ...newAlbum, date: e.target.value })}
                          className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">वर्ष (Year)</label>
                        <select
                          value={newAlbum.year}
                          onChange={(e) => setNewAlbum({ ...newAlbum, year: e.target.value })}
                          className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                        >
                          <option value="२०२४">२०२४</option>
                          <option value="२०२३">२०२३</option>
                          <option value="२०२२">२०२२</option>
                          <option value="२०२१">२०२१</option>
                          <option value="२०२०">२०२०</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        अल्बमचे सविस्तर वर्णन
                      </label>
                      <textarea
                        rows={2}
                        placeholder="या अल्बममध्ये समाविष्ट फोटोंबद्दल माहिती लिहा..."
                        value={newAlbum.description}
                        onChange={(e) => setNewAlbum({ ...newAlbum, description: e.target.value })}
                        className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-devanagari"
                      />
                    </div>

                    {albumUploading && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-saffron-700 font-bold">
                          <span>Supabase Storage वर कव्हर अपलोड होत आहे...</span>
                          <span>{albumUploadProgress}%</span>
                        </div>
                        <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden border border-amber-200">
                          <div
                            className="bg-gradient-to-r from-saffron-500 to-amber-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${albumUploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={albumUploading}
                      className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-saffron flex items-center space-x-2 transition-colors disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{albumUploading ? 'अल्बम तयार होत आहे...' : 'नवीन अल्बम तयार करा (Save Album)'}</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Existing Albums List */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base text-stone-900 font-devanagari">
                  सध्या उपलब्ध असलेले सर्व फोटो अल्बम्स ({photoAlbums.length})
                </h3>
                <span className="text-xs text-stone-500">क्लिक करून संपादन किंवा डिलीट करा</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {photoAlbums.map((alb) => {
                  const albumPhotosCount = galleryImages.filter((img) =>
                    img.album_id ? img.album_id === alb.id : alb.category && img.category === alb.category
                  ).length;

                  return (
                    <div
                      key={alb.id}
                      className="border border-stone-200 rounded-2xl overflow-hidden bg-stone-50 flex flex-col justify-between group hover:border-amber-400 transition-all shadow-xs"
                    >
                      <div className="relative aspect-[16/10] bg-stone-800 overflow-hidden">
                        <img
                          src={alb.cover_image_url || '/images/hero_banner.jpg'}
                          alt={alb.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute top-2 right-2 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {albumPhotosCount} फोटो
                        </div>
                        <div className="absolute bottom-2 left-2 right-2 text-white">
                          <span className="text-[10px] font-bold text-amber-300 uppercase">{alb.year}</span>
                          <h4 className="font-bold text-xs line-clamp-1">{alb.title}</h4>
                        </div>
                      </div>

                      <div className="p-3.5 space-y-2">
                        {alb.event_name && (
                          <div className="text-[11px] font-bold text-saffron-600 line-clamp-1">
                            🎯 {alb.event_name}
                          </div>
                        )}
                        {alb.description && (
                          <p className="text-stone-500 text-[11px] line-clamp-2 leading-relaxed">
                            {alb.description}
                          </p>
                        )}

                        <div className="pt-2 border-t border-stone-200 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setNewPhoto((prev) => ({
                                ...prev,
                                album_id: alb.id,
                                category: (alb.category as GalleryImage['category']) || prev.category,
                                year: alb.year || prev.year,
                              }));
                              setActiveTab('gallery');
                            }}
                            className="text-[11px] text-saffron-700 hover:text-saffron-800 font-bold bg-amber-50 hover:bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-200 transition-colors"
                          >
                            + फोटो जोडा
                          </button>
                          <div className="flex items-center space-x-1">
                            <button
                              type="button"
                              onClick={() => setEditingAlbum(alb)}
                              className="p-1.5 text-stone-500 hover:text-saffron-600 hover:bg-white rounded-lg transition-colors"
                              title="अल्बम संपादित करा"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAlbum(alb.id, alb.cover_image_url)}
                              className="p-1.5 text-stone-500 hover:text-rose-600 hover:bg-white rounded-lg transition-colors"
                              title="अल्बम हटवा"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 1: PHOTO GALLERY MANAGEMENT
            ========================================================================= */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            {/* Upload Box */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/90 shadow-sm">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-2 bg-saffron-100 text-saffron-600 rounded-xl">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-maroon-900 font-devanagari">
                    नवीन फोटो अपलोड करा (Supabase Storage: event-photos)
                  </h2>
                  <p className="text-stone-500 text-xs">
                    तुमच्या फोन किंवा संगणकावरून फोटो निवडा, अल्बम व शीर्षक द्या आणि थेट Supabase Storage मध्ये सुरक्षित अपलोड करा.
                  </p>
                </div>
              </div>

              <form onSubmit={handleAddPhoto} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Photo File Picker / Drop Area */}
                  <div className="md:col-span-5">
                    <label className="block text-xs font-bold text-stone-700 mb-2">
                      फोटो निवडा (Select Image) <span className="text-rose-500">*</span>
                    </label>

                    <div className="border-2 border-dashed border-amber-300 hover:border-saffron-500 rounded-2xl p-4 text-center bg-amber-50/40 relative">
                      {photoPreview ? (
                        <div className="space-y-2">
                          <img
                            src={photoPreview}
                            alt="Preview"
                            className="max-h-48 mx-auto rounded-xl object-contain shadow-sm border border-stone-200"
                          />
                          <p className="text-[11px] text-emerald-700 font-bold">✓ फोटो निवडला आहे</p>
                        </div>
                      ) : (
                        <div className="py-6 space-y-2">
                          <ImageIcon className="w-10 h-10 text-saffron-500 mx-auto" />
                          <div className="text-xs font-bold text-stone-700">
                            येथे क्लिक करून फोटो निवडा
                          </div>
                          <div className="text-[10px] text-stone-500">
                            JPG, PNG, WebP (कमाल १० MB)
                          </div>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                    </div>

                    <div className="mt-2 text-center">
                      <span className="text-[11px] text-stone-500">किंवा इमेज URL द्या:</span>
                      <input
                        type="url"
                        placeholder="https://example.com/photo.jpg"
                        value={newPhoto.image_url}
                        onChange={(e) => {
                          setNewPhoto({ ...newPhoto, image_url: e.target.value });
                          if (e.target.value) setPhotoPreview(e.target.value);
                        }}
                        className="w-full mt-1 px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:border-saffron-500"
                      />
                    </div>
                  </div>

                  {/* Photo Metadata */}
                  <div className="md:col-span-7 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        फोटोचे शीर्षक (Title) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="उदा. भव्य गरबा महाआरती २०२४"
                        value={newPhoto.title}
                        onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })}
                        className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-devanagari font-bold"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          संबंधित फोटो अल्बम (Album Reference)
                        </label>
                        <select
                          value={newPhoto.album_id}
                          onChange={(e) => {
                            const albId = e.target.value;
                            const targetAlb = photoAlbums.find((a) => a.id === albId);
                            setNewPhoto({
                              ...newPhoto,
                              album_id: albId,
                              category: (targetAlb?.category as GalleryImage['category']) || newPhoto.category,
                              year: targetAlb?.year || newPhoto.year,
                            });
                          }}
                          className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                        >
                          <option value="">📁 स्वतंत्र फोटो / कोणताही अल्बम नाही</option>
                          {photoAlbums.map((alb) => (
                            <option key={alb.id} value={alb.id}>
                              📁 {alb.title} ({alb.year || '२०२४'})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          कॅपशन / उप-शीर्षक (Caption)
                        </label>
                        <input
                          type="text"
                          placeholder="उदा. हंडी फोडताना बाल गोविंदाची सलामी"
                          value={newPhoto.caption}
                          onChange={(e) => setNewPhoto({ ...newPhoto, caption: e.target.value })}
                          className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-devanagari"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          उत्सव / उपक्रम श्रेणी
                        </label>
                        <select
                          value={newPhoto.category}
                          onChange={(e) =>
                            setNewPhoto({ ...newPhoto, category: e.target.value as GalleryImage['category'] })
                          }
                          className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                        >
                          <option value="garba">भव्य गरबा महोत्सव</option>
                          <option value="dahi-handi">भव्य दहीहंडी उत्सव</option>
                          <option value="blood-donation">रक्तदान शिबिर</option>
                          <option value="tree-plantation">वृक्षारोपण मोहीम</option>
                          <option value="community">सामूहिक सोहळे व शिक्षण</option>
                          <option value="vip">मान्यवर व सत्कार (VIP)</option>
                          <option value="other">इतर समाजोपयोगी उपक्रम</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          वर्ष (Year)
                        </label>
                        <select
                          value={newPhoto.year}
                          onChange={(e) => setNewPhoto({ ...newPhoto, year: e.target.value })}
                          className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                        >
                          <option value="२०२४">२०२४</option>
                          <option value="२०२३">२०२३</option>
                          <option value="२०२२">२०२२</option>
                          <option value="२०२१">२०२१</option>
                          <option value="२०२०">२०२०</option>
                          <option value="२०१९">२०१९</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        सविस्तर वर्णन (ऐच्छिक)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="या प्रसंगाबद्दल थोडक्यात माहिती लिहा..."
                        value={newPhoto.description}
                        onChange={(e) => setNewPhoto({ ...newPhoto, description: e.target.value })}
                        className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-devanagari"
                      />
                    </div>

                    {photoUploading && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-saffron-700 font-bold">
                          <span>Supabase Storage वर फोटो सुरक्षित अपलोड होत आहे...</span>
                          <span>{photoUploadProgress}%</span>
                        </div>
                        <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden border border-amber-200">
                          <div
                            className="bg-gradient-to-r from-saffron-500 to-amber-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${photoUploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={photoUploading}
                      className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-saffron flex items-center space-x-2 transition-colors disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{photoUploading ? 'अपलोड होत आहे...' : 'गॅलरीमध्ये जोडा (Save Photo)'}</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Existing Photos List */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm">
              <h3 className="font-extrabold text-base text-stone-900 mb-4 font-devanagari">
                सध्या गॅलरीमध्ये असलेले सर्व फोटो ({galleryImages.length})
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                {galleryImages.map((img) => (
                  <div
                    key={img.id}
                    className="relative rounded-2xl overflow-hidden border border-stone-200 bg-stone-50 group flex flex-col justify-between"
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-stone-200">
                      <img src={img.image_url} alt={img.title} className="w-full h-full object-cover" />
                      <div className="absolute top-2 right-2 flex items-center space-x-1">
                        <button
                          onClick={() => setEditingPhoto(img)}
                          className="p-1.5 rounded-lg bg-amber-500 text-white opacity-90 hover:opacity-100 transition-opacity shadow"
                          title="माहिती संपादित करा"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeletePhoto(img.id, img.image_url)}
                          className="p-1.5 rounded-lg bg-rose-600 text-white opacity-90 hover:opacity-100 transition-opacity shadow"
                          title="हटवा"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="p-2.5">
                      <div className="text-[10px] text-saffron-600 font-bold truncate">
                        {img.category_label || img.category} • {img.year}
                      </div>
                      <div className="text-xs font-semibold text-stone-900 truncate mt-0.5">
                        {img.title}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: EVENTS MANAGEMENT
            ========================================================================= */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            {/* Add Event Form */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/90 shadow-sm">
              <h2 className="text-lg font-extrabold text-maroon-900 mb-4">
                नवीन उत्सव किंवा उपक्रम जोडा (Add Event)
              </h2>
              <form onSubmit={handleAddEvent} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      उपक्रमाचे शीर्षक <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="उदा. भव्य गरबा महोत्सव"
                      value={newEvent.title}
                      onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      परंपरेचा उल्लेख (उदा. १७ वर्षांची परंपरा)
                    </label>
                    <input
                      type="text"
                      placeholder="उदा. १७ वर्षांची परंपरा"
                      value={newEvent.tradition_years}
                      onChange={(e) => setNewEvent({ ...newEvent, tradition_years: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">श्रेणी</label>
                    <select
                      value={newEvent.category}
                      onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value as EventItem['category'] })}
                      className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    >
                      <option value="garba">भव्य गरबा</option>
                      <option value="dahi-handi">भव्य दहीहंडी</option>
                      <option value="blood-donation">रक्तदान</option>
                      <option value="tree-plantation">वृक्षारोपण</option>
                      <option value="community">सामूहिक सोहळे</option>
                      <option value="vip">मान्यवर व सत्कार (VIP)</option>
                      <option value="other">इतर</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">दिनांक / वेळ</label>
                    <input
                      type="text"
                      placeholder="उदा. शारदीय नवरात्र / दरवर्षी ऑक्टोबर"
                      value={newEvent.date_text}
                      onChange={(e) => setNewEvent({ ...newEvent, date_text: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">स्थळ</label>
                    <input
                      type="text"
                      placeholder="उदा. रेशीमबाग मैदान, नागपूर"
                      value={newEvent.location}
                      onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">थोडक्यात वर्णन</label>
                  <input
                    type="text"
                    required
                    placeholder="होमपेज कार्डवर दिसणारे लहान वर्णन..."
                    value={newEvent.short_desc}
                    onChange={(e) => setNewEvent({ ...newEvent, short_desc: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-devanagari"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">सविस्तर माहिती ('अधिक वाचा' साठी)</label>
                  <textarea
                    rows={3}
                    placeholder="या उपक्रमाची संपूर्ण माहिती येथे प्रविष्ट करा..."
                    value={newEvent.full_desc}
                    onChange={(e) => setNewEvent({ ...newEvent, full_desc: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-saffron-500 font-devanagari"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    उपक्रमाचा कव्हर फोटो (Cover Photo)
                  </label>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="w-24 h-16 rounded-xl border border-stone-200 overflow-hidden bg-stone-100 flex items-center justify-center shrink-0">
                      {eventCoverPreview ? (
                        <img src={eventCoverPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : newEvent.image_url ? (
                        <img src={newEvent.image_url} alt="Default" className="w-full h-full object-cover" />
                      ) : (
                        <Calendar className="w-6 h-6 text-stone-400" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleEventCoverFileChange}
                        className="text-xs text-stone-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-saffron-50 file:text-saffron-700 hover:file:bg-saffron-100"
                      />
                      <input
                        type="text"
                        placeholder="किंवा थेट फोटो लिंक द्या (/images/garba.jpg किंवा https://...)"
                        value={newEvent.image_url}
                        onChange={(e) => {
                          setNewEvent({ ...newEvent, image_url: e.target.value });
                          setEventCoverPreview('');
                        }}
                        className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                      />
                    </div>
                  </div>
                  {eventUploading && (
                    <div className="mt-2 space-y-1">
                      <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-saffron-500 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${eventUploadProgress}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-saffron-600 font-bold">
                        फोटो Supabase स्टोरेजवर अपलोड होत आहे ({eventUploadProgress}%)...
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={eventUploading}
                  className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50"
                >
                  {eventUploading ? 'उपक्रम प्रकाशित होत आहे...' : 'उपक्रम प्रकाशित करा'}
                </button>
              </form>
            </div>

            {/* Existing Events List */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-3">
              <h3 className="font-extrabold text-base text-stone-900 mb-2">
                सध्याचे उपक्रम ({events.length})
              </h3>
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className="p-4 rounded-2xl border border-stone-200 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center space-x-3">
                    <img src={evt.image_url} alt="" className="w-16 h-12 rounded-lg object-cover" />
                    <div>
                      <div className="font-bold text-sm text-stone-900">{evt.title}</div>
                      <div className="text-xs text-stone-500">{evt.date_text} • {evt.location}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => setEditingEvent(evt)}
                      className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                      title="माहिती संपादित करा"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(evt.id, evt.image_url)}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="हटवा"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 3: VOLUNTEERS
            ========================================================================= */}
        {activeTab === 'volunteers' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
              <div>
                <h2 className="text-lg font-extrabold text-maroon-900 flex items-center space-x-2">
                  <HeartHandshake className="w-5 h-5 text-saffron-600" />
                  <span>प्राप्त स्वयंसेवक नोंदणी अर्ज ({volunteerApps.length})</span>
                </h2>
                <p className="text-stone-500 text-xs">
                  नागपूर शहरातील तरुणांचे व नागरिकांचे संस्थेत सहभागी होण्यासाठी आलेले अर्ज
                </p>
              </div>
              <button
                onClick={() => setActiveTab('inquiries')}
                className="text-xs font-bold text-saffron-600 hover:underline flex items-center space-x-1"
              >
                <span>सर्व मुख्य चौकशी कक्षात पहा →</span>
              </button>
            </div>

            {volunteerApps.length === 0 ? (
              <div className="text-center py-10 text-stone-400 text-sm">
                अद्याप कोणतेही नवीन स्वयंसेवक अर्ज प्राप्त झाले नाहीत.
              </div>
            ) : (
              <div className="space-y-3">
                {volunteerApps.map((app) => (
                  <div
                    key={app.id}
                    className="p-4 sm:p-5 rounded-2xl border border-amber-200/70 bg-amber-50/20 space-y-3 hover:border-amber-300 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="font-extrabold text-stone-900 text-base">{app.full_name}</span>
                        <span className="text-xs text-stone-500 ml-2">
                          (वय: {app.age} वर्षे • रक्तगट: {app.blood_group || 'अज्ञात'})
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-stone-500">स्थिती:</span>
                        <select
                          value={app.status}
                          onChange={(e) =>
                            handleVolunteerStatus(app.id, e.target.value as 'pending' | 'contacted' | 'approved')
                          }
                          className="text-xs font-bold px-2.5 py-1 rounded-xl bg-white border border-stone-300 text-stone-800 focus:outline-none focus:border-saffron-500"
                        >
                          <option value="pending">🔴 प्रलंबित</option>
                          <option value="contacted">🟡 संपर्क केला</option>
                          <option value="approved">🟢 मंजूर / पूर्ण</option>
                        </select>
                      </div>
                    </div>

                    <div className="text-xs text-stone-600 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="flex items-center space-x-1">
                        <Phone className="w-3.5 h-3.5 text-saffron-600" />
                        <span className="font-bold text-stone-500">मोबाईल:</span>
                        <a href={`tel:${app.mobile}`} className="font-bold text-saffron-700 hover:underline">
                          {app.mobile}
                        </a>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-600" />
                        <span className="font-bold text-stone-500">पत्ता:</span>
                        <span>{app.address}</span>
                      </div>
                    </div>

                    <div className="text-xs text-stone-700 pt-1">
                      <span className="font-bold">सहभागाची कार्यक्षेत्रे:</span>{' '}
                      <span className="text-maroon-900 font-semibold">{app.interest_areas?.join(', ') || 'सर्व'}</span>
                    </div>

                    {app.message && (
                      <div className="text-xs bg-white p-3 rounded-xl border border-stone-200 text-stone-700 font-devanagari">
                        "{app.message}"
                      </div>
                    )}

                    {/* Quick Action Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200/60">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => handleSendWhatsApp(app.mobile, app.full_name)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm flex items-center space-x-1.5 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>थेट व्हॉट्सॲप उत्तर</span>
                        </button>

                        <a
                          href={`tel:${app.mobile}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm flex items-center space-x-1.5 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>कॉल करा</span>
                        </a>

                        <button
                          onClick={() => {
                            const info = `नाव: ${app.full_name}\nमोबाईल: ${app.mobile}\nपत्ता: ${app.address}\nवय: ${app.age}\nरक्तगट: ${app.blood_group}\nकार्यक्षेत्रे: ${app.interest_areas?.join(', ')}\nसंदेश: ${app.message || '-'}`;
                            handleCopyInquiryInfo(info, app.id);
                          }}
                          className="bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold px-2.5 py-1.5 rounded-xl border border-stone-200 flex items-center space-x-1"
                        >
                          {copiedId === app.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700 font-bold">कॉपी झाले!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>कॉपी</span>
                            </>
                          )}
                        </button>
                      </div>

                      <button
                        onClick={() => handleDeleteVolunteer(app.id)}
                        className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-xl text-xs flex items-center space-x-1 transition-colors"
                        title="अर्ज हटवा"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>हटवा</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 4: CONTACT MESSAGES
            ========================================================================= */}
        {activeTab === 'contacts' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
              <div>
                <h2 className="text-lg font-extrabold text-maroon-900 flex items-center space-x-2">
                  <Mail className="w-5 h-5 text-saffron-600" />
                  <span>प्राप्त संपर्क संदेश (Contact Inquiries - {contactMessages.length})</span>
                </h2>
                <p className="text-stone-500 text-xs">
                  नागरिकांनी थेट संपर्क फॉर्मद्वारे पाठवलेले प्रश्न व चौकशी
                </p>
              </div>

              <div className="flex items-center space-x-2">
                {unreadContactCount > 0 && (
                  <button
                    onClick={handleMarkAllContactsRead}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition-colors"
                  >
                    सर्व वाचले करा
                  </button>
                )}
                <button
                  onClick={() => setActiveTab('inquiries')}
                  className="text-xs font-bold text-saffron-600 hover:underline flex items-center space-x-1"
                >
                  <span>मुख्य चौकशी केंद्र →</span>
                </button>
              </div>
            </div>

            {contactMessages.length === 0 ? (
              <div className="text-center py-10 text-stone-400 text-sm">
                कोणतेही नवीन संदेश नाहीत.
              </div>
            ) : (
              <div className="space-y-3">
                {contactMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-3 ${
                      !msg.is_read
                        ? 'bg-rose-50/20 border-rose-200/90 border-l-4 border-l-rose-500'
                        : 'bg-stone-50 border-stone-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-extrabold text-stone-900 text-base">{msg.full_name}</span>
                        <span className="text-xs bg-amber-100 text-maroon-900 px-2 py-0.5 rounded-full font-bold">
                          {msg.subject}
                        </span>
                        {!msg.is_read && (
                          <span className="bg-rose-100 text-rose-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                            नवीन
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-500 font-semibold">
                        {formatInquiryDate(msg.created_at)}
                      </div>
                    </div>

                    <div className="text-xs text-stone-600 flex flex-wrap items-center gap-3">
                      <div className="flex items-center space-x-1">
                        <Phone className="w-3.5 h-3.5 text-saffron-600" />
                        <span className="font-bold text-stone-500">मोबाईल:</span>
                        <a href={`tel:${msg.mobile}`} className="font-bold text-saffron-600 hover:underline">
                          {msg.mobile}
                        </a>
                      </div>
                      {msg.email && (
                        <div className="flex items-center space-x-1 text-stone-500">
                          <Mail className="w-3.5 h-3.5" />
                          <a href={`mailto:${msg.email}`} className="hover:underline">
                            {msg.email}
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="text-xs bg-white p-3 rounded-xl border border-stone-200 text-stone-800 font-devanagari whitespace-pre-line">
                      {msg.message}
                    </div>

                    {/* Quick Action Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200/60">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => handleSendWhatsApp(msg.mobile, msg.full_name)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm flex items-center space-x-1.5 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>थेट व्हॉट्सॲप उत्तर</span>
                        </button>

                        <a
                          href={`tel:${msg.mobile}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm flex items-center space-x-1.5 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>कॉल करा</span>
                        </a>

                        <button
                          onClick={() => {
                            const info = `नाव: ${msg.full_name}\nमोबाईल: ${msg.mobile}\nई-मेल: ${msg.email || '-'}\nविषय: ${msg.subject}\nसंदेश: ${msg.message}`;
                            handleCopyInquiryInfo(info, msg.id);
                          }}
                          className="bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold px-2.5 py-1.5 rounded-xl border border-stone-200 flex items-center space-x-1"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700 font-bold">कॉपी झाले!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>कॉपी</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleToggleContactRead(msg.id, msg.is_read)}
                          className={`text-xs font-bold px-2.5 py-1.5 rounded-xl border transition-colors flex items-center space-x-1 ${
                            msg.is_read
                              ? 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                          }`}
                        >
                          {msg.is_read ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{msg.is_read ? 'न वाचलेले करा' : 'वाचले म्हणून खूण करा'}</span>
                        </button>

                        <button
                          onClick={() => handleDeleteContact(msg.id)}
                          className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-xl text-xs flex items-center space-x-1 transition-colors"
                          title="संदेश हटवा"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>हटवा</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 5: COMMITTEE MEMBERS
            ========================================================================= */}
        {activeTab === 'committee' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm">
              <h2 className="text-base font-extrabold text-maroon-900 mb-3">
                नवीन कार्यकारणी सदस्य जोडा
              </h2>
              <form onSubmit={handleAddMember} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">नाव</label>
                  <input
                    type="text"
                    required
                    placeholder="उदा. श्री. राहुल पाटील"
                    value={newMember.name}
                    onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">पद / पदनाम</label>
                  <input
                    type="text"
                    required
                    placeholder="उदा. उपाध्यक्ष / सचिव"
                    value={newMember.designation}
                    onChange={(e) => setNewMember({ ...newMember, designation: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">विभाग</label>
                  <select
                    value={newMember.role_category}
                    onChange={(e) =>
                      setNewMember({ ...newMember, role_category: e.target.value as CommitteeMember['role_category'] })
                    }
                    className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl"
                  >
                    <option value="core">मुख्य कार्यकारणी</option>
                    <option value="director">संचालक मंडळ</option>
                    <option value="youth">युवा आघाडी</option>
                    <option value="women">महिला आघाडी</option>
                    <option value="advisory">सल्लागार समिती</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="bg-saffron-600 text-white font-bold text-xs py-2 px-4 rounded-xl hover:bg-saffron-700"
                >
                  सदस्य जोडा
                </button>
              </form>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm">
              <h3 className="font-extrabold text-sm text-stone-900 mb-3">वर्तमान सदस्य ({committee.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {committee.map((m) => (
                  <div key={m.id} className="p-3 border border-stone-200 rounded-xl flex items-center justify-between">
                    <div>
                      <div className="font-bold text-xs text-stone-900">{m.name}</div>
                      <div className="text-[11px] text-saffron-600 font-medium">{m.designation}</div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        type="button"
                        onClick={() => setEditingMember(m)}
                        className="text-amber-600 hover:bg-amber-50 p-1.5 rounded-lg transition-colors"
                        title="माहिती संपादित करा"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMember(m.id)}
                        className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors"
                        title="हटवा"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 6: ANNOUNCEMENTS
            ========================================================================= */}
        {activeTab === 'announcements' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm">
              <h2 className="text-base font-extrabold text-maroon-900 mb-3">नवीन सूचना प्रकाशित करा</h2>
              <form onSubmit={handleAddAnnouncement} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">सूचनेचे शीर्षक</label>
                  <input
                    type="text"
                    required
                    placeholder="उदा. गरबा महोत्सव पास वाटप सुरू"
                    value={newAnn.title}
                    onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">तपशील</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="सूचनेचा मजकूर..."
                    value={newAnn.content}
                    onChange={(e) => setNewAnn({ ...newAnn, content: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl font-devanagari"
                  />
                </div>
                <button type="submit" className="bg-saffron-600 text-white font-bold text-xs py-2 px-4 rounded-xl">
                  सूचना प्रकाशित करा
                </button>
              </form>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-2">
              <h3 className="font-extrabold text-sm text-stone-900">सर्व सूचना ({announcements.length})</h3>
              {announcements.map((a) => (
                <div key={a.id} className="p-3 border border-stone-200 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-stone-900">{a.title}</div>
                    <div className="text-[11px] text-stone-500">{a.content}</div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => setEditingAnnouncement(a)}
                      className="text-amber-600 hover:bg-amber-50 p-1.5 rounded-lg transition-colors"
                      title="माहिती संपादित करा"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAnnouncement(a.id)}
                      className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors"
                      title="हटवा"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB: ABOUT US CMS (आमच्याबद्दल माहिती संपादन)
            ========================================================================= */}
        {activeTab === 'about' && (
          <div className="space-y-6">
            {/* Top Banner with Quick Actions */}
            <div className="bg-gradient-to-r from-maroon-900 via-maroon-950 to-maroon-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-amber-300 bg-amber-400/20 px-3 py-1 rounded-full">
                  <Shield className="w-3.5 h-3.5" />
                  <span>आमच्याबद्दल (About Us) माहिती व्यवस्थापन</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  संस्थेचा इतिहास, ध्येय व माहिती संपादन
                </h2>
                <p className="text-xs text-amber-100 max-w-2xl">
                  येथून आपण मुख्य 'आमच्याबद्दल' पानाचा सर्व मजकूर, इतिहास, दृष्टीकोन (Vision), ध्येय (Mission), मूल्ये (Values) व वैशिष्ट्ये थेट बदलू शकता. येथे केलेले बदल त्वरित संपूर्ण वेबसाइटवर लागू होतात.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="bg-gradient-to-r from-saffron-500 to-amber-500 hover:from-saffron-600 hover:to-amber-600 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-lg flex items-center space-x-1.5 transition-all transform active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>बदल जतन करा</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetAboutToDefault}
                  className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition-colors flex items-center space-x-1"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                  <span>मूळ मजकूर</span>
                </button>
              </div>
            </div>

            {/* Notification alert if saved */}
            {settingsSaved && (
              <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-3 rounded-2xl flex items-center space-x-2 text-xs font-bold animate-pulse shadow-sm">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>'आमच्याबद्दल' माहिती यशस्वीरीत्या जतन झाली आहे! मुख्य वेबसाइटवरील बदल त्वरित अद्ययावत झाले आहेत.</span>
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-6">
              {/* 1. Page Header Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200 shadow-sm space-y-4">
                <div className="flex items-center space-x-2 pb-2 border-b border-stone-100">
                  <div className="p-2 bg-saffron-100 text-saffron-700 rounded-xl">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-maroon-900">१. मुख्य मथळा व उपशीर्षक (Page Header & Subtitle)</h3>
                    <p className="text-[11px] text-stone-500">'आमच्याबद्दल' पानावर सर्वात वर दिसणारे मुख्य शीर्षक व संस्थेचे ब्रीद</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      मुख्य शीर्षक (Page Title) <span className="text-saffron-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={settingsForm.about_title || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, about_title: e.target.value })}
                      placeholder="उदा. आमच्याबद्दल माहिती"
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none transition font-devanagari font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      उपशीर्षक / ब्रीदवाक्य (Subtitle / Tagline) <span className="text-saffron-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={settingsForm.about_subtitle || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, about_subtitle: e.target.value })}
                      placeholder="उदा. श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर — १७ वर्षांची अविरत समाजसेवा..."
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none transition font-devanagari"
                    />
                  </div>
                </div>
              </div>

              {/* 2. History & Background Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200 shadow-sm space-y-4">
                <div className="flex items-center space-x-2 pb-2 border-b border-stone-100">
                  <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-maroon-900">२. स्थापना, पार्श्वभूमी व इतिहास (Organization History)</h3>
                    <p className="text-[11px] text-stone-500">संस्थेचा इतिहास, २००७ ची स्थापना आणि १७ वर्षांचा गौरवशाली प्रवास</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      इतिहास मथळा (History Section Heading) <span className="text-saffron-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={settingsForm.about_history_heading || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, about_history_heading: e.target.value })}
                      placeholder="उदा. छत्रपती शिवाजी महाराजांच्या लोककल्याणकारी विचारांची प्रेरणा"
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none transition font-devanagari font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      इतिहास परिच्छेद १ - स्थापना व उद्देश (History Paragraph 1) <span className="text-saffron-600">*</span>
                    </label>
                    <textarea
                      rows={4}
                      value={settingsForm.about_history_p1 || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, about_history_p1: e.target.value })}
                      placeholder="नागपूरच्या ऐतिहासिक भूमीत २००७ साली काही निष्ठावंत आणि समाजहितैषी तरुणांनी एकत्र येऊन..."
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none transition font-devanagari leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      इतिहास परिच्छेद २ - उपक्रम व संस्कृती (History Paragraph 2) <span className="text-saffron-600">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={settingsForm.about_history_p2 || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, about_history_p2: e.target.value })}
                      placeholder="गेल्या १७ वर्षांत संघटनेने नागपुरात भव्य गरबा महोत्सवाचे यशस्वी आयोजन करून..."
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none transition font-devanagari leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* 3. 3 Highlights / Badges */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200 shadow-sm space-y-4">
                <div className="flex items-center space-x-2 pb-2 border-b border-stone-100">
                  <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                    <Tag className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-maroon-900">३. ठळक वैशिष्ट्ये / टॅग्ज (3 Key Highlights)</h3>
                    <p className="text-[11px] text-stone-500">इतिहास विभागाच्या खाली दिसणारे ३ प्रमुख वैशिष्ट्य बॅजेस</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">वैशिष्ट्य १ (Tag 1)</label>
                    <input
                      type="text"
                      value={settingsForm.about_tag1 || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, about_tag1: e.target.value })}
                      placeholder="उदा. बिगर राजकीय संघटना"
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none transition font-devanagari"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">वैशिष्ट्य २ (Tag 2)</label>
                    <input
                      type="text"
                      value={settingsForm.about_tag2 || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, about_tag2: e.target.value })}
                      placeholder="उदा. सर्वधर्मीय सामाजिक ऐक्य"
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none transition font-devanagari"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-800 mb-1">वैशिष्ट्य ३ (Tag 3)</label>
                    <input
                      type="text"
                      value={settingsForm.about_tag3 || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, about_tag3: e.target.value })}
                      placeholder="उदा. युवक सक्षमीकरण"
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none transition font-devanagari"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Vision, Mission & Values */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200 shadow-sm space-y-4">
                <div className="flex items-center space-x-2 pb-2 border-b border-stone-100">
                  <div className="p-2 bg-rose-100 text-rose-700 rounded-xl">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-maroon-900">४. दृष्टीकोन, ध्येय व मूल्ये (Vision, Mission & Core Values)</h3>
                    <p className="text-[11px] text-stone-500">संस्थेचा मुख्य उद्देश, भविष्यातील दृष्टीकोन आणि कार्यमूल्ये</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-saffron-700 flex items-center space-x-1">
                      <Eye className="w-3.5 h-3.5" />
                      <span>दृष्टीकोन (Vision Statement)</span>
                    </label>
                    <textarea
                      rows={4}
                      value={settingsForm.about_vision || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, about_vision: e.target.value })}
                      placeholder="एक असा सुसंस्कृत, स्वावलंबी आणि जागरूक समाज घडवणे..."
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none transition font-devanagari leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-amber-700 flex items-center space-x-1">
                      <Target className="w-3.5 h-3.5" />
                      <span>ध्येय (Mission Statement)</span>
                    </label>
                    <textarea
                      rows={4}
                      value={settingsForm.about_mission || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, about_mission: e.target.value })}
                      placeholder="नागपूर व विदर्भातील उपेक्षित घटकांना शिक्षण, आरोग्य..."
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none transition font-devanagari leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-emerald-700 flex items-center space-x-1">
                      <HeartHandshake className="w-3.5 h-3.5" />
                      <span>मूल्ये (Core Values)</span>
                    </label>
                    <textarea
                      rows={4}
                      value={settingsForm.about_values || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, about_values: e.target.value })}
                      placeholder="पारदर्शकता, बंधुभाव, महिलांचा सन्मान, निस्वार्थ सेवा..."
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none transition font-devanagari leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="bg-amber-50/70 rounded-3xl p-6 border border-amber-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-maroon-900">
                  <div className="font-bold flex items-center space-x-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>बदल जतन केल्यानंतर तात्काळ 'आमच्याबद्दल' पानावर अपडेट होतात.</span>
                  </div>
                  <div className="text-stone-500 text-[11px] mt-0.5">
                    संगणक किंवा मोबाईलवर रिफ्रेश न करताही हे बदल थेट दिसतील.
                  </div>
                </div>

                <div className="flex items-center space-x-3 w-full sm:w-auto">
                  <button
                    type="submit"
                    className="flex-1 sm:flex-none bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-extrabold text-xs py-3 px-7 rounded-xl shadow-saffron flex items-center justify-center space-x-2 transition-all transform active:scale-95"
                  >
                    <Save className="w-4 h-4" />
                    <span>बदल जतन करा (Save)</span>
                  </button>

                  <button
                    type="button"
                    onClick={onNavigateHome}
                    className="bg-white hover:bg-stone-50 text-stone-700 border border-stone-300 font-bold text-xs py-3 px-4 rounded-xl flex items-center space-x-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-saffron-600" />
                    <span>वेबसाइट पहा</span>
                  </button>
                </div>
              </div>

              {/* Live Preview Card */}
              <div className="bg-white rounded-3xl p-6 border border-amber-300 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <div className="flex items-center space-x-2">
                    <Eye className="w-4 h-4 text-saffron-600" />
                    <h3 className="text-sm font-extrabold text-maroon-900">थेट पूर्वावलोकन (Live Preview)</h3>
                  </div>
                  <span className="text-[11px] bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full font-bold">
                    वेबसाइटवर असे दिसेल
                  </span>
                </div>

                {/* Preview Box */}
                <div className="p-5 bg-gradient-to-b from-amber-50/50 to-white rounded-2xl border border-amber-100 space-y-4">
                  <div className="text-center max-w-xl mx-auto">
                    <h4 className="text-xl font-extrabold text-maroon-900 font-devanagari">
                      {settingsForm.about_title || 'आमच्याबद्दल माहिती'}
                    </h4>
                    <p className="text-xs text-stone-600 mt-1">
                      {settingsForm.about_subtitle}
                    </p>
                  </div>

                  <div className="p-4 bg-white rounded-xl border border-amber-200/70 space-y-2">
                    <h5 className="font-extrabold text-sm text-maroon-900">
                      {settingsForm.about_history_heading}
                    </h5>
                    <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-line">
                      {settingsForm.about_history_p1}
                    </p>
                    <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-line">
                      {settingsForm.about_history_p2}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {settingsForm.about_tag1 && (
                        <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                          ✓ {settingsForm.about_tag1}
                        </span>
                      )}
                      {settingsForm.about_tag2 && (
                        <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                          ✓ {settingsForm.about_tag2}
                        </span>
                      )}
                      {settingsForm.about_tag3 && (
                        <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                          ✓ {settingsForm.about_tag3}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* =========================================================================
            TAB 7: SETTINGS & SUPABASE
            ========================================================================= */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-maroon-900">वेबसाइट सेटिंग्ज</h2>
                  <p className="text-xs text-stone-500">संपर्क माहिती, फोन नंबर, पत्ता व सोशल मीडिया लिंक्स</p>
                </div>
                {settingsSaved && (
                  <span className="text-xs bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-bold">
                    ✓ जतन झाले!
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-6">
                {/* 1. Brand & Hero Section */}
                <div className="bg-stone-50 p-4 sm:p-5 rounded-2xl border border-stone-200/80 space-y-3">
                  <h3 className="font-extrabold text-xs text-maroon-900 uppercase tracking-wider flex items-center space-x-1.5">
                    <Shield className="w-3.5 h-3.5 text-saffron-600" />
                    <span>१. मुख्य ओळख, मथळा व ब्रीदवाक्य (Branding & Hero)</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">संस्थेचे पूर्ण नाव</label>
                      <input
                        type="text"
                        value={settingsForm.organization_name || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, organization_name: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">मुख्य घोषवाक्य (Tagline)</label>
                      <input
                        type="text"
                        value={settingsForm.tagline || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">होमपेज मुख्य मथळा (Hero Title)</label>
                      <input
                        type="text"
                        value={settingsForm.hero_title || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, hero_title: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">होमपेज उपशीर्षक (Hero Subtitle)</label>
                      <input
                        type="text"
                        value={settingsForm.hero_subtitle || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, hero_subtitle: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">तळटीप घोषवाक्य (Footer Tagline)</label>
                      <input
                        type="text"
                        value={settingsForm.footer_tagline || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, footer_tagline: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Key Stats & Milestones */}
                <div className="bg-stone-50 p-4 sm:p-5 rounded-2xl border border-stone-200/80 space-y-3">
                  <h3 className="font-extrabold text-xs text-maroon-900 uppercase tracking-wider flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>२. महत्त्वाची आकडेवारी व यशोगाथा (Key Statistics & Tradition)</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">गरबा परंपरा</label>
                      <input
                        type="text"
                        value={settingsForm.garba_years || ''}
                        placeholder="उदा. १७ वर्षांची परंपरा"
                        onChange={(e) => setSettingsForm({ ...settingsForm, garba_years: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">दहीहंडी परंपरा</label>
                      <input
                        type="text"
                        value={settingsForm.dahi_handi_years || ''}
                        placeholder="उदा. ३ वर्षांची परंपरा"
                        onChange={(e) => setSettingsForm({ ...settingsForm, dahi_handi_years: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">सक्रिय स्वयंसेवक</label>
                      <input
                        type="text"
                        value={settingsForm.total_volunteers || ''}
                        placeholder="उदा. ५००+"
                        onChange={(e) => setSettingsForm({ ...settingsForm, total_volunteers: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">लाभार्थी नागरिक</label>
                      <input
                        type="text"
                        value={settingsForm.total_beneficiaries || ''}
                        placeholder="उदा. १५,०००+"
                        onChange={(e) => setSettingsForm({ ...settingsForm, total_beneficiaries: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Contact Info */}
                <div className="bg-stone-50 p-4 sm:p-5 rounded-2xl border border-stone-200/80 space-y-3">
                  <h3 className="font-extrabold text-xs text-maroon-900 uppercase tracking-wider flex items-center space-x-1.5">
                    <Phone className="w-3.5 h-3.5 text-saffron-600" />
                    <span>३. संपर्क तपशील व पत्ता (Contact Information)</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">मुख्य फोन नंबर</label>
                      <input
                        type="text"
                        value={settingsForm.contact_phone || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, contact_phone: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">पर्यायी फोन नंबर</label>
                      <input
                        type="text"
                        value={settingsForm.contact_phone_alt || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, contact_phone_alt: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">अधिकृत ई-मेल</label>
                      <input
                        type="text"
                        value={settingsForm.contact_email || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, contact_email: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">व्हॉट्सॲप नंबर</label>
                      <input
                        type="text"
                        value={settingsForm.whatsapp_number || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-4">
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">कार्यालय पत्ता</label>
                      <input
                        type="text"
                        value={settingsForm.office_address || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, office_address: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Social Links */}
                <div className="bg-stone-50 p-4 sm:p-5 rounded-2xl border border-stone-200/80 space-y-3">
                  <h3 className="font-extrabold text-xs text-maroon-900 uppercase tracking-wider flex items-center space-x-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-saffron-600" />
                    <span>४. सोशल मीडिया लिंक्स (Social Media)</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Facebook URL</label>
                      <input
                        type="text"
                        value={settingsForm.facebook_url || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, facebook_url: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Instagram URL</label>
                      <input
                        type="text"
                        value={settingsForm.instagram_url || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, instagram_url: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">YouTube URL</label>
                      <input
                        type="text"
                        value={settingsForm.youtube_url || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, youtube_url: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-saffron-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 pt-2">
                  <button
                    type="submit"
                    className="bg-saffron-600 text-white font-bold text-xs py-2.5 px-6 rounded-xl hover:bg-saffron-700 flex items-center space-x-1.5 shadow-md hover:shadow-lg transition-all"
                  >
                    <Save className="w-4 h-4" />
                    <span>सर्व सेटिंग्ज जतन करा</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetData}
                    className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center space-x-1 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>डिफॉल्ट डेटा रिसेट करा</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Multi-Device Cloud Sync & Database Control Panel */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-300/80 shadow-md space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-amber-100 text-saffron-700 rounded-2xl">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-maroon-900">
                      🌐 सर्व उपकरणांवर बदल लाईव्ह करण्यासाठी (Multi-Device Live Sync)
                    </h3>
                    <p className="text-xs text-stone-500">
                      तुम्ही केलेले बदल इतर सर्व मोबाईल आणि कॉम्प्युटरवर दिसण्यासाठी क्लाउड डेटाबेस व्यवस्थापन
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-bold self-start sm:self-auto border">
                  {isSupabaseConnected ? (
                    <span className="text-emerald-700 bg-emerald-50 border-emerald-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      ✓ Supabase Live Connected (सर्व उपकरणांवर लाईव्ह)
                    </span>
                  ) : (
                    <span className="text-amber-800 bg-amber-50 border-amber-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      स्थानिक मोड (फक्त या मोबाईलवर सेव्ह)
                    </span>
                  )}
                </div>
              </div>

              {/* Informational Box Explaining the Issue */}
              {!isSupabaseConnected && (
                <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 text-xs text-stone-700 space-y-2">
                  <div className="font-bold text-maroon-900 flex items-center space-x-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>मोबाईलमधील बदल इतरांना का दिसत नाहीत?</span>
                  </div>
                  <p className="leading-relaxed text-stone-600">
                    सध्या वेबसाइट <strong>स्थानिक ब्राउझर स्टोरेज (LocalStorage)</strong> मध्ये चालत आहे. तुम्ही ॲडमिन पॅनेलमधून जे काही बदल केले आहेत ते फक्त तुमच्या याच मोबाईलमध्ये सेव्ह आहेत. इतर कोणाच्याही मोबाईलवर किंवा लॅपटॉपवर हे बदल दिसण्यासाठी खालील २ पैकी १ सोपा पर्याय वापरा:
                  </p>
                </div>
              )}

              {/* Grid: Option 1 (Cloud Supabase) & Option 2 (Direct Backup Transfer) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Option 1: Supabase Configuration Form */}
                <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs sm:text-sm text-stone-900 flex items-center space-x-1.5">
                        <Sparkles className="w-4 h-4 text-saffron-600" />
                        <span>पर्याय १: मोफत Supabase क्लाउड डेटाबेस जोडा</span>
                      </h4>
                      {isSupabaseConnected && (
                        <button
                          type="button"
                          onClick={handleDisconnectCloud}
                          className="text-[11px] text-rose-600 hover:text-rose-700 font-semibold underline cursor-pointer"
                        >
                          डिस्कनेक्ट करा
                        </button>
                      )}
                    </div>

                    <form onSubmit={handleSaveAndTestCloud} className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-stone-700 mb-1">
                          Supabase Project URL:
                        </label>
                        <input
                          type="url"
                          placeholder="उदा. https://xxxxxx.supabase.co"
                          value={cloudUrl}
                          onChange={(e) => setCloudUrl(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-xl focus:border-saffron-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-stone-700 mb-1">
                          Supabase Anon Public API Key:
                        </label>
                        <input
                          type="password"
                          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6Ikp..."
                          value={cloudKey}
                          onChange={(e) => setCloudKey(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-xl focus:border-saffron-500 outline-none font-mono"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="submit"
                          disabled={cloudTesting}
                          className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors disabled:opacity-50 cursor-pointer shadow-xs flex items-center space-x-1.5"
                        >
                          <Database className="w-3.5 h-3.5" />
                          <span>{cloudTesting ? 'जोडणी तपासत आहे...' : 'कनेक्शन तपासा व सेव्ह करा'}</span>
                        </button>

                        {isSupabaseConnected && (
                          <button
                            type="button"
                            onClick={handleSyncAllToCloud}
                            disabled={cloudSyncing}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors disabled:opacity-50 cursor-pointer shadow-xs flex items-center space-x-1.5"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{cloudSyncing ? 'सिंक होत आहे...' : '🚀 स्थानिक डेटा क्लाउडवर पाठवा'}</span>
                          </button>
                        )}
                      </div>

                      {cloudStatusMsg && (
                        <div
                          className={`p-2.5 rounded-xl text-xs ${
                            cloudStatusMsg.isError
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold'
                          }`}
                        >
                          {cloudStatusMsg.text}
                        </div>
                      )}

                      {cloudSyncMsg && (
                        <div
                          className={`p-2.5 rounded-xl text-xs ${
                            cloudSyncMsg.isError
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold'
                          }`}
                        >
                          {cloudSyncMsg.text}
                        </div>
                      )}
                    </form>
                  </div>

                  <div className="pt-3 border-t border-stone-200/80 text-[11px] text-stone-500 space-y-1">
                    <p className="font-semibold text-stone-700">Supabase कसे मिळवायचे? (मोफत):</p>
                    <p>१. <code>supabase.com</code> वर जाऊन मोफत अकाउंट तयार करा.</p>
                    <p>२. <code>Project Settings → API</code> मधून Project URL व Anon Key कॉपी करा.</p>
                    <p>३. <code>SQL Editor</code> मध्ये <code>supabase/schema.sql</code> मधील कोड पेस्ट करून Run करा.</p>
                  </div>
                </div>

                {/* Option 2: JSON Backup & Device Transfer */}
                <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <h4 className="font-bold text-xs sm:text-sm text-stone-900 flex items-center space-x-1.5">
                      <Download className="w-4 h-4 text-blue-600" />
                      <span>पर्याय २: थेट बॅकअप फाईल (Supabase शिवाय!)</span>
                    </h4>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      जर तुम्हाला क्लाउड डेटाबेस जोडायचा नसेल, तर तुम्ही या मोबाईलमधील सर्व डेटा एका क्लिकवर JSON फाईल म्हणून डाउनलोड करू शकता आणि दुसऱ्या कोणत्याही फोन किंवा कॉम्प्युटरवर अपलोड करू शकता.
                    </p>

                    <div className="space-y-3 pt-2">
                      <button
                        type="button"
                        onClick={handleExportBackup}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center space-x-2 transition-colors cursor-pointer shadow-xs"
                      >
                        <Download className="w-4 h-4" />
                        <span>सर्व डेटा बॅकअप डाऊनलोड करा (JSON Backup)</span>
                      </button>

                      <div className="p-3 bg-white rounded-xl border border-stone-200 text-xs space-y-1.5">
                        <label className="block font-bold text-stone-700">
                          दुसऱ्या फोनमध्ये बॅकअप इम्पोर्ट करा:
                        </label>
                        <input
                          type="file"
                          accept=".json,application/json"
                          onChange={handleImportBackup}
                          className="w-full text-xs text-stone-600 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-900 hover:file:bg-amber-200 cursor-pointer"
                        />
                        <span className="text-[10px] text-stone-400 block">
                          डाऊनलोड केलेली <code>.json</code> फाईल निवडा. सर्व डेटा त्वरित लोड होईल.
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed">
                    💡 <strong>डेव्हलपरसाठी टीप:</strong> जर तुम्ही बॅकअप फाईल प्रोजेक्ट कोडमध्ये समाविष्ट केली, तर सर्व युजर्सना कोणत्याही डेटाबेसशिवाय कायमस्वरूपी तो डेटा दिसेल.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          EDIT MODAL 1: EVENT
          ========================================================================= */}
      {editingEvent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-stone-200 my-8 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-saffron-100 text-saffron-700 rounded-xl">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-maroon-900">उपक्रमाची माहिती संपादित करा</h3>
                  <p className="text-xs text-stone-500">बदल केलेले तपशील मुख्य वेबसाइटवर त्वरित लागू होतील</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">उपक्रमाचे नाव / शीर्षक *</label>
                <input
                  type="text"
                  required
                  value={editingEvent.title}
                  onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">वर्ग (Category)</label>
                  <select
                    value={editingEvent.category}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, category: e.target.value as EventItem['category'] })
                    }
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  >
                    <option value="garba">गरबा</option>
                    <option value="dahi_handi">दहीहंडी</option>
                    <option value="social_service">समाजसेवा</option>
                    <option value="blood_donation">रक्तदान</option>
                    <option value="tree_plantation">वृक्षारोपण</option>
                    <option value="cultural">सांस्कृतिक</option>
                    <option value="other">इतर</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">वर्ग नाव (Label)</label>
                  <input
                    type="text"
                    value={editingEvent.category_label || ''}
                    placeholder="उदा. उत्सव व संस्कृती"
                    onChange={(e) => setEditingEvent({ ...editingEvent, category_label: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">परंपरा</label>
                  <input
                    type="text"
                    value={editingEvent.tradition_years || ''}
                    placeholder="उदा. १७ वर्षांची परंपरा"
                    onChange={(e) => setEditingEvent({ ...editingEvent, tradition_years: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">दिनांक / काळ</label>
                  <input
                    type="text"
                    value={editingEvent.date_text}
                    onChange={(e) => setEditingEvent({ ...editingEvent, date_text: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">स्थळ</label>
                  <input
                    type="text"
                    value={editingEvent.location}
                    onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">थोडक्यात वर्णन *</label>
                <input
                  type="text"
                  required
                  value={editingEvent.short_desc}
                  onChange={(e) => setEditingEvent({ ...editingEvent, short_desc: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">सविस्तर माहिती ('अधिक वाचा' साठी)</label>
                <textarea
                  rows={4}
                  value={editingEvent.full_desc}
                  onChange={(e) => setEditingEvent({ ...editingEvent, full_desc: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none font-devanagari"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">उपक्रमाचा फोटो</label>
                <div className="flex items-center space-x-3 mb-2">
                  {editingEvent.image_url && (
                    <img
                      src={editingEvent.image_url}
                      alt=""
                      className="w-16 h-12 rounded-lg object-cover border border-stone-200"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditEventFileChange}
                    className="text-xs text-stone-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-saffron-50 file:text-saffron-700 hover:file:bg-saffron-100"
                  />
                </div>
                <input
                  type="text"
                  value={editingEvent.image_url}
                  placeholder="किंवा थेट फोटो लिंक द्या..."
                  onChange={(e) => setEditingEvent({ ...editingEvent, image_url: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl"
                />
                {modalUploading && (
                  <div className="mt-2 space-y-1">
                    <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-saffron-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${modalUploadProgress}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-saffron-600 font-bold">
                      फोटो Supabase स्टोरेजवर अपलोड होत आहे ({modalUploadProgress}%)...
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl transition"
                >
                  रद्द करा
                </button>
                <button
                  type="submit"
                  className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition"
                >
                  बदल जतन करा
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          EDIT MODAL 2: COMMITTEE MEMBER
          ========================================================================= */}
      {editingMember && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-stone-200 my-8 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-saffron-100 text-saffron-700 rounded-xl">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-maroon-900">कार्यकारणी सदस्य संपादन</h3>
                  <p className="text-xs text-stone-500">सदस्याचे नाव, पद व छायाचित्र बदला</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateMember} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">पूर्ण नाव *</label>
                <input
                  type="text"
                  required
                  value={editingMember.name}
                  onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">पद (Designation) *</label>
                  <input
                    type="text"
                    required
                    value={editingMember.designation}
                    onChange={(e) => setEditingMember({ ...editingMember, designation: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">विभाग</label>
                  <select
                    value={editingMember.role_category}
                    onChange={(e) =>
                      setEditingMember({
                        ...editingMember,
                        role_category: e.target.value as CommitteeMember['role_category'],
                      })
                    }
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  >
                    <option value="core">मुख्य कार्यकारणी</option>
                    <option value="director">संचालक मंडळ</option>
                    <option value="youth">युवा आघाडी</option>
                    <option value="women">महिला आघाडी</option>
                    <option value="advisory">सल्लागार समिती</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">संपर्क क्रमांक (पर्यायी)</label>
                <input
                  type="text"
                  value={editingMember.phone || ''}
                  placeholder="उदा. +91 98765 43210"
                  onChange={(e) => setEditingMember({ ...editingMember, phone: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">छायाचित्र (Photo)</label>
                <div className="flex items-center space-x-3 mb-2">
                  {editingMember.photo_url && (
                    <img
                      src={editingMember.photo_url}
                      alt=""
                      className="w-12 h-12 rounded-full object-cover border border-stone-200"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditMemberPhotoChange}
                    className="text-xs text-stone-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-saffron-50 file:text-saffron-700 hover:file:bg-saffron-100"
                  />
                </div>
                <input
                  type="text"
                  value={editingMember.photo_url || ''}
                  placeholder="किंवा फोटो लिंक..."
                  onChange={(e) => setEditingMember({ ...editingMember, photo_url: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl transition"
                >
                  रद्द करा
                </button>
                <button
                  type="submit"
                  className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition"
                >
                  बदल जतन करा
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          EDIT MODAL 3: GALLERY PHOTO
          ========================================================================= */}
      {editingPhoto && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-stone-200 my-8 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-saffron-100 text-saffron-700 rounded-xl">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-maroon-900">गॅलरी फोटो संपादन</h3>
                  <p className="text-xs text-stone-500">फोटोचे शीर्षक, वर्ग व छायाचित्र बदला</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePhoto} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">फोटोचे शीर्षक *</label>
                <input
                  type="text"
                  required
                  value={editingPhoto.title}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">विभाग / उत्सव</label>
                  <select
                    value={editingPhoto.category}
                    onChange={(e) => {
                      const cat = e.target.value as GalleryImage['category'];
                      const labels: Record<string, string> = {
                        garba: 'गरबा महोत्सव',
                        'dahi-handi': 'दहीहंडी उत्सव',
                        'blood-donation': 'रक्तदान शिबिर',
                        'tree-plantation': 'वृक्षारोपण',
                        community: 'सामूहिक सोहळे',
                        vip: 'मान्यवर व सत्कार (VIP)',
                        other: 'इतर उपक्रम',
                      };
                      setEditingPhoto({ ...editingPhoto, category: cat, category_label: labels[cat] || cat });
                    }}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  >
                    <option value="garba">गरबा महोत्सव</option>
                    <option value="dahi-handi">दहीहंडी उत्सव</option>
                    <option value="blood-donation">रक्तदान शिबिर</option>
                    <option value="tree-plantation">वृक्षारोपण</option>
                    <option value="community">सामूहिक सोहळे</option>
                    <option value="vip">मान्यवर व सत्कार (VIP)</option>
                    <option value="other">इतर उपक्रम</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">वर्ष</label>
                  <input
                    type="text"
                    value={editingPhoto.year || ''}
                    placeholder="उदा. २०२४"
                    onChange={(e) => setEditingPhoto({ ...editingPhoto, year: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">तपशील (वर्णन)</label>
                <textarea
                  rows={2}
                  value={editingPhoto.description || ''}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none font-devanagari"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">कॅपशन (Short Caption)</label>
                <input
                  type="text"
                  placeholder="उदा. आरती सोहळा २०२४"
                  value={editingPhoto.caption || ''}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, caption: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">संबंधित फोटो अल्बम (Album)</label>
                <select
                  value={editingPhoto.album_id || ''}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, album_id: e.target.value || undefined })}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                >
                  <option value="">कोणताही अल्बम नाही (स्वतंत्र फोटो)</option>
                  {photoAlbums.map((alb) => (
                    <option key={alb.id} value={alb.id}>
                      📁 {alb.title} ({alb.year || 'सर्व'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">छायाचित्र (Photo)</label>
                <div className="flex items-center space-x-3 mb-2">
                  {editingPhoto.image_url && (
                    <img
                      src={editingPhoto.image_url}
                      alt=""
                      className="w-16 h-16 rounded-xl object-cover border border-stone-200"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditPhotoFileChange}
                    className="text-xs text-stone-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-saffron-50 file:text-saffron-700 hover:file:bg-saffron-100"
                  />
                </div>
                <input
                  type="text"
                  value={editingPhoto.image_url || ''}
                  placeholder="किंवा फोटो लिंक..."
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, image_url: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl"
                />
                {modalUploading && (
                  <div className="mt-2 space-y-1">
                    <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-saffron-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${modalUploadProgress}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-saffron-600 font-bold">
                      फोटो Supabase स्टोरेजवर अपलोड होत आहे ({modalUploadProgress}%)...
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditingPhoto(null)}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl transition"
                >
                  रद्द करा
                </button>
                <button
                  type="submit"
                  className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition"
                >
                  बदल जतन करा
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          EDIT MODAL 4: ANNOUNCEMENT
          ========================================================================= */}
      {editingAnnouncement && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-stone-200 my-8 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-saffron-100 text-saffron-700 rounded-xl">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-maroon-900">सूचना संपादन</h3>
                  <p className="text-xs text-stone-500">सूचनेचे शीर्षक व मजकूर अद्ययावत करा</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingAnnouncement(null)}
                className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateAnnouncement} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">सूचनेचे शीर्षक *</label>
                <input
                  type="text"
                  required
                  value={editingAnnouncement.title}
                  onChange={(e) => setEditingAnnouncement({ ...editingAnnouncement, title: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">तपशील (मजकूर) *</label>
                <textarea
                  rows={3}
                  required
                  value={editingAnnouncement.content}
                  onChange={(e) => setEditingAnnouncement({ ...editingAnnouncement, content: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none font-devanagari"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">दिनांक मजकूर</label>
                <input
                  type="text"
                  value={editingAnnouncement.publish_date || ''}
                  onChange={(e) => setEditingAnnouncement({ ...editingAnnouncement, publish_date: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditingAnnouncement(null)}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl transition"
                >
                  रद्द करा
                </button>
                <button
                  type="submit"
                  className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition"
                >
                  बदल जतन करा
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* =========================================================================
          EDIT MODAL 5: PHOTO ALBUM
          ========================================================================= */}
      {editingAlbum && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-stone-200 my-8 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-saffron-100 text-saffron-700 rounded-xl">
                  <Folder className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-maroon-900">फोटो अल्बम संपादन</h3>
                  <p className="text-xs text-stone-500">अल्बमचे शीर्षक, उत्सव व कव्हर फोटो बदला</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingAlbum(null)}
                className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateAlbum} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">अल्बमचे शीर्षक *</label>
                <input
                  type="text"
                  required
                  value={editingAlbum.title}
                  onChange={(e) => setEditingAlbum({ ...editingAlbum, title: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">संबंधित उत्सव / उपक्रम</label>
                  <input
                    type="text"
                    value={editingAlbum.event_name || ''}
                    placeholder="उदा. भव्य गरबा महोत्सव २०२४"
                    onChange={(e) => setEditingAlbum({ ...editingAlbum, event_name: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">वर्ष (Year)</label>
                  <input
                    type="text"
                    value={editingAlbum.year || ''}
                    placeholder="उदा. २०२४"
                    onChange={(e) => setEditingAlbum({ ...editingAlbum, year: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">श्रेणी (Category)</label>
                  <select
                    value={editingAlbum.category || 'other'}
                    onChange={(e) =>
                      setEditingAlbum({ ...editingAlbum, category: e.target.value as PhotoAlbum['category'] })
                    }
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  >
                    <option value="garba">गरबा महोत्सव</option>
                    <option value="dahi-handi">दहीहंडी उत्सव</option>
                    <option value="blood-donation">रक्तदान शिबिर</option>
                    <option value="tree-plantation">वृक्षारोपण</option>
                    <option value="community">सामूहिक सोहळे</option>
                    <option value="vip">मान्यवर व सत्कार (VIP)</option>
                    <option value="other">इतर उपक्रम</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">तारीख / काळ</label>
                  <input
                    type="text"
                    value={editingAlbum.date || ''}
                    placeholder="उदा. ऑक्टोबर २०२४"
                    onChange={(e) => setEditingAlbum({ ...editingAlbum, date: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">वर्णन (Description)</label>
                <textarea
                  rows={2}
                  value={editingAlbum.description || ''}
                  onChange={(e) => setEditingAlbum({ ...editingAlbum, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:border-saffron-500 outline-none font-devanagari"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">कव्हर फोटो (Cover Photo)</label>
                <div className="flex items-center space-x-3 mb-2">
                  {editingAlbum.cover_image_url && (
                    <img
                      src={editingAlbum.cover_image_url}
                      alt=""
                      className="w-16 h-12 rounded-xl object-cover border border-stone-200"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditAlbumFileChange}
                    className="text-xs text-stone-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-saffron-50 file:text-saffron-700 hover:file:bg-saffron-100"
                  />
                </div>
                <input
                  type="text"
                  value={editingAlbum.cover_image_url || ''}
                  placeholder="किंवा कव्हर फोटो लिंक..."
                  onChange={(e) => setEditingAlbum({ ...editingAlbum, cover_image_url: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl"
                />
                {modalUploading && (
                  <div className="mt-2 space-y-1">
                    <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-saffron-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${modalUploadProgress}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-saffron-600 font-bold">
                      फोटो Supabase स्टोरेजवर अपलोड होत आहे ({modalUploadProgress}%)...
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditingAlbum(null)}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl transition"
                >
                  रद्द करा
                </button>
                <button
                  type="submit"
                  disabled={modalUploading}
                  className="bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition disabled:opacity-50"
                >
                  बदल जतन करा
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
