'use client';

import { useState, SubmitEvent } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useAppToast } from '@/shared/hooks';
import { type ActionResponse } from '@/shared/utils/types';
import { ERROR_CODES } from '@/shared/utils/error-handler';
import { NOTIFICATION_CODES } from '@/shared/utils/constants';

export default function ContactFormContainer() {
  const locale = useLocale();
  const tContact = useTranslations('contact');
  const { showError, showNotification } = useAppToast();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const isFormSubmitting = status === 'submitting';

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    setStatus('submitting');

    try {
      const res = await fetch(`/${locale}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = (await res.json()) as ActionResponse<{ id: string }>;

      if (result.errorCode) {
        showError(result.errorCode);
      } else {
        showNotification(NOTIFICATION_CODES.CONTACT_SUCCESS);
        setFormData({ name: '', email: '', message: '' });
      }
    } catch (_err) {
      showError(ERROR_CODES.CONTACT_FAILED);
    } finally {
      setStatus('idle');
    }
  };

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block font-bold text-moss opacity-90">
          {tContact('label_name')}
        </label>
        <input
          type="text"
          required
          disabled={isFormSubmitting}
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full rounded-md border border-zinc-200 bg-canvas/50 px-3 py-2 text-sm text-ink transition-colors focus:border-moss focus:outline-none disabled:opacity-50"
          placeholder={tContact('placeholder_name')}
        />
      </div>

      <div>
        <label className="mb-1.5 block font-bold text-moss opacity-90">
          {tContact('label_email')}
        </label>
        <input
          type="email"
          required
          disabled={isFormSubmitting}
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="w-full rounded-md border border-zinc-200 bg-canvas/50 px-3 py-2 text-sm text-ink transition-colors focus:border-moss focus:outline-none disabled:opacity-50"
          placeholder={tContact('placeholder_email')}
        />
      </div>

      <div>
        <label className="mb-1.5 block font-bold text-moss opacity-90">
          {tContact('label_message')}
        </label>
        <textarea
          required
          rows={4}
          disabled={isFormSubmitting}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className="w-full resize-none rounded-md border border-zinc-200 bg-canvas/50 px-3 py-2 text-sm text-ink transition-colors focus:border-moss focus:outline-none disabled:opacity-50"
          placeholder={tContact('placeholder_message')}
        />
      </div>

      <button
        type="submit"
        disabled={isFormSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-moss py-2.5 text-sm font-semibold text-canvas shadow-sm transition-all hover:bg-[#2e3d2d] active:scale-[0.98] disabled:bg-zinc-200 disabled:text-zinc-400"
      >
        {isFormSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{tContact('btn_submitting')}</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            <span>{tContact('btn_submit')}</span>
          </>
        )}
      </button>
    </form>
  );

  return (
    <div className="flex min-h-[85vh] flex-col items-center justify-center px-4 py-12 text-sm text-ink">
      <div className="w-full max-w-md rounded-sm border border-zinc-200 bg-white p-8 shadow-md">
        <div className="mb-6 gap-3">
          <h1 className="text-lg font-bold text-ink">{tContact('title')}</h1>
          <p className="mt-0.5 text-zinc-500">{tContact('subtitle')}</p>
        </div>
        {renderForm()}
      </div>
    </div>
  );
}
