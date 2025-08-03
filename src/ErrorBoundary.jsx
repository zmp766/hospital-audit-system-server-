// ErrorBoundary.jsx
import React, { Component } from 'react';

class ErrorBoundary extends Component {
    state = { hasError: false, error: null };

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="error-boundary">
                    <h2>渲染错误</h2>
                    <p>表格数据加载失败，请重试。</p>
                    <details style={{ marginTop: 10 }}>
                        <summary>错误详情</summary>
                        <pre>{this.state.error && this.state.error.toString()}</pre>
                    </details>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;