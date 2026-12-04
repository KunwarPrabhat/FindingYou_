import { useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { LetterModal } from './components/LetterModal';

export function App() {
  const [letterOpen, setLetterOpen] = useState(false);
  const [playerName, setPlayerName] = useState('');

  return (
    <>
      <GameCanvas
        playerName={playerName}
        onPlayerNameChange={setPlayerName}
        onOpenLetterModal={() => setLetterOpen(true)}
      />
      <LetterModal open={letterOpen} playerName={playerName} onClose={() => setLetterOpen(false)} />
    </>
  );
}

export default App;
