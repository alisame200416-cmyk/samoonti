import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('SAMOONTI UI boundary caught error:', error, info.componentStack);
  }

  public render() {
    if (this.state.hasError) {
      const lang =
        typeof window !== 'undefined' ? window.localStorage.getItem('samoonti_lang') : 'ar';
      const copy =
        lang === 'en'
          ? {
              title: 'Something went wrong',
              body: 'SAMOONTI hit an unexpected error. Please reload the page to continue.',
              btn: 'Reload page',
              dir: 'ltr' as const,
            }
          : lang === 'ku'
            ? {
                title: 'هەڵەیەک ڕوویدا',
                body: 'سەموونتی تووشی هەڵەیەکی چاوەڕواننەکراو بوو. تکایە لاپەڕەکە نوێ بکەرەوە.',
                btn: 'نوێکردنەوەی لاپەڕە',
                dir: 'rtl' as const,
              }
            : {
                title: 'حدث خطأ غير متوقع',
                body: 'واجه تطبيق صمونتي خطأ مفاجئاً. يرجى إعادة تحميل الصفحة للمتابعة.',
                btn: 'إعادة تحميل الصفحة',
                dir: 'rtl' as const,
              };

      return (
        <div
          dir={copy.dir}
          className="min-h-screen bg-[#FAF8F3] text-[#1C1B18] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-[#FFFFFF] border border-[#1C1B18]/12 rounded-2xl p-8 text-center space-y-4">
            <h1 className="text-xl font-bold">{copy.title}</h1>
            <p className="text-sm text-[#5C574D] leading-relaxed">{copy.body}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-lg transition-colors"
            >
              {copy.btn}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
