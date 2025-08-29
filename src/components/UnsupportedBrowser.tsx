import React from 'react';
import type { StyleObject } from '../types';

export const UnsupportedBrowser: React.FC = () => {
  const containerStyle: StyleObject = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    fontFamily: 'Inter, sans-serif',
    zIndex: 1000,
  };

  const contentStyle: StyleObject = {
    textAlign: 'center',
    maxWidth: '600px',
    padding: '40px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '20px',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  };

  const titleStyle: StyleObject = {
    fontSize: '2.5rem',
    fontWeight: '700',
    marginBottom: '20px',
    background: 'linear-gradient(45deg, #fff, #e0e0e0)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  };

  const messageStyle: StyleObject = {
    fontSize: '1.2rem',
    lineHeight: '1.6',
    marginBottom: '30px',
    opacity: 0.9,
  };

  const supportedListStyle: StyleObject = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginBottom: '30px',
  };

  const browserItemStyle: StyleObject = {
    padding: '15px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '10px',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  };

  const browserNameStyle: StyleObject = {
    fontWeight: '600',
    fontSize: '1.1rem',
    marginBottom: '5px',
  };

  const versionStyle: StyleObject = {
    fontSize: '0.9rem',
    opacity: 0.8,
  };

  const linkStyle: StyleObject = {
    color: '#fff',
    textDecoration: 'none',
    padding: '12px 24px',
    background: 'rgba(255, 255, 255, 0.2)',
    borderRadius: '25px',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    display: 'inline-block',
    marginTop: '20px',
    transition: 'all 0.3s ease',
    fontWeight: '500',
  };

  const footerStyle: StyleObject = {
    marginTop: '40px',
    fontSize: '0.9rem',
    opacity: 0.7,
  };

  return (
    <div style={containerStyle}>
      <div style={contentStyle}>
        <h1 style={titleStyle}>Modern Browser Required</h1>
        <p style={messageStyle}>
          This 3D experience requires WebGPU, a cutting-edge graphics technology 
          that provides incredible performance and visual quality. Your current browser 
          doesn't support WebGPU yet.
        </p>
        
        <div style={supportedListStyle}>
          <div style={browserItemStyle}>
            <div style={browserNameStyle}>Chrome</div>
            <div style={versionStyle}>Version 113+</div>
          </div>
          <div style={browserItemStyle}>
            <div style={browserNameStyle}>Edge</div>
            <div style={versionStyle}>Version 113+</div>
          </div>
          <div style={browserItemStyle}>
            <div style={browserNameStyle}>Firefox</div>
            <div style={versionStyle}>Version 121+</div>
          </div>
        </div>

        <p style={messageStyle}>
          Please update your browser or try one of the supported browsers above 
          to experience this immersive 3D carousel.
        </p>

        <a 
          href="https://www.google.com/chrome/" 
          target="_blank" 
          rel="noopener noreferrer"
          style={linkStyle}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          Get Chrome Browser
        </a>

        <div style={footerStyle}>
          WebGPU brings the future of web graphics to your browser with 
          unprecedented performance and capabilities.
        </div>
      </div>
    </div>
  );
};