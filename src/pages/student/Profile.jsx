import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiPhone, FiHash, FiCpu, FiLock, FiCamera } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import { Spinner } from '../../components/common/Loader';
import { getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    studentId: user?.studentId || '',
    department: user?.department || '',
    phone: user?.phone || '',
  });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar?.url || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const setP = (f) => (e) => setProfileForm({ ...profileForm, [f]: e.target.value });
  const setPw = (f) => (e) => setPasswordForm({ ...passwordForm, [f]: e.target.value });

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const fd = new FormData();
      Object.entries(profileForm).forEach(([k, v]) => fd.append(k, v));
      if (avatarFile) fd.append('avatar', avatarFile);
      const res = await userService.updateProfile(fd);
      updateUser(res.data.data);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return toast.error('New passwords do not match');
    }
    setPasswordLoading(true);
    try {
      await userService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="page-title">My Profile</h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Manage your account information.</p>
      </div>

      <div className="space-y-6">
        {/* Profile form */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
          <h2 className="section-title mb-5">Personal Information</h2>
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            {/* Avatar */}
            <div className="flex items-center gap-4 mb-2">
              <div className="relative">
                {avatarPreview || user?.avatar ? (
                  <img src={avatarPreview || user?.avatar} alt="Avatar" className="w-16 h-16 rounded-full object-cover border-2 border-primary-200 dark:border-primary-700" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-600 to-primary-900 flex items-center justify-center text-white text-2xl font-bold">
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                )}
                <label className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700">
                  <FiCamera size={12} className="text-white" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                </label>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{user?.name}</p>
                <p className="text-sm text-gray-400 capitalize">{user?.role} · {user?.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input type="text" className="input pl-9" value={profileForm.name} onChange={setP('name')} required />
                </div>
              </div>
              <div>
                <label className="label">Student ID</label>
                <div className="relative">
                  <FiHash className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input type="text" className="input pl-9" value={profileForm.studentId} onChange={setP('studentId')} />
                </div>
              </div>
              <div>
                <label className="label">Department</label>
                <div className="relative">
                  <FiCpu className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input type="text" className="input pl-9" value={profileForm.department} onChange={setP('department')} />
                </div>
              </div>
              <div>
                <label className="label">Phone</label>
                <div className="relative">
                  <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input type="tel" className="input pl-9" value={profileForm.phone} onChange={setP('phone')} />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" className="btn-primary" disabled={profileLoading}>
                {profileLoading ? <><Spinner size="sm" />Saving...</> : 'Save Changes'}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Password form */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
          <h2 className="section-title mb-5">Change Password</h2>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            {[
              ['currentPassword', 'Current Password'],
              ['newPassword', 'New Password'],
              ['confirmPassword', 'Confirm New Password'],
            ].map(([field, label]) => (
              <div key={field}>
                <label className="label">{label}</label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input
                    type="password"
                    className="input pl-9"
                    placeholder="••••••••"
                    value={passwordForm[field]}
                    onChange={setPw(field)}
                    required
                    minLength={field !== 'currentPassword' ? 6 : undefined}
                  />
                </div>
              </div>
            ))}
            <div className="flex justify-end">
              <button type="submit" className="btn-primary" disabled={passwordLoading}>
                {passwordLoading ? <><Spinner size="sm" />Updating...</> : 'Update Password'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
