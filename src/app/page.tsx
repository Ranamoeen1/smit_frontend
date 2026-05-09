'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Search, FileText, CheckCircle, AlertCircle, Loader2, MapPin, Building2, Briefcase, Mail, Send, Sparkles, X } from 'lucide-react';

interface Job {
  title: string;
  company: string;
  location: string | null;
  description: string;
  url: string;
  score: number;
  reasoning: string;
}

interface Profile {
  skills: string[];
  experience_years: number;
  role_titles: string[];
  location_preference: string;
  summary: string;
}

interface SearchResponse {
  candidate_profile: Profile;
  matched_jobs: Job[];
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('');
  
  // New States
  const [email, setEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState(false);
  const [applyData, setApplyData] = useState<{ cover_letter: string; application_tips: string[] } | null>(null);
  const [applyLoading, setApplyLoading] = useState<number | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setStatus('Parsing your CV...');

    const formData = new FormData();
    formData.append('file', file);

    try {
      setTimeout(() => setStatus('Finding matched jobs...'), 2000);
      setTimeout(() => setStatus('Evaluating best fits...'), 5000);

      const response = await fetch('http://127.0.0.1:8000/api/v1/jobs/search', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to search jobs');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  const handleEmailResults = async () => {
    if (!email || !result) return;
    
    setEmailLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/v1/jobs/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          candidate_profile: result.candidate_profile,
          matched_jobs: result.matched_jobs
        }),
      });

      if (!response.ok) throw new Error('Failed to send email');
      
      setEmailSuccess(true);
      setTimeout(() => setEmailSuccess(false), 5000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setEmailLoading(false);
    }
  };

  const handleApplyWithAI = async (job: Job, index: number) => {
    if (!result) return;
    
    setApplyLoading(index);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/v1/jobs/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate_profile: result.candidate_profile,
          job: job
        }),
      });

      if (!response.ok) throw new Error('Failed to generate application');
      
      const data = await response.json();
      setApplyData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setApplyLoading(null);
    }
  };

  return (
    <main>
      <div className="bg-gradient">
        <div className="blob" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>

      <header style={{ textAlign: 'center', marginBottom: '4rem', zIndex: 2 }}>
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '1rem', background: 'linear-gradient(to right, #3b82f6, #8b5cf6, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
        >
          JobScout AI
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ fontSize: '1.25rem', color: '#9ca3af', maxWidth: '600px', margin: '0 auto' }}
        >
          Your autonomous career agent. Upload your CV and let AI find your next dream role.
        </motion.p>
      </header>

      <div style={{ width: '100%', maxWidth: '800px', zIndex: 2 }}>
        <AnimatePresence mode="wait">
          {!result && !loading && (
            <motion.div 
              key="upload"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="glass"
              style={{ padding: '3rem', textAlign: 'center' }}
            >
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ width: '80px', height: '80px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                  <Upload size={32} color="#3b82f6" />
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Upload your CV</h2>
                <p style={{ color: '#9ca3af' }}>Supports PDF and DOCX files</p>
              </div>

              <div style={{ position: 'relative', marginBottom: '2rem' }}>
                <input 
                  type="file" 
                  onChange={handleFileChange}
                  accept=".pdf,.docx"
                  style={{ opacity: 0, position: 'absolute', inset: 0, cursor: 'pointer' }}
                />
                <div style={{ padding: '2rem', border: '2px dashed var(--glass-border)', borderRadius: '1rem', transition: 'border-color 0.2s' }}>
                  {file ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <FileText size={20} color="#3b82f6" />
                      <span style={{ fontWeight: 500 }}>{file.name}</span>
                    </div>
                  ) : (
                    <span>Click or drag and drop to select file</span>
                  )}
                </div>
              </div>

              {error && (
                <div style={{ color: '#ef4444', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <button 
                onClick={handleUpload}
                disabled={!file}
                className="btn-primary"
                style={{ width: '200px', opacity: file ? 1 : 0.5 }}
              >
                Scan for Jobs
              </button>
            </motion.div>
          )}

          {loading && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ textAlign: 'center', padding: '4rem 0' }}
            >
              <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto 2rem' }}>
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  style={{ width: '100%', height: '100%', border: '4px solid rgba(59, 130, 246, 0.1)', borderTopColor: '#3b82f6', borderRadius: '50%' }}
                />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Search size={40} color="#3b82f6" />
                </div>
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>{status}</h3>
              <p style={{ color: '#9ca3af' }}>Our agent is scouting the web for the best opportunities...</p>
            </motion.div>
          )}

          {result && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
                {/* Profile Summary Card */}
                <div className="glass" style={{ padding: '2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ width: '48px', height: '48px', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CheckCircle size={24} color="#8b5cf6" />
                    </div>
                    <div>
                      <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Extracted Profile</h2>
                      <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Based on your CV analysis</p>
                    </div>
                  </div>
                  <p style={{ marginBottom: '1.5rem', lineHeight: 1.6 }}>{result.candidate_profile.summary}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {result.candidate_profile.skills.map(skill => (
                      <span key={skill} style={{ padding: '0.25rem 0.75rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '2rem', fontSize: '0.875rem' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem' }}>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Matched Opportunities</h2>
                  
                  {/* Email Feature */}
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input 
                      type="email" 
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{ 
                        padding: '0.6rem 1.2rem', 
                        fontSize: '0.875rem', 
                        border: '1px solid rgba(255,255,255,0.3)', 
                        outline: 'none',
                        background: 'rgba(255, 255, 255, 0.15)',
                        color: 'white',
                        borderRadius: '0.75rem',
                        width: '260px',
                        backdropFilter: 'blur(4px)'
                      }}
                    />
                    <button 
                      onClick={handleEmailResults}
                      disabled={emailLoading || !email || !email.includes('@')}
                      className="btn-primary"
                      style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}
                    >
                      {emailLoading ? <Loader2 size={16} className="spin" /> : (emailSuccess ? <CheckCircle size={16} /> : <Mail size={16} />)}
                      {emailSuccess ? 'Sent!' : 'Email Summary'}
                    </button>
                  </div>
                </div>

                {/* Job Results */}
                {result.matched_jobs.map((job, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass"
                    style={{ padding: '2rem', position: 'relative', overflow: 'hidden' }}
                  >
                    <div style={{ position: 'absolute', top: '2rem', right: '2rem' }}>
                      <div style={{ padding: '0.5rem 1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.75rem', color: '#3b82f6', fontWeight: 700 }}>
                        {job.score}/100
                      </div>
                    </div>

                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', paddingRight: '4rem' }}>{job.title}</h3>
                    
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1.5rem', color: '#9ca3af', fontSize: '0.875rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Building2 size={16} />
                        {job.company}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <MapPin size={16} />
                        {job.location || 'Remote'}
                      </div>
                    </div>

                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: '1rem', marginBottom: '1.5rem', borderLeft: '3px solid #3b82f6' }}>
                      <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#3b82f6' }}>AI Matching Reasoning</h4>
                      <p style={{ fontSize: '0.875rem', lineHeight: 1.5 }}>{job.reasoning}</p>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <a 
                        href={job.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn-primary"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', fontSize: '0.875rem' }}
                      >
                        <Briefcase size={16} />
                        View Position
                      </a>
                      
                      <button 
                        onClick={() => handleApplyWithAI(job, index)}
                        disabled={applyLoading !== null}
                        style={{ 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          gap: '0.5rem', 
                          padding: '0.75rem 1.5rem', 
                          borderRadius: '0.75rem', 
                          fontSize: '0.875rem', 
                          fontWeight: 600,
                          background: 'linear-gradient(to right, #8b5cf6, #f472b6)',
                          color: 'white',
                          border: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        {applyLoading === index ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
                        Apply with AI
                      </button>
                    </div>
                  </motion.div>
                ))}

                <button 
                  onClick={() => setResult(null)}
                  style={{ background: 'transparent', border: '1px solid var(--glass-border)', color: '#9ca3af', padding: '0.75rem', borderRadius: '0.75rem', cursor: 'pointer', marginTop: '1rem' }}
                >
                  Analyze another CV
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Apply Modal */}
        <AnimatePresence>
          {applyData && (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="glass"
                style={{ maxWidth: '700px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '2.5rem', position: 'relative' }}
              >
                <button 
                  onClick={() => setApplyData(null)}
                  style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'transparent', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
                >
                  <X size={24} />
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                  <div style={{ width: '40px', height: '40px', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Sparkles size={20} color="#8b5cf6" />
                  </div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>AI Application Package</h2>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: '#8b5cf6' }}>Tailored Cover Letter</h3>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--glass-border)', whiteSpace: 'pre-wrap', fontSize: '0.95rem', lineHeight: 1.7 }}>
                    {applyData.cover_letter}
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: '#f472b6' }}>Application Tips</h3>
                  <ul style={{ display: 'grid', gap: '0.75rem', listStyle: 'none', padding: 0 }}>
                    {applyData.application_tips.map((tip, i) => (
                      <li key={i} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.9rem', color: '#9ca3af' }}>
                        <div style={{ marginTop: '0.25rem', width: '6px', height: '6px', background: '#f472b6', borderRadius: '50%', flexShrink: 0 }} />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={() => setApplyData(null)} className="btn-primary">
                    Done
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <footer style={{ marginTop: 'auto', padding: '4rem 0 2rem', color: '#4b5563', fontSize: '0.875rem', zIndex: 2 }}>
        © 2026 JobScout AI • Built for SMIT Hackathon
      </footer>
    </main>
  );
}
