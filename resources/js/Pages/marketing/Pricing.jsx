import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import LandingLayout from '@/Layouts/LandingLayout';
import { useTranslation } from 'react-i18next';

function Badge({ text }) {
    if (!text) return null;
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-[#2563EB] text-xs font-semibold px-3.5 py-1 border border-blue-200">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB] inline-block" />
            {text}
        </span>
    );
}

function StarRating() {
    return (
        <div className="flex gap-0.5">
            {[...Array(5)].map((_, i) => (
                <svg key={i} className="h-4 w-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
            ))}
        </div>
    );
}

export default function Pricing({ landing = {}, plans = [], canRegister }) {
    const { t } = useTranslation();
    const [yearly, setYearly] = useState(false);
    const s = (key, def = '') => landing[`landing.${key}`] ?? def;

    const faqs = [1, 2, 3, 4, 5].map((i) => ({
        q: s(`faq_${i}_q`),
        a: s(`faq_${i}_a`),
    })).filter((f) => f.q && f.a);

    const testimonials = [1, 2, 3, 4, 5, 6].map((i) => ({
        name: s(`testimonial_${i}_name`),
        role: s(`testimonial_${i}_role`),
        text: s(`testimonial_${i}_text`),
    })).filter((t) => t.name && t.text);

    const [openFaq, setOpenFaq] = useState(null);

    return (
        <LandingLayout>
            <Head>
                <title>{t('pricing.head_title')}</title>
                <meta name="description" content={t('pricing.choose_plan_anytime')} />
            </Head>

            {/* ── Page hero ── */}
            <section className="py-20 bg-[#FAFAF9] border-b border-[#E5E5E5] text-center">
                <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Badge text={t('welcome.badge_pricing')} />
                    <h1 className="mt-4 text-4xl sm:text-5xl font-bold text-[#171717] tracking-tight">{t('pricing.simple_transparent')}</h1>
                    <p className="mt-4 text-lg text-[#737373] max-w-xl mx-auto leading-relaxed">
                        {t('pricing.choose_plan_no_fees')}
                    </p>

                    {/* Billing toggle */}
                    <div className="mt-8 inline-flex items-center gap-1 rounded-xl p-1 bg-white border border-[#E5E5E5]">
                        <button
                            onClick={() => setYearly(false)}
                            className={`rounded-lg px-5 py-2 text-sm font-semibold transition-all ${!yearly ? 'bg-[#2563EB] text-white shadow-sm' : 'text-[#737373] hover:text-[#171717]'}`}
                        >
                            {t('welcome.monthly')}
                        </button>
                        <button
                            onClick={() => setYearly(true)}
                            className={`rounded-lg px-5 py-2 text-sm font-semibold transition-all flex items-center gap-2 ${yearly ? 'bg-[#2563EB] text-white shadow-sm' : 'text-[#737373] hover:text-[#171717]'}`}
                        >
                            {t('welcome.yearly')}
                            <span className="rounded-full text-xs px-2 py-0.5 font-bold bg-blue-100 text-[#2563EB]">-20%</span>
                        </button>
                    </div>
                </div>
            </section>

            {/* ── Plans grid ── */}
            <section className="py-20 bg-white">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    {plans.length === 0 ? (
                        <p className="text-center text-[#737373] py-16">{t('pricing.no_plans_yet')}</p>
                    ) : (
                        <div className={`grid gap-8 ${plans.length <= 2 ? 'sm:grid-cols-2 max-w-2xl mx-auto' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
                            {plans.map((plan) => {
                                const price = yearly ? plan.price_yearly : plan.price_monthly;
                                return (
                                    <div
                                        key={plan.id}
                                        className={`relative rounded-xl border p-8 flex flex-col justify-between transition-all ${
                                            plan.is_featured
                                                ? 'border-2 border-[#2563EB] shadow-md bg-white'
                                                : 'border-[#E5E5E5] bg-white hover:border-neutral-300'
                                        }`}
                                    >
                                        {plan.is_featured && (
                                            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                                                <span className="rounded-full text-xs font-semibold px-3.5 py-1 shadow-sm bg-[#2563EB] text-white uppercase tracking-wider">{t('welcome.most_popular')}</span>
                                            </div>
                                        )}
                                        <div>
                                            <h3 className="text-xl font-bold text-[#171717]">{plan.name}</h3>
                                            {plan.description && (
                                                <p className="mt-1 text-sm text-[#737373] leading-relaxed">{plan.description}</p>
                                            )}
                                        </div>
                                        <div className="mt-6 mb-6">
                                            <span className="text-4xl font-bold text-[#171717]">
                                                {price === 0 ? t('welcome.free') : `₹${parseFloat(price).toFixed(0)}`}
                                            </span>
                                            {price > 0 && (
                                                <span className="text-sm ml-1 text-[#737373]">{yearly ? t('welcome.per_year') : t('welcome.per_month')}</span>
                                            )}
                                            {plan.trial_days > 0 && (
                                                <p className="text-xs mt-1 text-[#737373]">
                                                    {t('pricing.trial_days', { days: plan.trial_days, defaultValue: '{{days}}-day free trial' })}
                                                </p>
                                            )}
                                        </div>
                                        {plan.features && plan.features.length > 0 && (
                                            <ul className="space-y-3 flex-1 mb-8">
                                                {plan.features.map((feat, fi) => (
                                                    <li key={fi} className="flex items-start gap-2.5 text-sm">
                                                        <svg className="h-4 w-4 mt-0.5 text-[#2563EB] shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                        </svg>
                                                        <span className="text-[#737373]">{feat}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                        {canRegister && (
                                            <Link
                                                href={route('register')}
                                                className={`block text-center rounded-lg py-3 text-sm font-semibold transition-all duration-200 ${
                                                    plan.is_featured
                                                        ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm'
                                                        : 'border border-[#E5E5E5] bg-white text-[#171717] hover:bg-neutral-50'
                                                }`}
                                            >
                                                {price === 0 ? t('welcome.get_started_free') : t('welcome.upgrade')}
                                            </Link>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Money-back */}
                    <p className="mt-10 text-center text-sm text-[#737373]">
                        {t('pricing.money_back')}
                    </p>
                </div>
            </section>

            {/* ── Testimonials ── */}
            {testimonials.length > 0 && (
                <section className="py-20 bg-[#FAFAF9] border-t border-[#E5E5E5]">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <Badge text={t('welcome.badge_customers')} />
                            <h2 className="mt-4 text-3xl font-bold text-[#171717] tracking-tight">
                                {s('testimonials_title', 'What Our Customers Say')}
                            </h2>
                        </div>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {testimonials.map((t, idx) => (
                                <div key={idx} className="rounded-xl border border-[#E5E5E5] bg-white p-6 flex flex-col gap-4 shadow-sm">
                                    <StarRating />
                                    <blockquote className="text-sm text-[#737373] leading-relaxed flex-1">&ldquo;{t.text}&rdquo;</blockquote>
                                    <div className="flex items-center gap-3 pt-2 border-t border-[#E5E5E5]">
                                        <div className="h-9 w-9 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-sm font-bold shrink-0">
                                            {t.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-[#171717]">{t.name}</p>
                                            <p className="text-xs text-[#737373]">{t.role}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ── FAQ ── */}
            {faqs.length > 0 && (
                <section className="py-20 bg-white border-t border-[#E5E5E5]">
                    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <Badge text={t('welcome.badge_faq')} />
                            <h2 className="mt-4 text-3xl font-bold text-[#171717] tracking-tight">{t('pricing.pricing_faq')}</h2>
                        </div>
                        <div className="space-y-3">
                            {faqs.map((faq, idx) => (
                                <div key={idx} className="rounded-xl border border-[#E5E5E5] bg-white overflow-hidden">
                                    <button
                                        className="w-full flex items-center justify-between px-5 py-4 text-left gap-4"
                                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                    >
                                        <span className="font-semibold text-[#171717] text-sm">{faq.q}</span>
                                        <svg className={`h-5 w-5 shrink-0 text-[#737373] transition-transform duration-200 ${openFaq === idx ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                    {openFaq === idx && (
                                        <div className="px-5 pb-4 border-t border-[#E5E5E5] pt-3">
                                            <p className="text-sm text-[#737373] leading-relaxed">{faq.a}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ── CTA ── */}
            {canRegister && (
                <section className="py-20 bg-[#FAFAF9] border-t border-[#E5E5E5]">
                    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[#171717]">{t('pricing.ready_to_start')}</h2>
                        <p className="mt-3 text-[#737373] leading-relaxed">{t('pricing.ready_to_start_desc')}</p>
                        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                            <Link
                                href={route('register')}
                                className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-base font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] shadow-sm transition-all"
                            >
                                {t('pricing.start_free_trial')}
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
                            </Link>
                            <Link href="/contact" className="inline-flex items-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-7 py-3.5 text-base font-semibold text-[#171717] hover:bg-neutral-50 transition-all">
                                {t('pricing.talk_to_sales')}
                            </Link>
                        </div>
                    </div>
                </section>
            )}
        </LandingLayout>
    );
}
