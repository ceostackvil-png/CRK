'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { dictionary, type Locale } from '@/lib/i18n';
import { CrkMonogram } from '@/components/brand/CrkMonogram';

interface DisclaimerGateProps {
  locale: Locale;
  disclaimerText: string;
}

const STORAGE_KEY = 'crk_bci_rule36_acknowledged';

export function DisclaimerGate({ locale, disclaimerText }: DisclaimerGateProps) {
  const [open, setOpen] = useState(false);
  const [exited, setExited] = useState(false);
  const continueBtnRef = useRef<HTMLButtonElement>(null);
  const t = dictionary[locale];

  useEffect(() => {
    try {
      const ack = window.localStorage.getItem(STORAGE_KEY);
      if (!ack) {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    if (open) {
      continueBtnRef.current?.focus();
    }
  }, [open]);

  const handleContinue = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, new Date().toISOString());
    } catch {
      // ignore storage errors
    }
    setOpen(false);
  };

  const handleExit = () => {
    setExited(true);
  };

  if (exited) {
    return (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-plum px-6 text-ivory"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-notice-title"
      >
        <div className="max-w-lg border border-ivory/20 bg-ivory p-8 md:p-12 text-obsidian">
          <CrkMonogram tone="dark" size={48} className="mb-6" />
          <h2 id="exit-notice-title" className="font-serif text-3xl text-plum">
            {locale === 'te' ? 'సందర్శన నిష్క్రమణ' : 'Access Declined'}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-charcoal">
            {locale === 'te'
              ? 'మీరు నియంత్రణ నోటీసును అంగీకరించకుండా నిష్క్రమించడాన్ని ఎంచుకున్నారు. మీరు ఈ బ్రౌజర్ ట్యాబ్‌ను మూసివేయవచ్చు లేదా క్రింది బటన్ ద్వారా సమీక్షించవచ్చు.'
              : 'You have chosen to exit without proceeding past the Bar Council of India Rule 36 informational notice. You may close this browser tab.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setExited(false);
              setOpen(true);
            }}
            className="mt-8 border border-plum px-5 py-3 text-xs uppercase tracking-widecaps text-plum transition-colors hover:bg-plum hover:text-ivory"
          >
            {locale === 'te' ? 'నోటీసుకు తిరిగి వెళ్ళండి' : 'Return to Notice'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-plum/85 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bci-disclaimer-heading"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[calc(100vw-2rem)] sm:max-w-2xl max-h-[90vh] overflow-y-auto border border-plum/20 bg-ivory p-5 sm:p-10 md:p-12 text-obsidian shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-plum/15 pb-6">
              <div className="flex items-center gap-4">
                <CrkMonogram tone="dark" size={42} />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                    {t.disclaimer.subheading}
                  </p>
                  <h2
                    id="bci-disclaimer-heading"
                    className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-plum"
                  >
                    {t.disclaimer.heading}
                  </h2>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-4 text-sm sm:text-base leading-relaxed text-charcoal">
              <p>{disclaimerText}</p>
            </div>

            <div className="mt-8 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-plum/15 pt-6">
              <button
                type="button"
                onClick={handleExit}
                className="min-h-[44px] border border-charcoal/35 px-6 py-3 text-xs uppercase tracking-widecaps text-charcoal transition-colors hover:border-obsidian hover:text-obsidian"
              >
                {t.disclaimer.exitLabel}
              </button>
              <button
                ref={continueBtnRef}
                type="button"
                onClick={handleContinue}
                className="min-h-[44px] bg-plum px-8 py-3 text-xs font-semibold uppercase tracking-widecaps text-ivory transition-colors hover:bg-royalpurple"
              >
                {t.disclaimer.continueLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
