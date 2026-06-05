import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [animate, setAnimate] = useState(false);
  const [confetti, setConfetti] = useState([]);
  
  const { kotNumber, tableId } = location.state || {};

  useEffect(() => {
    setTimeout(() => setAnimate(true), 100);
    
    // Generate confetti particles
    const particles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 2}s`,
      duration: `${2 + Math.random() * 3}s`,
      color: ['#667eea', '#764ba2', '#f093fb', '#10b981', '#f59e0b'][Math.floor(Math.random() * 5)],
    }));
    setConfetti(particles);
  }, []);

  const handleNewOrder = () => {
    navigate('/');
  };

  return (
    <div style={styles.wrapper}>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes checkmarkDraw {
          from { stroke-dashoffset: 100; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes circleDraw {
          from { stroke-dashoffset: 166; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes pulseRing {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes confettiFall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        @keyframes float {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(20px, -20px); }
        }
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        
        .success-card {
          animation: fadeInUp 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        
        .checkmark-path {
          stroke-dasharray: 100;
          stroke-dashoffset: 100;
          animation: checkmarkDraw 0.6s ease-in-out 0.4s forwards;
        }
        
        .circle-path {
          stroke-dasharray: 166;
          stroke-dashoffset: 166;
          animation: circleDraw 0.6s ease-in-out forwards;
        }
        
        .pulse-ring {
          animation: pulseRing 2s ease-out infinite;
        }
        
        .confetti-piece {
          animation: confettiFall linear forwards;
        }
        
        .btn-shimmer {
          background-size: 200% auto;
          animation: shimmer 3s linear infinite;
        }
        
        /* Mobile */
        @media (max-width: 480px) {
          .success-card {
            padding: 32px 24px !important;
            margin: 16px !important;
            border-radius: 20px !important;
          }
          .success-title {
            font-size: 24px !important;
          }
          .success-subtitle {
            font-size: 14px !important;
          }
          .details-card {
            padding: 16px !important;
          }
          .success-btn {
            padding: 14px !important;
            font-size: 15px !important;
          }
        }
        
        /* Tablet */
        @media (min-width: 768px) {
          .success-card {
            padding: 48px 40px !important;
          }
        }
        
        /* Large Desktop */
        @media (min-width: 1400px) {
          .success-card {
            max-width: 480px !important;
          }
          .success-title {
            font-size: 32px !important;
          }
        }
        
        /* Dark Mode */
        @media (prefers-color-scheme: dark) {
          .wrapper-bg {
            background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%) !important;
          }
          .success-card {
            background: rgba(30, 41, 59, 0.95) !important;
            box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1) !important;
          }
          .success-title {
            color: #f8fafc !important;
          }
          .success-subtitle {
            color: #94a3b8 !important;
          }
          .details-card {
            background: linear-gradient(135deg, #064e3b 0%, #065f46 100%) !important;
            border-color: #059669 !important;
          }
          .detail-label {
            color: #6ee7b7 !important;
          }
          .detail-value {
            color: #ecfdf5 !important;
          }
          .table-badge {
            background: rgba(30, 41, 59, 0.8) !important;
            color: #cbd5e1 !important;
          }
          .home-link {
            color: #94a3b8 !important;
          }
        }
      `}</style>

      {/* Confetti */}
      {confetti.map((piece) => (
        <div
          key={piece.id}
          className="confetti-piece"
          style={{
            position: 'fixed',
            top: -10,
            left: piece.left,
            width: '10px',
            height: '10px',
            background: piece.color,
            borderRadius: '2px',
            animationDelay: piece.delay,
            animationDuration: piece.duration,
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Background Circles */}
      <div style={{
        position: 'absolute',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.08)',
        top: '-100px',
        left: '-100px',
        animation: 'float 20s ease-in-out infinite',
        zIndex: 0,
      }} />
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.06)',
        bottom: '-80px',
        right: '-80px',
        animation: 'float 20s ease-in-out infinite reverse',
        zIndex: 0,
      }} />

      {/* Main Card */}
      <div 
        className="success-card wrapper-bg"
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px',
          padding: '40px 32px',
          width: '100%',
          maxWidth: '420px',
          textAlign: 'center',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255,255,255,0.2)',
          position: 'relative',
          zIndex: 1,
          opacity: animate ? 1 : 0,
          transform: animate ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.95)',
          transition: 'all 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        {/* Success Icon */}
        <div style={{
          position: 'relative',
          width: '100px',
          height: '100px',
          margin: '0 auto 24px',
        }}>
          {/* Pulse rings */}
          <div className="pulse-ring" style={{
            position: 'absolute',
            inset: '-8px',
            borderRadius: '50%',
            border: '2px solid #10b981',
            opacity: 0,
          }} />
          <div className="pulse-ring" style={{
            position: 'absolute',
            inset: '-8px',
            borderRadius: '50%',
            border: '2px solid #10b981',
            opacity: 0,
            animationDelay: '0.5s',
          }} />
          
          {/* SVG Checkmark */}
          <svg 
            viewBox="0 0 52 52" 
            style={{
              width: '100%',
              height: '100%',
              filter: 'drop-shadow(0 4px 12px rgba(16, 185, 129, 0.3))',
            }}
          >
            <circle 
              className="circle-path"
              cx="26" 
              cy="26" 
              r="25" 
              fill="none" 
              stroke="#10b981" 
              strokeWidth="3"
            />
            <path 
              className="checkmark-path"
              fill="none" 
              stroke="#10b981" 
              strokeWidth="3" 
              strokeLinecap="round" 
              strokeLinejoin="round"
              d="M14.1 27.2l7.1 7.2 16.7-16.8"
            />
          </svg>
        </div>

        {/* Title */}
        <h1 className="success-title" style={{
          fontSize: '28px',
          fontWeight: 800,
          color: '#1e293b',
          margin: '0 0 8px 0',
          letterSpacing: '-0.5px',
          lineHeight: 1.2,
        }}>
          Order Placed!
        </h1>

        {/* Subtitle */}
        <p className="success-subtitle" style={{
          fontSize: '15px',
          color: '#64748b',
          margin: '0 0 28px 0',
          lineHeight: 1.5,
        }}>
          Your order has been successfully sent to the kitchen
        </p>

        {/* Order Details */}
        <div className="details-card" style={{
          background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
          border: '1px solid #a7f3d0',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}>
          {kotNumber && (
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <span className="detail-label" style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#059669',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}>
                KOT Number
              </span>
              <span className="detail-value" style={{
                fontSize: '18px',
                fontWeight: 700,
                color: '#047857',
                fontFamily: 'Courier New, monospace',
                background: 'rgba(255,255,255,0.6)',
                padding: '4px 12px',
                borderRadius: '8px',
              }}>
                #{kotNumber}
              </span>
            </div>
          )}

          {kotNumber && (
            <div style={{
              height: '1px',
              background: 'linear-gradient(to right, transparent, #a7f3d0, transparent)',
            }} />
          )}

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span className="detail-label" style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#059669',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Table
            </span>
            <span className="table-badge" style={{
              fontSize: '16px',
              fontWeight: 700,
              color: '#1e293b',
              background: 'rgba(255,255,255,0.6)',
              padding: '4px 12px',
              borderRadius: '8px',
            }}>
              {tableId?.slice(-4) || 'N/A'}
            </span>
          </div>
        </div>

        {/* Time Estimate */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          padding: '12px',
          background: '#fef3c7',
          borderRadius: '10px',
          marginBottom: '24px',
          color: '#92400e',
          fontSize: '13px',
          fontWeight: 500,
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <span>Estimated prep time: 15-20 mins</span>
        </div>

        {/* Primary Button */}
        <button 
          className="success-btn btn-shimmer"
          onClick={handleNewOrder}
          style={{
            width: '100%',
            padding: '14px 24px',
            background: 'linear-gradient(90deg, #667eea 0%, #764ba2 50%, #667eea 100%)',
            backgroundSize: '200% auto',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
            marginBottom: '12px',
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
          }}
          onMouseDown={(e) => {
            e.target.style.transform = 'translateY(0) scale(0.98)';
          }}
          onMouseUp={(e) => {
            e.target.style.transform = 'translateY(-2px) scale(1)';
          }}
        >
          <span>Order More</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </button>

        {/* Home Link */}
        <button 
          className="home-link"
          onClick={() => navigate('/')}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#64748b',
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            padding: '8px',
            transition: 'color 0.3s ease',
            textDecoration: 'underline',
            textUnderlineOffset: '4px',
            textDecorationColor: '#cbd5e1',
          }}
          onMouseEnter={(e) => {
            e.target.style.color = '#475569';
            e.target.style.textDecorationColor = '#94a3b8';
          }}
          onMouseLeave={(e) => {
            e.target.style.color = '#64748b';
            e.target.style.textDecorationColor = '#cbd5e1';
          }}
        >
          Go to Home
        </button>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
    backgroundSize: '200% 200%',
    animation: 'gradientShift 15s ease infinite',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
};

export default OrderSuccess;