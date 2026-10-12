import React, { useState, useRef, useEffect } from 'react';

const CORRECT_PIN = import.meta.env.VITE_APP_PIN as string | undefined;

interface PinScreenProps {
  onUnlock: () => void;
}

export const PinScreen: React.FC<PinScreenProps> = ({ onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [shaking, setShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === CORRECT_PIN) {
      sessionStorage.setItem('muji_unlocked', 'true');
      onUnlock();
    } else {
      setError(true);
      setShaking(true);
      setPin('');
      setTimeout(() => setShaking(false), 500);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#fff8f1] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-2xl font-bold tracking-tight text-[#090e0b] font-headline">
              MUJI-Millionaire
            </span>
            <span className="text-[11px] font-semibold text-[#747874] px-1.5 py-0.5 border border-[#c4c7c3] rounded">
              無印資産
            </span>
          </div>
          <p className="text-xs text-[#747874]">Shariah-Compliant Asset Architecture</p>
        </div>

        {/* Card */}
        <div className={`bg-white border border-[#c4c7c3] rounded-2xl p-8 shadow-xl ${shaking ? 'animate-shake' : ''}`}>
          {/* Lock icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-[#f5ede2] border border-[#e9e1d6] flex items-center justify-center">
              <span
                className="material-symbols-outlined text-3xl text-[#090e0b]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                lock
              </span>
            </div>
          </div>

          <h2 className="text-center text-base font-semibold text-[#090e0b] mb-1 font-headline">
            Enter PIN to unlock
          </h2>
          <p className="text-center text-xs text-[#747874] mb-6">
            Your portfolio is protected
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* PIN input */}
            <div className="relative">
              <input
                ref={inputRef}
                type={showPin ? 'text' : 'password'}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter PIN"
                autoComplete="current-password"
                className={`w-full text-center text-xl tracking-[0.4em] font-semibold bg-white border rounded-xl px-4 py-3.5 text-[#090e0b] placeholder:text-[#c4c7c3] placeholder:tracking-normal placeholder:text-sm focus:outline-none transition-colors ${
                  error
                    ? 'border-red-400 bg-red-50 text-red-700'
                    : 'border-[#c4c7c3] focus:border-[#090e0b]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#747874] hover:text-[#090e0b] transition-colors"
              >
                <span className="material-symbols-outlined text-lg">
                  {showPin ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>

            {/* Error message */}
            {error && (
              <p className="text-center text-xs text-red-600 font-medium flex items-center justify-center gap-1">
                <span className="material-symbols-outlined text-sm">error</span>
                Incorrect PIN — try again
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={!pin.trim()}
              className="w-full py-3 bg-[#090e0b] text-white rounded-xl text-sm font-semibold hover:bg-[#1f2421] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">lock_open</span>
              Unlock Portfolio
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] text-[#b0b5b0] mt-6">
          AAOIFI Standard No. 21 & 35 • Hawl Verified
        </p>
      </div>
    </div>
  );
};
