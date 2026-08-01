"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { 
  Dumbbell, 
  Calendar, 
  Users, 
  TrendingUp, 
  LogOut, 
  Plus, 
  X, 
  Shield, 
  Clock, 
  User, 
  UserCheck, 
  Activity, 
  DollarSign, 
  Menu
} from 'lucide-react';

interface FitnessClass {
  id: string;
  name: string;
  trainer: string;
  time: string;
  enrolled: number;
  maxCapacity: number;
  category: string;
  description: string;
}

interface DashboardData {
  metrics: {
    totalStudents: number;
    activeTrainers: number;
    classesToday: number;
    monthlyRevenue: number;
  };
  attendanceHistory: Array<{ day: string; attendance: number }>;
  distribution: Array<{ name: string; count: number }>;
}

export default function HomePage() {
  const { user, token, loading, login, register, logout } = useAuth();
  
  // Authentication Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Registration Form States
  const [isLoginView, setIsLoginView] = useState(true);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<'admin' | 'student'>('student');

  // Tab State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'classes' | 'admin' | 'profile'>('dashboard');

  // Profile Data States
  const [profileData, setProfileData] = useState<any>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editPhone, setEditPhone] = useState('');
  const [editEmergencyContact, setEditEmergencyContact] = useState('');
  const [editMedicalConditions, setEditMedicalConditions] = useState('');
  const [editFitnessLevel, setEditFitnessLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  
  // App States
  const [classes, setClasses] = useState<FitnessClass[]>([]);
  const [myClasses, setMyClasses] = useState<FitnessClass[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modal State for adding a class
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassTrainer, setNewClassTrainer] = useState('');
  const [newClassTime, setNewClassTime] = useState('');
  const [newClassCapacity, setNewClassCapacity] = useState('20');
  const [newClassCategory, setNewClassCategory] = useState('Strength');
  const [newClassDesc, setNewClassDesc] = useState('');

  // Fetch Data when authenticated
  useEffect(() => {
    if (token) {
      fetchDashboard();
      fetchClasses();
      fetchMyClasses();
    }
  }, [token]);

  // Set default tab for admin
  useEffect(() => {
    if (user?.role === 'admin') {
      setActiveTab('dashboard');
    }
  }, [user]);

  // Fetch profile when profile tab is active
  useEffect(() => {
    if (activeTab === 'profile') {
      fetchProfile();
    }
  }, [activeTab]);

  const fetchDashboard = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/dashboard', {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error('Failed to fetch dashboard data');
      const data = await res.json();
      setDashboardData(data);
    } catch (err: any) {
      console.error(err);
      setError('Could not connect to backend server. Make sure the backend is running!');
    }
  };

  const fetchClasses = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/classes');
      if (!res.ok) throw new Error('Failed to fetch classes');
      const data = await res.json();
      setClasses(data);
    } catch (err: any) {
      console.error(err);
    }
  };

  const fetchMyClasses = async () => {
    if (!token) return;
    try {
      const res = await fetch('http://localhost:5000/api/classes/my-classes', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch user classes');
      const data = await res.json();
      setMyClasses(data);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsSubmitting(true);
    try {
      const success = await login(email, password);
      if (success) {
        setSuccess('Logged in successfully!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Invalid credentials');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsSubmitting(true);
    try {
      if (regPassword.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }
      const success = await register(regName, regEmail, regPassword, regRole);
      if (success) {
        setSuccess('Account created and logged in successfully!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fetchProfile = async () => {
    if (!token) return;
    try {
      const res = await fetch('http://localhost:5000/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch profile details');
      const data = await res.json();
      setProfileData(data.user);
      
      // Populate edit fields
      setEditPhone(data.user.phone || '');
      setEditEmergencyContact(data.user.emergencyContact || '');
      setEditMedicalConditions(data.user.medicalConditions || '');
      setEditFitnessLevel(data.user.fitnessLevel || 'beginner');
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch user profile.');
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch('http://localhost:5000/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          phone: editPhone,
          emergencyContact: editEmergencyContact,
          medicalConditions: editMedicalConditions,
          fitnessLevel: editFitnessLevel
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile');
      
      setSuccess('Profile updated successfully!');
      setProfileData(data.user);
      setIsEditingProfile(false);
      
      // Sync with localStorage
      const updatedUser = { ...user, name: data.user.name, email: data.user.email, role: data.user.role };
      localStorage.setItem('ms_user', JSON.stringify(updatedUser));
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
      setTimeout(() => setError(''), 4000);
    }
  };

  const renderProfile = () => {
    if (!profileData) {
      return (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
          <Activity size={48} style={{ margin: '0 auto 1rem', display: 'block', animation: 'pulseGlow 2s infinite' }} />
          <p>Loading profile details...</p>
        </div>
      );
    }

    return (
      <div className="profile-grid animate-fade-in">
        {/* Left Sidebar Card */}
        <div className="glass-card profile-sidebar-card">
          <div className="profile-avatar-large">
            {profileData.name.charAt(0)}
          </div>
          <h2 className="profile-name">{profileData.name}</h2>
          <span className={`profile-role-badge ${profileData.role === 'admin' ? 'admin-role' : ''}`}>
            {profileData.role === 'admin' ? 'Coach / Instructor' : 'Athlete Member'}
          </span>
          
          <ul className="profile-info-list">
            <li className="profile-info-item">
              <span className="profile-info-label">Email Address</span>
              <span className="profile-info-value">{profileData.email}</span>
            </li>
            <li className="profile-info-item">
              <span className="profile-info-label">Contact Number</span>
              <span className="profile-info-value">{profileData.phone || 'Not Specified'}</span>
            </li>
            <li className="profile-info-item">
              <span className="profile-info-label">Access Level</span>
              <span className="profile-info-value" style={{ textTransform: 'capitalize' }}>{profileData.role}</span>
            </li>
          </ul>
        </div>

        {/* Right Details Card */}
        <div className="glass-card profile-details-card">
          <h3 className="profile-section-title">Academy Profile Details</h3>

          {!isEditingProfile ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {profileData.role === 'student' ? (
                <>
                  <div>
                    <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Fitness Conditioning Level</h4>
                    <span className={`fitness-badge ${profileData.fitnessLevel || 'beginner'}`}>
                      {profileData.fitnessLevel || 'beginner'}
                    </span>
                  </div>

                  <div>
                    <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Emergency Contact Info</h4>
                    <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{profileData.emergencyContact || 'No emergency contact details provided.'}</p>
                  </div>

                  <div>
                    <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Medical History & Injury Notes</h4>
                    {profileData.medicalConditions ? (
                      <div className="medical-alert-box">
                        <Shield size={20} style={{ color: 'var(--error)', flexShrink: 0 }} />
                        <div>
                          <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Active Medical Note</p>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{profileData.medicalConditions}</p>
                        </div>
                      </div>
                    ) : (
                      <p style={{ color: 'var(--text-secondary)' }}>No injuries or medical conditions declared.</p>
                    )}
                  </div>
                </>
              ) : (
                <div>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Coach Credentials</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                    <UserCheck size={20} style={{ color: 'var(--accent-neon)' }} />
                    <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>Certified MS Performance Instructor</span>
                  </div>
                </div>
              )}

              {profileData.role === 'student' && (
                <button 
                  onClick={() => setIsEditingProfile(true)} 
                  className="btn btn-secondary"
                  style={{ alignSelf: 'flex-start', marginTop: '1rem' }}
                >
                  Update Profile Details
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="edit-phone">Contact Number</label>
                <input
                  id="edit-phone"
                  type="text"
                  className="form-input"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="e.g. +1 (555) 019-2834"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-fitness-level">Fitness Level</label>
                <select
                  id="edit-fitness-level"
                  className="form-input"
                  value={editFitnessLevel}
                  onChange={(e) => setEditFitnessLevel(e.target.value as any)}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced (Competitive Athlete)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-emergency-contact">Emergency Contact Name & Phone</label>
                <input
                  id="edit-emergency-contact"
                  type="text"
                  className="form-input"
                  value={editEmergencyContact}
                  onChange={(e) => setEditEmergencyContact(e.target.value)}
                  placeholder="e.g. Jane Doe (555-0199)"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-medical-conditions">Medical Conditions / Injuries / Alerts</label>
                <textarea
                  id="edit-medical-conditions"
                  className="form-input"
                  rows={3}
                  value={editMedicalConditions}
                  onChange={(e) => setEditMedicalConditions(e.target.value)}
                  placeholder="List any details coaches need to be aware of during high-intensity training..."
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button 
                  type="button" 
                  onClick={() => setIsEditingProfile(false)} 
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  };

  const handleEnroll = async (classId: string) => {
    if (!token) return;
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`http://localhost:5000/api/classes/${classId}/enroll`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Enrollment failed');
      }
      setSuccess(`Successfully enrolled in ${data.targetClass.name}!`);
      fetchClasses();
      fetchMyClasses();
      fetchDashboard();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
      setTimeout(() => setError(''), 4000);
    }
  };

  const handleCancelEnrollment = async (classId: string) => {
    if (!token) return;
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`http://localhost:5000/api/classes/${classId}/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Cancellation failed');
      }
      setSuccess(`Cancelled enrollment for ${data.targetClass.name}.`);
      fetchClasses();
      fetchMyClasses();
      fetchDashboard();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
      setTimeout(() => setError(''), 4000);
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch('http://localhost:5000/api/classes', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newClassName,
          trainer: newClassTrainer,
          time: newClassTime,
          maxCapacity: Number(newClassCapacity),
          category: newClassCategory,
          description: newClassDesc
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create class');
      }
      setSuccess(`Successfully created class ${data.name}!`);
      setIsModalOpen(false);
      
      // Reset form fields
      setNewClassName('');
      setNewClassTrainer('');
      setNewClassTime('');
      setNewClassCapacity('20');
      setNewClassDesc('');
      
      fetchClasses();
      fetchDashboard();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
      setTimeout(() => setError(''), 4000);
    }
  };

  // Loading Screen
  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center', backgroundColor: '#08090c' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div className="stat-icon" style={{ animation: 'pulseGlow 2s infinite', width: '60px', height: '60px' }}>
            <Dumbbell size={32} />
          </div>
          <p style={{ color: '#94a3b8', fontWeight: 500, fontSize: '1rem' }}>Loading Academy Portal...</p>
        </div>
      </div>
    );
  }

  // Authentication Required Layout
  if (!user) {
    return (
      <div className="auth-page">
        <div className="auth-card animate-fade-in">
          <div className="auth-header">
            <div className="stat-icon" style={{ margin: '0 auto 1rem', width: '52px', height: '52px' }}>
              <Dumbbell size={28} />
            </div>
            <h2 className="auth-title">MS Physical Academy</h2>
            <p className="auth-subtitle">
              {isLoginView 
                ? 'Welcome back! Sign in to access your dashboard' 
                : 'Create an account to join the training academy'}
            </p>
          </div>

          {authError && (
            <div className="alert alert-danger">
              <Shield size={18} />
              <span>{authError}</span>
            </div>
          )}

          {isLoginView ? (
            <form onSubmit={handleLoginSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  className="form-input"
                  placeholder="you@msphysical.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', padding: '0.85rem', marginBottom: '1rem' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Verifying Credentials...' : 'Sign In'}
              </button>
              
              <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Don&apos;t have an account?{' '}
                <button 
                  type="button" 
                  onClick={() => { setIsLoginView(false); setAuthError(''); }}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-neon)', cursor: 'pointer', fontWeight: 600, padding: 0 }}
                >
                  Sign Up
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="register-name">Full Name</label>
                <input
                  id="register-name"
                  type="text"
                  className="form-input"
                  placeholder="John Doe"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="register-email">Email Address</label>
                <input
                  id="register-email"
                  type="email"
                  className="form-input"
                  placeholder="john@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="register-password">Password</label>
                <input
                  id="register-password"
                  type="password"
                  className="form-input"
                  placeholder="Min 6 characters"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" htmlFor="register-role">I want to register as a</label>
                <select
                  id="register-role"
                  className="form-input"
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as 'admin' | 'student')}
                >
                  <option value="student">Student / Athlete</option>
                  <option value="admin">Coach / Administrator</option>
                </select>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', padding: '0.85rem', marginBottom: '1rem' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating Account...' : 'Sign Up'}
              </button>
              
              <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Already have an account?{' '}
                <button 
                  type="button" 
                  onClick={() => { setIsLoginView(true); setAuthError(''); }}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-neon)', cursor: 'pointer', fontWeight: 600, padding: 0 }}
                >
                  Sign In
                </button>
              </div>
            </form>
          )}

          <div className="hint-box" style={{ marginTop: '1.5rem' }}>
            <p style={{ fontWeight: 600, color: 'var(--accent-neon)', marginBottom: '0.5rem' }}>Demo Accounts:</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div>🔑 Student: <strong>student@msphysical.com</strong> / <strong>student123</strong></div>
              <div>🔑 Coach/Admin: <strong>admin@msphysical.com</strong> / <strong>admin123</strong></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard Page component
  const renderDashboard = () => {
    if (!dashboardData) {
      return (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
          <Activity size={48} style={{ margin: '0 auto 1rem', display: 'block' }} />
          <p>No dashboard data available. Connect backend api to load stats.</p>
        </div>
      );
    }

    const { metrics, attendanceHistory, distribution } = dashboardData;

    return (
      <div className="animate-fade-in">
        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="glass-card">
            <div className="stat-header">
              <span>Total Active Members</span>
              <div className="stat-icon"><Users size={18} /></div>
            </div>
            <div className="stat-value">{metrics.totalStudents}</div>
            <div className="stat-footer">
              <span className="stat-trend-up">+12%</span> since last month
            </div>
          </div>

          <div className="glass-card">
            <div className="stat-header">
              <span>Certified Trainers</span>
              <div className="stat-icon"><UserCheck size={18} /></div>
            </div>
            <div className="stat-value">{metrics.activeTrainers}</div>
            <div className="stat-footer">
              Professional coaches active today
            </div>
          </div>

          <div className="glass-card">
            <div className="stat-header">
              <span>Classes Running Today</span>
              <div className="stat-icon"><Calendar size={18} /></div>
            </div>
            <div className="stat-value">{metrics.classesToday}</div>
            <div className="stat-footer">
              Next starts in 45 minutes
            </div>
          </div>

          <div className="glass-card">
            <div className="stat-header">
              <span>Monthly Revenue</span>
              <div className="stat-icon"><DollarSign size={18} /></div>
            </div>
            <div className="stat-value">${metrics.monthlyRevenue}</div>
            <div className="stat-footer">
              <span className="stat-trend-up">+8.4%</span> target achieved
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="chart-container">
          <div className="glass-card chart-card">
            <h3 className="chart-title">Weekly Attendance Rates (%)</h3>
            <div className="bar-chart">
              {attendanceHistory.map((item, idx) => (
                <div key={idx} className="bar-wrapper">
                  <div className="bar" style={{ height: `${item.attendance}%` }}>
                    <span className="bar-value">{item.attendance}%</span>
                  </div>
                  <span className="bar-label">{item.day}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card chart-card">
            <h3 className="chart-title">Class Focus Areas</h3>
            <div className="category-list">
              {distribution.map((cat, idx) => {
                const colors = ['#a3e635', '#3b82f6', '#10b981', '#f59e0b'];
                return (
                  <div key={idx} className="category-item">
                    <div className="category-info">
                      <div 
                        className="category-indicator" 
                        style={{ backgroundColor: colors[idx % colors.length] }}
                      />
                      <span className="category-name">{cat.name}</span>
                    </div>
                    <span className="category-count">{cat.count} classes</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Panel for Student */}
        {user.role === 'student' && (
          <div className="glass-card" style={{ marginTop: '2.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Activity size={20} style={{ color: 'var(--accent-neon)' }} />
              Your Active Enrolled Classes ({myClasses.length})
            </h3>
            
            {myClasses.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                You haven&apos;t enrolled in any physical classes yet. Head over to the Classes tab to reserve your spot!
              </p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                {myClasses.map(cls => (
                  <div key={cls.id} style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cls.name}</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{cls.time}</p>
                    </div>
                    <button 
                      onClick={() => handleCancelEnrollment(cls.id)} 
                      className="btn btn-secondary" 
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                    >
                      Leave
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="app-container">
      {/* Responsive Hamburger for Mobile */}
      <button 
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
        style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: '1001', display: 'none', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '50%', width: '48px', height: '48px', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}
        className="mobile-menu-toggle"
      >
        <Menu size={24} />
      </button>

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <a href="#" className="sidebar-logo">
          <Dumbbell size={24} style={{ color: 'var(--accent-neon)' }} />
          <span>MS</span>PHYSICAL
        </a>

        <ul className="sidebar-menu">
          <li>
            <button 
              onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }} 
              className={`sidebar-link ${activeTab === 'dashboard' ? 'active' : ''}`}
              style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
            >
              <TrendingUp size={18} />
              Dashboard
            </button>
          </li>
          <li>
            <button 
              onClick={() => { setActiveTab('classes'); setMobileMenuOpen(false); }} 
              className={`sidebar-link ${activeTab === 'classes' ? 'active' : ''}`}
              style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
            >
              <Calendar size={18} />
              Training Classes
            </button>
          </li>
          {user.role === 'admin' && (
            <li>
              <button 
                onClick={() => { setActiveTab('admin'); setMobileMenuOpen(false); }} 
                className={`sidebar-link ${activeTab === 'admin' ? 'active' : ''}`}
                style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
              >
                <Shield size={18} />
                Coach Management
              </button>
            </li>
          )}
          <li>
            <button 
              onClick={() => { setActiveTab('profile'); setMobileMenuOpen(false); }} 
              className={`sidebar-link ${activeTab === 'profile' ? 'active' : ''}`}
              style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
            >
              <User size={18} />
              My Profile
            </button>
          </li>
        </ul>

        <div className="sidebar-footer">
          <div 
            className={`user-badge clickable ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => { setActiveTab('profile'); setMobileMenuOpen(false); }}
          >
            <div className="user-avatar">
              {user.name.charAt(0)}
            </div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role">{user.role}</span>
            </div>
          </div>
          <button 
            onClick={logout} 
            className="sidebar-link" 
            style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', marginTop: '0.5rem', color: '#fda4af' }}
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="main-content">
        <header className="top-header">
          <div className="page-title">
            <h1>
              {activeTab === 'dashboard' && 'Athletic Dashboard'}
              {activeTab === 'classes' && 'Academy Classes'}
              {activeTab === 'admin' && 'Coach Control Panel'}
              {activeTab === 'profile' && 'Athlete Profile'}
            </h1>
            <p>
              {activeTab === 'dashboard' && `Welcome back, ${user.name}. Focus on your training objectives today.`}
              {activeTab === 'classes' && 'Reserve your slots and manage physical conditioning programs.'}
              {activeTab === 'admin' && 'Create and audit sports performance training classes.'}
              {activeTab === 'profile' && (user.role === 'admin' ? 'Review academy administration credentials and dashboard parameters.' : 'Manage your conditioning profile, history, and medical details.')}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {activeTab === 'classes' && user.role === 'admin' && (
              <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
                <Plus size={18} /> Create Class
              </button>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.5rem 1rem', borderRadius: '50px', border: '1px solid var(--border-color)' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)' }} />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>API Connected</span>
            </div>
          </div>
        </header>

        {/* Global Notifications */}
        {success && (
          <div className="alert alert-success animate-fade-in" style={{ marginBottom: '2rem' }}>
            <UserCheck size={18} />
            <span>{success}</span>
          </div>
        )}
        {error && (
          <div className="alert alert-danger animate-fade-in" style={{ marginBottom: '2rem' }}>
            <Shield size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Routing / Tab Render */}
        {activeTab === 'dashboard' && renderDashboard()}

        {activeTab === 'classes' && (
          <div className="classes-grid animate-fade-in">
            {classes.map(cls => {
              const isEnrolled = myClasses.some(my => my.id === cls.id);
              const enrollPercentage = (cls.enrolled / cls.maxCapacity) * 100;
              const isFull = cls.enrolled >= cls.maxCapacity;

              return (
                <div key={cls.id} className="glass-card class-card">
                  <div>
                    <span className="class-badge">{cls.category}</span>
                    <h3 className="class-name">{cls.name}</h3>
                    <p className="class-desc">{cls.description}</p>
                  </div>

                  <div>
                    <div className="class-details">
                      <div className="class-detail-item">
                        <User size={15} />
                        <span><strong>Coach:</strong> {cls.trainer}</span>
                      </div>
                      <div className="class-detail-item">
                        <Clock size={15} />
                        <span>{cls.time}</span>
                      </div>
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                      <div className="class-progress-bar">
                        <div className="class-progress-fill" style={{ width: `${enrollPercentage}%` }} />
                      </div>
                      <div className="class-capacity-text">
                        <span>{cls.enrolled} / {cls.maxCapacity} enrolled</span>
                        <span>{cls.maxCapacity - cls.enrolled} spots left</span>
                      </div>
                    </div>

                    {user.role === 'student' ? (
                      isEnrolled ? (
                        <button 
                          onClick={() => handleCancelEnrollment(cls.id)} 
                          className="btn btn-secondary"
                          style={{ width: '100%' }}
                        >
                          Cancel Booking
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleEnroll(cls.id)} 
                          className={isFull ? "btn btn-disabled" : "btn btn-primary"}
                          style={{ width: '100%' }}
                          disabled={isFull}
                        >
                          {isFull ? 'Class Full' : 'Book Session'}
                        </button>
                      )
                    ) : (
                      <div style={{ fontSize: '0.8rem', textAlign: 'center', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                        Admin access only: edit in Management tab
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
            <div className="glass-card">
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem' }}>Quick Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <button 
                  onClick={() => setIsModalOpen(true)} 
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '1rem' }}
                >
                  <Plus size={18} /> Schedule New Class
                </button>
                <div className="hint-box" style={{ marginTop: '0' }}>
                  <strong>Dashboard Info:</strong> As an admin, you have capability to register classes. To check bookings, sign in as a student in another tab.
                </div>
              </div>
            </div>

            <div className="glass-card">
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem' }}>Scheduled Classes Overview</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.75rem 0.5rem' }}>Class Title</th>
                    <th style={{ padding: '0.75rem 0.5rem' }}>Trainer</th>
                    <th style={{ padding: '0.75rem 0.5rem' }}>Enrolled</th>
                    <th style={{ padding: '0.75rem 0.5rem' }}>Category</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map(cls => (
                    <tr key={cls.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '1rem 0.5rem', fontWeight: 600 }}>{cls.name}</td>
                      <td style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>{cls.trainer}</td>
                      <td style={{ padding: '1rem 0.5rem' }}>{cls.enrolled} / {cls.maxCapacity}</td>
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '4px', color: 'var(--accent-neon)' }}>
                          {cls.category}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'profile' && renderProfile()}
      </main>

      {/* Modal for Creating Class */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Create Training Class</h3>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleCreateClass}>
              <div className="form-group">
                <label className="form-label" htmlFor="class-name">Class Title</label>
                <input 
                  id="class-name"
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Kettlebell Masterclass" 
                  value={newClassName} 
                  onChange={(e) => setNewClassName(e.target.value)}
                  required 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="form-group">
                <div>
                  <label className="form-label" htmlFor="class-trainer">Trainer Name</label>
                  <input 
                    id="class-trainer"
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Coach Alex" 
                    value={newClassTrainer} 
                    onChange={(e) => setNewClassTrainer(e.target.value)}
                    required 
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="class-category">Category</label>
                  <select 
                    id="class-category"
                    className="form-input" 
                    value={newClassCategory} 
                    onChange={(e) => setNewClassCategory(e.target.value)}
                  >
                    <option value="Strength">Strength</option>
                    <option value="Endurance">Endurance</option>
                    <option value="Conditioning">Conditioning</option>
                    <option value="Recovery">Recovery</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }} className="form-group">
                <div>
                  <label className="form-label" htmlFor="class-time">Schedule / Time</label>
                  <input 
                    id="class-time"
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Thursday, 04:00 PM" 
                    value={newClassTime} 
                    onChange={(e) => setNewClassTime(e.target.value)}
                    required 
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="class-capacity">Capacity</label>
                  <input 
                    id="class-capacity"
                    type="number" 
                    className="form-input" 
                    min="1" 
                    value={newClassCapacity} 
                    onChange={(e) => setNewClassCapacity(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" htmlFor="class-desc">Description</label>
                <textarea 
                  id="class-desc"
                  className="form-input" 
                  rows={3} 
                  placeholder="Describe the intensity level and movements taught..." 
                  value={newClassDesc} 
                  onChange={(e) => setNewClassDesc(e.target.value)}
                  required 
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Schedule Class</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Embedded Mobile Toggle CSS styles */}
      <style jsx global>{`
        @media (max-width: 768px) {
          .mobile-menu-toggle {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}
