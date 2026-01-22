import React from 'react';
import LivenessDetector from './components/LivenessDetector';

function App() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black">
      <main className="w-full h-full flex items-center justify-center p-0 md:p-4">
        <LivenessDetector />
      </main>
    </div>
  );
}

export default App;