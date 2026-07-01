'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Button } from '@/shared/ui/button';
import { Label } from '@/shared/ui/label';
import { setAuthToken } from '@/infrastructure/api/api-client';
import { cn } from '@/shared/utils';
import { Loader2 } from 'lucide-react';

export function AuthDialog() {
  const [open, setOpen] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleUnauthorized = () => {
      setOpen(true);
    };

    // If no token exists initially, open the dialog
    if (typeof window !== 'undefined' && !localStorage.getItem('tula_jwt_token')) {
      setOpen(true);
    }

    window.addEventListener('unauthorized', handleUnauthorized);
    return () => window.removeEventListener('unauthorized', handleUnauthorized);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        setAuthToken(data.access_token);
        setOpen(false);
        // Dispatch custom event to let the rest of the app know we authenticated
        window.dispatchEvent(new Event('authenticated'));
      } else {
        setError('Invalid credentials');
      }
    } catch (err) {
      setError('An error occurred');
    }
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      if (res.ok) {
        const data = await res.json();
        setAuthToken(data.access_token);
        setOpen(false);
        window.dispatchEvent(new Event('authenticated'));
      } else {
        setError('Registration failed. Email might be in use.');
      }
    } catch (err) {
      setError('An error occurred');
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (typeof window !== 'undefined' && localStorage.getItem('tula_jwt_token')) {
        setOpen(val);
      }
    }}>
      <DialogContent className="p-0 overflow-hidden bg-white shadow-2xl border-0 rounded-2xl sm:max-w-[900px] w-[95vw] h-[600px] flex animate-in zoom-in-95 duration-500">
        <DialogHeader className="sr-only">
          <DialogTitle>Authentication</DialogTitle>
        </DialogHeader>

        {/* Sign In Form */}
        <div className={cn(
          "absolute top-0 left-0 w-full md:w-1/2 h-full p-8 md:p-14 flex flex-col justify-center transition-all duration-700 ease-in-out bg-white",
          isLogin ? "md:translate-x-full translate-x-0 opacity-100 z-20" : "opacity-0 z-10 md:translate-x-[150%] translate-x-full pointer-events-none"
        )}>
          <h2 className="text-4xl font-extrabold text-slate-800 mb-8 text-center tracking-tight">Sign In</h2>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2 group">
              <Label htmlFor="email" className="text-slate-600 font-medium group-focus-within:text-indigo-600 transition-colors">Email Address</Label>
              <Input id="email" type="email" placeholder="john@example.com" value={email} onChange={e => setEmail(e.target.value)} required className="h-14 bg-slate-50 transition-all duration-200 focus-visible:ring-indigo-500 focus-visible:ring-offset-0 focus-visible:border-indigo-500" />
            </div>
            <div className="space-y-2 group">
              <Label htmlFor="password" className="text-slate-600 font-medium group-focus-within:text-indigo-600 transition-colors">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required className="h-14 bg-slate-50 transition-all duration-200 focus-visible:ring-indigo-500 focus-visible:ring-offset-0 focus-visible:border-indigo-500" />
            </div>
            {error && <p className="text-rose-500 text-sm font-medium animate-in fade-in slide-in-from-top-1">{error}</p>}
            <Button type="submit" className="w-full h-14 text-lg font-bold bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 active:scale-[0.98] rounded-xl mt-4" disabled={loading}>
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Sign In'}
            </Button>
          </form>
          <div className="md:hidden mt-8 text-center">
            <p className="text-slate-600">Don't have an account? <button type="button" onClick={() => { setIsLogin(false); setError(''); }} className="text-indigo-600 font-bold hover:underline">Sign Up</button></p>
          </div>
        </div>

        {/* Sign Up Form */}
        <div className={cn(
          "absolute top-0 left-0 w-full md:w-1/2 h-full p-8 md:p-14 flex flex-col justify-center transition-all duration-700 ease-in-out bg-white",
          !isLogin ? "translate-x-0 opacity-100 z-20" : "opacity-0 z-10 md:-translate-x-1/2 -translate-x-full pointer-events-none"
        )}>
          <h2 className="text-4xl font-extrabold text-slate-800 mb-8 text-center tracking-tight">Create Account</h2>
          <form onSubmit={handleRegister} className="space-y-6">
            <div className="space-y-2 group">
              <Label htmlFor="reg-name" className="text-slate-600 font-medium group-focus-within:text-indigo-600 transition-colors">Full Name <span className="text-slate-400 font-normal">(optional)</span></Label>
              <Input id="reg-name" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} className="h-14 bg-slate-50 transition-all duration-200 focus-visible:ring-indigo-500 focus-visible:ring-offset-0 focus-visible:border-indigo-500" />
            </div>
            <div className="space-y-2 group">
              <Label htmlFor="reg-email" className="text-slate-600 font-medium group-focus-within:text-indigo-600 transition-colors">Email Address</Label>
              <Input id="reg-email" type="email" placeholder="john@example.com" value={email} onChange={e => setEmail(e.target.value)} required className="h-14 bg-slate-50 transition-all duration-200 focus-visible:ring-indigo-500 focus-visible:ring-offset-0 focus-visible:border-indigo-500" />
            </div>
            <div className="space-y-2 group">
              <Label htmlFor="reg-password" className="text-slate-600 font-medium group-focus-within:text-indigo-600 transition-colors">Create Password</Label>
              <Input id="reg-password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required className="h-14 bg-slate-50 transition-all duration-200 focus-visible:ring-indigo-500 focus-visible:ring-offset-0 focus-visible:border-indigo-500" />
            </div>
            {error && <p className="text-rose-500 text-sm font-medium animate-in fade-in slide-in-from-top-1">{error}</p>}
            <Button type="submit" className="w-full h-14 text-lg font-bold bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 active:scale-[0.98] rounded-xl mt-4" disabled={loading}>
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Create Account'}
            </Button>
          </form>
          <div className="md:hidden mt-8 text-center">
            <p className="text-slate-600">Already have an account? <button type="button" onClick={() => { setIsLogin(true); setError(''); }} className="text-indigo-600 font-bold hover:underline">Sign In</button></p>
          </div>
        </div>

        {/* Overlay Container */}
        <div className={cn(
          "hidden md:block absolute top-0 left-0 w-1/2 h-full overflow-hidden transition-transform duration-700 ease-in-out z-30",
          !isLogin ? "translate-x-full" : "translate-x-0"
        )}>
          {/* Overlay Background */}
          <div className={cn(
            "bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white relative w-[200%] h-full transition-transform duration-700 ease-in-out",
            !isLogin ? "-translate-x-1/2" : "translate-x-0"
          )}>
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>

            {/* Left Overlay Content (Appears when Login is active) */}
            <div className={cn(
              "absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center p-14 text-center transition-transform duration-700 ease-in-out",
              isLogin ? "translate-x-0 opacity-100" : "-translate-x-[20%] opacity-0"
            )}>
              <h2 className="text-5xl font-extrabold mb-6 tracking-tight">Hello, Friend!</h2>
              <p className="mb-10 text-indigo-100 text-xl leading-relaxed">Enter your personal details and start your simulation journey with us</p>
              <Button variant="outline" className="rounded-full px-12 py-7 text-xl font-bold border-2 border-white text-white bg-transparent hover:bg-white hover:text-indigo-600 transition-all duration-300" onClick={() => { setIsLogin(false); setError(''); }}>Sign Up</Button>
            </div>

            {/* Right Overlay Content (Appears when Register is active) */}
            <div className={cn(
              "absolute top-0 right-0 w-1/2 h-full flex flex-col items-center justify-center p-14 text-center transition-transform duration-700 ease-in-out",
              !isLogin ? "translate-x-0 opacity-100" : "translate-x-[20%] opacity-0"
            )}>
              <h2 className="text-5xl font-extrabold mb-6 tracking-tight">Welcome Back!</h2>
              <p className="mb-10 text-indigo-100 text-xl leading-relaxed">To keep connected with us please login with your personal info</p>
              <Button variant="outline" className="rounded-full px-12 py-7 text-xl font-bold border-2 border-white text-white bg-transparent hover:bg-white hover:text-indigo-600 transition-all duration-300" onClick={() => { setIsLogin(true); setError(''); }}>Sign In</Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
