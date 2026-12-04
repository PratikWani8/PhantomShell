import React from 'react';

interface CrtEffectsProps {
  enabled: boolean;
}

export const CrtEffects: React.FC<CrtEffectsProps> = ({ enabled }) => {
  if (!enabled) return null;

  return (
    <>
      <div className="crt-scanlines" />
      <div className="crt-vignette" />
    </>
  );
};
