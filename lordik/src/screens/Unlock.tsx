import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lordik } from '../components/Lordik';
import { UiIcon } from '../components/Icon';
import { PrimaryButton, SoftButton } from '../components/Buttons';
import { goBack, navigate } from '../lib/router';
import { setIndex } from '../lib/actions';
import { getState, useAppState } from '../lib/storage';
import { accessService } from '../services/access';
import { TOTAL_CARDS, categories } from '../services/content';
import { FREE_LIMIT, PRICE_LABEL, TEST_NOTE } from '../config';

type Step = 'offer' | 'checkout' | 'processing' | 'done';

export function Unlock() {
  const s = useAppState();
  const [step, setStep] = useState<Step>(s.access.premium ? 'done' : 'offer');
  const rest = TOTAL_CARDS - FREE_LIMIT;

  async function pay() {
    setStep('processing');
    const res = await accessService.purchase();
    setStep(res.status === 'success' ? 'done' : 'checkout');
  }

  /** Вернуться в игру: если упёрлись в лимит — сразу открываем следующую карточку. */
  function continueGame() {
    const st = getState();
    const mode = st.lastMode;
    const sess = st.sessions[mode];
    if (sess && sess.index < sess.order.length - 1 && !st.seen.includes(sess.order[sess.index + 1])) {
      setIndex(mode, sess.index + 1);
    }
    navigate({ name: 'play', mode }, { replace: true });
  }

  return (
    <div className="app-shell flex min-h-[100dvh] flex-col" style={{ background: 'linear-gradient(180deg,#FBF6EE 0%,#F8E8DA 100%)' }}>
      <div className="pad-safe-t flex justify-end px-5">
        <button onClick={goBack} aria-label="Закрыть" className="grid h-11 w-11 place-items-center rounded-full bg-white/70 ring-1 ring-black/[0.05]">
          <UiIcon name="close" size={20} />
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center px-6 pt-1 text-center">
        <div className="relative">
          <div className="absolute inset-x-2 bottom-0 top-6 rounded-[50%] bg-[#F6E6B0]/70" />
          <div className="relative z-10"><Lordik mood={step === 'done' ? 'proud' : 'happy'} size="clamp(112px, 18dvh, 168px)" /></div>
        </div>

        {step === 'done' ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-1 flex-col items-center">
            <h1 className="mt-4 font-display text-[30px] font-bold leading-[1.1] tracking-[-0.02em] text-balance">Все {TOTAL_CARDS} вопросов теперь ваши</h1>
            <p className="mt-3 max-w-[320px] text-[16px] font-medium leading-snug text-ink-soft text-balance">Спасибо, что выбрали Лордика. Это была тестовая покупка: ничего не списано, оплата не проводилась.</p>
            <div className="mt-6 w-full rounded-[24px] bg-white/70 p-4 ring-1 ring-black/[0.05]">
              <p className="text-[13px] font-bold text-ink-soft">Открыто всё: {categories.length} категорий, без ограничений и без подписки</p>
            </div>
          </motion.div>
        ) : (
          <>
            <h1 className="mt-4 font-display text-[30px] font-bold leading-[1.1] tracking-[-0.02em] text-balance">Вы только начали узнавать друг друга</h1>
            <p className="mt-3 max-w-[320px] text-[16.5px] font-medium leading-snug text-ink-soft text-balance">Откройте ещё {rest} вопросов для тёплых, весёлых и настоящих семейных разговоров</p>
            <ul className="mt-5 w-full space-y-2 text-left">
              {[`Все ${TOTAL_CARDS} карточек и ${categories.length} категорий`, 'Неограниченное использование', 'Навсегда: без подписки и скрытых платежей'].map((t) => (
                <li key={t} className="flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-2.5 text-[14.5px] font-bold ring-1 ring-black/[0.04]">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#CDEBD8] text-[#2F8B5E]">
                    <UiIcon name="check" size={15} strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="pad-safe-b px-6 pt-5">
        {step === 'done' ? (
          <PrimaryButton onClick={continueGame}>
            Продолжить разговор <UiIcon name="next" size={20} />
          </PrimaryButton>
        ) : (
          <>
            <PrimaryButton onClick={() => setStep('checkout')} className="!h-[64px] !text-[18px]">
              Открыть все карточки — {PRICE_LABEL}
            </PrimaryButton>
            <p className="mt-3 text-center text-[13.5px] font-bold text-ink-soft">Один платёж. Без подписки.</p>
            <p className="mt-1 text-center text-[11.5px] font-semibold text-ink-soft/70">{TEST_NOTE}</p>
            <button onClick={goBack} className="mx-auto mt-2 block px-4 py-2 text-[14px] font-bold text-ink-soft underline decoration-black/15 underline-offset-4">
              Вернуться к просмотренным
            </button>
          </>
        )}
      </div>

      <AnimatePresence>
        {(step === 'checkout' || step === 'processing') && (
          <CheckoutSheet processing={step === 'processing'} onPay={pay} onCancel={() => setStep('offer')} />
        )}
      </AnimatePresence>
    </div>
  );
}

function CheckoutSheet({ processing, onPay, onCancel }: { processing: boolean; onPay: () => void; onCancel: () => void }) {
  return (
    <>
      <motion.div className="fixed inset-0 z-40 bg-ink/35 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={processing ? undefined : onCancel} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Тестовая оплата"
        className="pad-safe-b fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[460px] rounded-t-[34px] bg-milk px-6 pt-3 shadow-[0_-20px_60px_-20px_rgba(40,25,10,0.5)]"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 340, damping: 34 }}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-black/10" />
        <div className="flex items-start gap-3 rounded-2xl bg-[#F6E6B0] px-4 py-3 text-[#6B5208]">
          <UiIcon name="shield" size={22} className="mt-0.5 shrink-0" />
          <p className="text-[13.5px] font-bold leading-snug">Тестовая оплата. Деньги не списываются, данные карты не нужны — это демонстрация покупки.</p>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-white px-4 py-3.5 ring-1 ring-black/[0.05]">
          <div>
            <div className="text-[15px] font-extrabold">Полный доступ</div>
            <div className="text-[12.5px] font-semibold text-ink-soft">Лордик. Давай поговорим · навсегда</div>
          </div>
          <div className="font-display text-[22px] font-bold">{PRICE_LABEL}</div>
        </div>

        <div className="mt-5 pb-1">
          <PrimaryButton onClick={onPay} disabled={processing}>
            {processing ? (
              <>
                <motion.span className="h-5 w-5 rounded-full border-[3px] border-white/30 border-t-white" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} />
                Подтверждаем…
              </>
            ) : (
              'Завершить тестовую покупку'
            )}
          </PrimaryButton>
          <SoftButton onClick={onCancel} disabled={processing} className="mx-auto mt-2 !bg-transparent !ring-0">
            Отмена
          </SoftButton>
        </div>
      </motion.div>
    </>
  );
}
