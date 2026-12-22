import { X } from 'lucide-react';
import type { SupportedLang } from '../utils/bakeryLogic';

export type LegalTab = 'privacy' | 'terms';

interface LegalModalProps {
  openTab: LegalTab | null;
  onChangeTab: (tab: LegalTab) => void;
  onClose: () => void;
  lang: SupportedLang;
}

const LEGAL_COPY = {
  ar: {
    privacyTitle: 'سياسة الخصوصية',
    termsTitle: 'الشروط والأحكام',
    close: 'إغلاق',
    updated: 'آخر تحديث: ديسمبر 2026',
    privacySections: [
      {
        h: 'البيانات التي نجمعها',
        p: 'نجمع فقط المعلومات اللازمة لتنفيذ طلبك مثل الاسم، رقم الهاتف، المحافظة، الحي، وتفضيل اللغة. لا نبيع أو نؤجر بياناتك الشخصية لأي طرف ثالث.',
      },
      {
        h: 'استخدام الذكاء الاصطناعي والخرائط',
        p: 'تُستخدم بيانات الطلبات المجمّعة (بدون معلومات شخصية) لتوليد توقعات طلب استرشادية لأصحاب المخابز. يتم عرض الخرائط عبر مزودين معتمدين حسب اللغة المختارة.',
      },
      {
        h: 'بيئة العرض التجريبية والأمان',
        p: 'في نسخة العرض الحالية، تُستخدم بيانات مخابز ومدفوعات إلكترونية وتتبع مندوبين توضيحية. يُنصح بعدم إدخال بيانات بطاقات مصرفية حقيقية.',
      },
      {
        h: 'حذف البيانات والتواصل',
        p: 'يمكنك تعديل بيانات حسابك مباشرة من نافذة الحساب، وطلب حذف بياناتك في أي وقت عبر إدارة المنصة.',
      },
    ],
    termsSections: [
      {
        h: 'طبيعة المنصة',
        p: 'صمونتي هي منصة رقمية تربط العملاء بالمخابز والأفران المحلية في العراق لتسهيل الحجز المسبق والاستلام الذاتي والتوصيل.',
      },
      {
        h: 'الطلبات والإلغاء',
        p: 'يخضع قبول الطلب لتوفر المنتجات وسعة المخبز خلال الوقت المختار. يمكن للمخبز قبول الطلب أو رفضه مع توضيح السبب.',
      },
      {
        h: 'الأسعار والدفع',
        p: 'تُعرض الأسعار بالدينار العراقي شاملةً رسوم التوصيل عند اختيار خدمة التوصيل. الدفع الإلكتروني في نسخة العرض محاكاة توضيحية فقط.',
      },
      {
        h: 'التقييمات والشكاوى',
        p: 'يرتبط تقييم المخابز وملاحظات العملاء بتحسين جودة الخدمة، وتراجع إدارة المنصة أي بلاغ أو شكوى لضمان الشفافية.',
      },
    ],
  },
  en: {
    privacyTitle: 'Privacy Policy',
    termsTitle: 'Terms & Conditions',
    close: 'Close',
    updated: 'Last updated: December 2026',
    privacySections: [
      {
        h: 'Information we collect',
        p: 'We collect only the details needed to fulfill orders: name, phone number, governorate, neighborhood, and language preference. We never sell personal data to third parties.',
      },
      {
        h: 'AI forecasting & maps',
        p: 'Aggregated product quantities (without personal identifiers) are used to generate demand-forecasting tips for bakery owners. Map tiles load from providers matched to your active language.',
      },
      {
        h: 'Demo environment & security',
        p: 'In this demonstration build, bakery listings, online payments, and courier routes are illustrative. Please do not submit real payment card details.',
      },
      {
        h: 'Account control',
        p: 'You can update your governorate, neighborhood, and phone directly inside the Account dialog and request account removal from platform administration at any time.',
      },
    ],
    termsSections: [
      {
        h: 'Platform role',
        p: 'SAMOONTI connects households with local Iraqi bakeries and stone ovens for pre-reservation, pickup scheduling, and delivery coordination.',
      },
      {
        h: 'Orders & availability',
        p: 'Order acceptance depends on product stock and bakery capacity for your selected time slot. Bakeries may accept or reject an order with a stated reason.',
      },
      {
        h: 'Pricing & payments',
        p: 'Prices are displayed in Iraqi Dinars (IQD) with delivery fees itemized clearly. Electronic checkout flows in this demo build are simulated previews.',
      },
      {
        h: 'Reviews & complaints',
        p: 'Customer reviews help maintain bakery quality standards, and order complaints are reviewed directly inside the administration console.',
      },
    ],
  },
  ku: {
    privacyTitle: 'سیاسەتی تایبەتمەندی',
    termsTitle: 'مەرج و ڕێساکان',
    close: 'داخستن',
    updated: 'دوایین نوێکردنەوە: کانوونی یەکەمی ٢٠٢٦',
    privacySections: [
      {
        h: 'ئەو زانیارییانەی کۆی دەکەینەوە',
        p: 'تەنها ئەو زانیارییانە کۆدەکەینەوە کە بۆ جێبەجێکردنی داواکاری پێویستن وەک ناو، ژمارەی تەلەفۆن، پارێزگا، گەڕەک، و زمانی هەڵبژێردراو. هەرگیز زانیاری کەسی بە لایەنی سێیەم نافرۆشرێت.',
      },
      {
        h: 'پێشبینی زیرەکی دەستکرد و نەخشە',
        p: 'ئاماری کۆکراوەی بەرهەمەکان (بەبێ ناسنامەی کەسی) بۆ پێشبینی داواکاری نانەواخانەکان بەکاردێت. نەخشەکان بەپێی زمانی هەڵبژێردراو پیشان دەدرێن.',
      },
      {
        h: 'ژینگەی تاقیکردنەوە و ئاسایش',
        p: 'لەم وەشانە تاقیکارییەدا، نانەواخانەکان و پارەدانی ئەلیکترۆنی و شوێنکەوتنی گەیەنەر تەنها بۆ پیشاندانن. تکایە زانیاری کارتی بانکی ڕاستەقینە مەنووسە.',
      },
      {
        h: 'کۆنترۆڵی هەژمار',
        p: 'دەتوانیت هەر کاتێک پارێزگا و گەڕەک و ژمارەی تەلەفۆنەکەت لە پەنجەرەی هەژمارەوە نوێ بکەیتەوە.',
      },
    ],
    termsSections: [
      {
        h: 'ڕۆڵی سەکۆ',
        p: 'سەموونتی خێزانەکان بە نانەواخانە و فڕنە ناوخۆییەکانی عێراق و هەرێمی کوردستان دەبەستێتەوە بۆ حجزکردنی پێشوەختە و وەرگرتن و گەیاندن.',
      },
      {
        h: 'داواکاری و بەردەستبوون',
        p: 'پەسەندکردنی داواکاری بەندە بە بەردەستبوونی بەرهەم و توانای نانەواخانە لە کاتی هەڵبژێردراودا، و دەکرێت لەگەڵ هۆکار ڕەت بکرێتەوە.',
      },
      {
        h: 'نرخ و پارەدان',
        p: 'نرخەکان بە دیناری عێراقی پیشان دەدرێن و کرێی گەیاندن بە ڕوونی دیاری دەکرێت. پارەدانی ئەلیکترۆنی لەم وەشانەدا تەنها نموونەییە.',
      },
      {
        h: 'هەڵسەنگاندن و سکاڵاکان',
        p: 'هەڵسەنگاندنی کڕیاران یارمەتی باشترکردنی خزمەتگوزاری دەدات و سکاڵاکان لە لایەن بەڕێوەبردنی سەکۆوە پێداچوونەوەیان بۆ دەکرێت.',
      },
    ],
  },
};

