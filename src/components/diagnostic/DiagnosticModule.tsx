import React, { useEffect, useState } from 'react';

export const DiagnosticModule: React.FC = () => {
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    const runDiagnostics = () => {
      const results = {
        animations: document.getAnimations(),
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        visibilityState: document.visibilityState,
        stylesInjected: !!document.getElementById('weddingcraft-animation-engine-styles'),
      };
      setReport(results);
      console.log('Animation Diagnostic Report:', results);
    };

    runDiagnostics();
    const interval = setInterval(runDiagnostics, 2000);
    return () => clearInterval(interval);
  }, []);

  if (!report) return null;

  return (
    <div style={{ position: 'fixed', bottom: 10, left: 10, zIndex: 99999, background: 'rgba(0,0,0,0.8)', color: '#fff', padding: '10px', fontSize: '10px' }}>
      <h4>Diagnostic Engine</h4>
      <pre>{JSON.stringify(report, null, 2)}</pre>
    </div>
  );
};
