import React from 'react';

function Show({ when, children }: { when: boolean; children: React.ReactNode }) {
  return <>{when ? children : null}</>;
}

export default Show;
