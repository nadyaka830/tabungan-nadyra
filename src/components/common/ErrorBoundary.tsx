import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RefreshCw, Heart } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in React tree:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
          <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 max-w-md w-full text-center shadow-xl space-y-6">
            <div className="w-16 h-16 bg-rose-50 rounded-2xl mx-auto flex items-center justify-center text-rose-500">
              <Heart className="w-8 h-8 fill-rose-500 text-rose-500" />
            </div>

            <div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight">
                Tabungan Nadyaka & Ara ❤️
              </h2>
              <p className="text-xs text-slate-500 mt-2 font-medium">
                Terjadi sedikit kendala saat memuat tampilan. Jangan khawatir, data tabungan Anda tetap aman!
              </p>
            </div>

            <button
              onClick={this.handleReset}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3.5 px-4 rounded-2xl font-bold text-sm shadow-lg shadow-slate-200 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Muat Ulang Aplikasi</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
