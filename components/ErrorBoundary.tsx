import React, { ErrorInfo, ReactNode } from 'react';
import { ExclamationTriangleIcon } from './Icon';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

const FallbackUI: React.FC<{ onReset: () => void }> = ({ onReset }) => (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-red-50/50 border-2 border-dashed border-red-200 rounded-xl max-w-2xl mx-auto my-12">
        <ExclamationTriangleIcon className="w-12 h-12 text-red-400 mb-4" />
        <h2 className="text-xl font-bold text-red-800">Ups, da ist etwas schiefgelaufen.</h2>
        <p className="mt-2 text-red-700">
            Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie, die Aktion zu wiederholen.
        </p>
        <button
            onClick={onReset}
            className="mt-6 px-6 py-2 rounded-lg bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors"
        >
            Erneut versuchen
        </button>
    </div>
);

class ErrorBoundary extends React.Component<Props, State> {
  // FIX: Initialize state in the constructor to make `this.state`, `this.props`, and `this.setState` available in the component.
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // You can also log the error to an error reporting service
    console.error("Uncaught error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return <FallbackUI onReset={this.handleReset} />;
    }

    return this.props.children;
  }
}

export default ErrorBoundary;