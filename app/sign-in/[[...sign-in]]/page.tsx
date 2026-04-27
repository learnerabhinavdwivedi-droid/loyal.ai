import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #FFF7F0 0%, #FFFFFF 60%, #F9FAFB 100%)',
      }}
    >
      {/* Brand mark */}
      <div style={{ position: 'absolute', top: 32, left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center' }}>
          <div
            style={{
              width: 38, height: 38, borderRadius: 10,
              background: '#FF6B00', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: 20 }}>🔥</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 22, color: '#1F2937' }}>Loyal.ai</span>
        </div>
      </div>
      <SignIn routing="hash" fallbackRedirectUrl="/auth-redirect" forceRedirectUrl="/auth-redirect" />
    </div>
  );
}
