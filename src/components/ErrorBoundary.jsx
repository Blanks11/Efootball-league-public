import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto my-8 max-w-2xl rounded-lg border border-red-800 bg-zinc-950 p-5 text-sm text-zinc-200">
          <h2 className="mb-2 font-semibold text-red-400">App Render Error</h2>
          <pre className="overflow-x-auto whitespace-pre-wrap text-xs text-zinc-300">
            {String(this.state.error?.message || this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
