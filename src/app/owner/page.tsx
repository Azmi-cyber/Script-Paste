'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Script } from '@/data/scripts';

export default function OwnerPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [scripts, setScripts] = useState<Script[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Login state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [monetizationLink, setMonetizationLink] = useState('');
  const [monetizationType, setMonetizationType] = useState<'linkvertise' | 'safelinku' | 'lootlabs'>('linkvertise');
  const [thumbnailUrl, setThumbnailUrl] = useState('');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    const cookies = document.cookie.split(';');
    const session = cookies.find(c => c.trim().startsWith('owner_session='));
    
    if (session?.includes('true')) {
      setIsAuthenticated(true);
      fetchScripts();
    }
    setLoading(false);
  };

  const fetchScripts = async () => {
    try {
      const response = await fetch('/api/scripts');
      const data = await response.json();
      setScripts(data);
    } catch (err) {
      console.error('Failed to fetch scripts:', err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    await new Promise(resolve => setTimeout(resolve, 800));

    if (username === 'azmi' && password === '200714') {
      document.cookie = 'owner_session=true; path=/; max-age=86400';
      setIsAuthenticated(true);
      fetchScripts();
    } else {
      setLoginError('Invalid username or password');
    }
    setLoginLoading(false);
  };

  const handleLogout = () => {
    document.cookie = 'owner_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    setIsAuthenticated(false);
    setScripts([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/scripts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          monetizationLink,
          monetizationType,
          thumbnailUrl,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create script');
      }

      const newScript = await response.json();
      setScripts([newScript, ...scripts]);
      setSuccess('Script uploaded successfully!');
      
      setName('');
      setMonetizationLink('');
      setMonetizationType('linkvertise');
      setThumbnailUrl('');
    } catch (err) {
      setError('Failed to upload script. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteScript = async (id: string) => {
    if (!confirm('Are you sure you want to delete this script?')) return;
    
    try {
      const response = await fetch(`/api/scripts?id=${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete script');
      }

      setScripts(scripts.filter(s => s.id !== id));
      setSuccess('Script deleted successfully!');
    } catch (err) {
      setError('Failed to delete script. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  // Login Form
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="w-full max-w-md">
          <div className="text-center mb-8 animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Owner Panel</h1>
            <p className="text-zinc-400">Sign in to manage your scripts</p>
          </div>

          <div className="glass-card p-8 animate-fade-in stagger-1 opacity-0" style={{ animationFillMode: 'forwards' }}>
            <form onSubmit={handleLogin} className="space-y-6">
              {loginError && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-fade-in">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {loginError}
                </div>
              )}

              <div>
                <label htmlFor="username" className="block text-sm font-medium text-zinc-300 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-field"
                  placeholder="Enter username"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-zinc-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                  placeholder="Enter password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loginLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Signing in...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                    </svg>
                    Sign In
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="text-center mt-6 animate-fade-in stagger-2 opacity-0" style={{ animationFillMode: 'forwards' }}>
            <a href="/" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
              ← Back to Homepage
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard (authenticated)
  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Owner Dashboard</h1>
            <p className="text-zinc-400">Manage your scripts</p>
          </div>
          <button
            onClick={handleLogout}
            className="btn-secondary flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Form */}
          <div className="glass-card p-8 animate-fade-in stagger-1 opacity-0" style={{ animationFillMode: 'forwards' }}>
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Upload New Script
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {success && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm animate-fade-in">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {success}
                </div>
              )}

              {error && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-fade-in">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="name" className="block text-sm font-medium text-zinc-300 mb-2">
                  Script Name *
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="Enter script name"
                  required
                />
              </div>

              <div>
                <label htmlFor="monetizationLink" className="block text-sm font-medium text-zinc-300 mb-2">
                  Monetization Link *
                </label>
                <input
                  type="url"
                  id="monetizationLink"
                  value={monetizationLink}
                  onChange={(e) => setMonetizationLink(e.target.value)}
                  className="input-field"
                  placeholder="https://linkvertise.com/..."
                  required
                />
              </div>

              <div>
                <label htmlFor="monetizationType" className="block text-sm font-medium text-zinc-300 mb-2">
                  Monetization Type *
                </label>
                <select
                  id="monetizationType"
                  value={monetizationType}
                  onChange={(e) => setMonetizationType(e.target.value as typeof monetizationType)}
                  className="input-field"
                  required
                >
                  <option value="linkvertise">Linkvertise</option>
                  <option value="safelinku">Safelinku</option>
                  <option value="lootlabs">Lootlabs</option>
                </select>
              </div>

              <div>
                <label htmlFor="thumbnailUrl" className="block text-sm font-medium text-zinc-300 mb-2">
                  Thumbnail URL (Optional)
                </label>
                <input
                  type="url"
                  id="thumbnailUrl"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  className="input-field"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    Upload Script
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Stats & Scripts List */}
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 animate-fade-in stagger-2 opacity-0" style={{ animationFillMode: 'forwards' }}>
              <div className="glass-card p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white">{scripts.length}</p>
                    <p className="text-sm text-zinc-400">Total Scripts</p>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white">
                      {scripts.filter(s => s.monetizationType === 'linkvertise').length}
                    </p>
                    <p className="text-sm text-zinc-400">Linkvertise</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Scripts List */}
            <div className="glass-card p-6 animate-fade-in stagger-3 opacity-0" style={{ animationFillMode: 'forwards' }}>
              <h3 className="text-lg font-semibold text-white mb-4">Your Scripts</h3>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {scripts.map((script) => (
                  <div key={script.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 hover:bg-zinc-800/50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-zinc-700 flex items-center justify-center flex-shrink-0">
                        {script.thumbnailUrl ? (
                          <img src={script.thumbnailUrl} alt="" className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{script.name}</p>
                        <p className="text-xs text-zinc-500 capitalize">{script.monetizationType}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteScript(script.id)}
                      className="p-2 rounded-lg hover:bg-red-500/20 text-zinc-500 hover:text-red-400 transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
                {scripts.length === 0 && (
                  <p className="text-center text-zinc-500 py-4">No scripts yet. Upload your first script!</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
