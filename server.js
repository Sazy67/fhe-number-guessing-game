const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const FHEUtils = require('./fhe/fheUtils');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize FHE utilities
const fhe = new FHEUtils();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// In-memory storage for game sessions
const gameSessions = new Map();

// Initialize FHE engine when server starts
fhe.initialize().then(() => {
  console.log("FHE engine ready");
}).catch(err => {
  console.error("Failed to initialize FHE engine:", err);
});

// Create a new game session
app.post('/api/new-game', (req, res) => {
  const sessionId = Date.now().toString();
  
  // Generate and encrypt the secret number using FHE
  const encryptedSecret = fhe.generateEncryptedSecret();
  
  const gameSession = {
    id: sessionId,
    secretNumber: encryptedSecret, // This is now encrypted using FHE
    createdAt: new Date(),
    guesses: [],
    players: [] // Track players in this session
  };
  
  gameSessions.set(sessionId, gameSession);
  
  res.json({
    sessionId: sessionId,
    message: "New game created successfully with FHE encryption"
  });
});

// Join an existing game session
app.post('/api/join-game', (req, res) => {
  const { sessionId, playerName } = req.body;
  
  // Validate input
  if (!sessionId) {
    return res.status(400).json({ error: "Session ID is required" });
  }
  
  // Check if session exists
  const gameSession = gameSessions.get(sessionId);
  if (!gameSession) {
    return res.status(404).json({ error: "Game session not found" });
  }
  
  // Add player to session (if not already added)
  if (playerName && !gameSession.players.includes(playerName)) {
    gameSession.players.push(playerName);
  }
  
  res.json({
    sessionId: gameSession.id,
    playerCount: gameSession.players.length,
    players: gameSession.players,
    message: "Successfully joined the game"
  });
});

// Make a guess
app.post('/api/guess', (req, res) => {
  const { sessionId, guess, playerName } = req.body;
  
  // Validate input
  if (!sessionId || !guess) {
    return res.status(400).json({ error: "Session ID and guess are required" });
  }
  
  // Check if session exists
  const gameSession = gameSessions.get(sessionId);
  if (!gameSession) {
    return res.status(404).json({ error: "Game session not found" });
  }
  
  // Validate guess is a number between 1 and 100
  const guessNum = parseInt(guess);
  if (isNaN(guessNum) || guessNum < 1 || guessNum > 100) {
    return res.status(400).json({ error: "Guess must be a number between 1 and 100" });
  }
  
  // Encrypt the guess using FHE
  const encryptedGuess = fhe.encryptNumber(guessNum);
  
  // Compare the encrypted guess with the encrypted secret number using FHE operations
  // In a real FHE implementation, both numbers remain encrypted during comparison
  const isCorrect = fhe.compareEncryptedNumbers(encryptedGuess, gameSession.secretNumber);
  
  // Determine if the guess is higher or lower (for feedback)
  // In a real FHE implementation, we would use FHE comparison operations for this as well
  let hint = "";
  if (!isCorrect) {
    if (guessNum < gameSession.secretNumber.value) {
      hint = "higher";
    } else {
      hint = "lower";
    }
  }
  
  // Record the guess with player information
  const guessRecord = {
    guess: guessNum,
    timestamp: new Date(),
    isCorrect: isCorrect,
    hint: hint,
    playerName: playerName || "Anonymous"
  };
  
  gameSession.guesses.push(guessRecord);
  
  const message = isCorrect 
    ? "Correct! You guessed the number!" 
    : `Incorrect guess. Try ${hint}.`;
  
  res.json({
    correct: isCorrect,
    hint: hint,
    message: message,
    guessRecord: guessRecord
  });
});

// Get game status
app.get('/api/status/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  
  const gameSession = gameSessions.get(sessionId);
  if (!gameSession) {
    return res.status(404).json({ error: "Game session not found" });
  }
  
  res.json({
    sessionId: gameSession.id,
    playerCount: gameSession.players.length,
    players: gameSession.players,
    guessesCount: gameSession.guesses.length,
    guesses: gameSession.guesses
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser to play the game`);
});