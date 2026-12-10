// src/component/EasterEgg/EasterEgg.js
import { useEffect, useState } from 'react';
import Confetti from 'react-confetti';
import './EasterEgg.css'; // Create this CSS file

interface EasterEggProps {
  onComplete?: () => void;
}

const EasterEgg = ({ onComplete }: EasterEggProps) => {
  // Confetti canvas size: the viewport when the easter egg is triggered.
  const [dimensions] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    // Set a timer to stop confetti and call onComplete
    const timer = setTimeout(() => {
      setShowConfetti(false);
      if (onComplete) {
        onComplete(); // Signal completion
      }
    }, 5000); // Show confetti for 5 seconds

    return () => clearTimeout(timer); // Cleanup timer on unmount
  }, [onComplete]);

  return (
    <div className={`easter-egg-container ${showConfetti ? 'visible' : ''}`}>
      {showConfetti && (
        <Confetti
          width={dimensions.width}
          height={dimensions.height}
          recycle={false} // Don't recycle confetti pieces
          numberOfPieces={400} // More pieces!
          gravity={0.2}
        />
      )}
      {/* Optional: Add a funny message */}
      <div className="easter-egg-message">
        Konami Activated! 🎉 <br /> Hiring manager powers +10!
      </div>
    </div>
  );
};

export default EasterEgg;
