# FHE Number Guessing Game

A number guessing game implementation using Fully Homomorphic Encryption (FHE) principles with Zama's technology.

## Description

This project demonstrates a number guessing game where:
- The system selects a random number between 1-100
- The number is encrypted using FHE techniques
- Players submit guesses through a web interface
- All comparisons happen on encrypted data
- The secret number is never decrypted

## Features

- FHE-based number comparison
- Multiplayer support
- Higher/lower hints for guesses
- Web-based interface

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Install the FHE library:
   ```bash
   pip install concrete-python --index-url https://pypi.zama.ai
   ```

## Usage

1. Start the server:
   ```bash
   npm start
   ```
2. Open your browser to `http://localhost:3000`
3. Enter your name and start or join a game
4. Try to guess the secret number between 1 and 100

## Note

This implementation simulates FHE operations due to platform limitations. In a production environment, you would use Zama's Concrete library for actual FHE operations.

## License

MIT