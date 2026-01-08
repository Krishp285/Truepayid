import { useState, useEffect } from 'react';

export const useRisk = (riskLevel, riskScore) => {
  const [riskColor, setRiskColor] = useState('#10b981');
  const [riskText, setRiskText] = useState('Safe');
  const [shouldWarn, setShouldWarn] = useState(false);

  useEffect(() => {
    const level = (riskLevel || '').toLowerCase();
    
    switch(level) {
      case 'low':
        setRiskColor('#10b981');
        setRiskText('Safe to proceed');
        setShouldWarn(false);
        break;
      case 'medium':
        setRiskColor('#f59e0b');
        setRiskText('Proceed with caution');
        setShouldWarn(true);
        break;
      case 'high':
        setRiskColor('#f97316');
        setRiskText('High risk detected');
        setShouldWarn(true);
        break;
      case 'critical':
        setRiskColor('#ef4444');
        setRiskText('⚠️ CRITICAL RISK - NOT RECOMMENDED');
        setShouldWarn(true);
        break;
      default:
        setRiskColor('#6b7280');
        setRiskText('Unknown');
        setShouldWarn(false);
    }
  }, [riskLevel, riskScore]);

  return { riskColor, riskText, shouldWarn };
};
