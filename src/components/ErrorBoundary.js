import React from 'react';

class ErrorBoundary extends React.Component {
    state = { hasError: false, errorMsg: '' };

    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            errorMsg: error.message || '组件渲染错误'
        };
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '20px', textAlign: 'center', color: '#f5222d' }}>
                    <h3>页面加载失败</h3>
                    <p>{this.state.errorMsg}</p>
                    <button
                        onClick={() => window.location.reload()}
                        style={{ padding: '8px 16px', marginTop: 10, cursor: 'pointer' }}
                    >
                        刷新重试
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;