export function LegalModal({ openTab, onChangeTab, onClose, lang }: LegalModalProps) {
  if (!openTab) return null;
  const c = LEGAL_COPY[lang];
  const sections = openTab === 'privacy' ? c.privacySections : c.termsSections;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={openTab === 'privacy' ? c.privacyTitle : c.termsTitle}
    >
      <div className="w-full max-w-xl max-h-[82vh] bg-[#FAF8F3] border border-[#1C1B18]/12 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="p-5 border-b border-[#1C1B18]/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#F2EDE2] rounded-lg">
            <button
              type="button"
              onClick={() => onChangeTab('privacy')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                openTab === 'privacy' ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-sm' : 'text-[#5C574D]'
              }`}
            >
              {c.privacyTitle}
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('terms')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                openTab === 'terms' ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-sm' : 'text-[#5C574D]'
              }`}
            >
              {c.termsTitle}
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={c.close}
            className="p-1.5 text-[#5C574D] hover:text-[#1C1B18] rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <p className="text-[11px] text-[#7A4B2A] font-medium">{c.updated}</p>
          {sections.map((s) => (
            <div key={s.h} className="space-y-1.5">
              <h3 className="text-sm font-bold text-[#1C1B18]">{s.h}</h3>
              <p className="text-xs text-[#5C574D] leading-relaxed">{s.p}</p>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-[#1C1B18]/10 flex justify-end bg-[#F2EDE2]/40">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-md"
          >
            {c.close}
          </button>
        </div>
      </div>
    </div>
  );
}
