// Game variables (same as before)
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const resetButton = document.getElementById('reset-button');

let gameBoard = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'x'; // Human (X) starts first
let gameActive = true;

const HUMAN_PLAYER = 'x';
const AI_PLAYER = 'o';

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// ------------------------------------------------------------------
// CORE GAME LOGIC (Modified to call AI)
// ------------------------------------------------------------------

const handleCellPlayed = (clickedCell, clickedCellIndex, player) => {
    gameBoard[clickedCellIndex] = player;
    clickedCell.innerHTML = player.toUpperCase();
    clickedCell.classList.add(player);
};

const checkWinner = () => {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
            return gameBoard[a]; // Returns 'x' or 'o'
        }
    }
    return gameBoard.includes('') ? null : 'tie'; // Null for game ongoing, 'tie' for draw
};

const handleResultValidation = () => {
    const winner = checkWinner();

    if (winner) {
        gameActive = false;
        if (winner === 'tie') {
            statusDisplay.innerHTML = 'Game Ended in a Draw! 🤝';
        } else {
            statusDisplay.innerHTML = `Player ${winner.toUpperCase()} has Won! 🎉`;
        }
        return true; // Game is over
    }
    return false; // Game is still active
};

const handleCellClick = (event) => {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    // Check if the cell is already played or the game is over, or it's the AI's turn
    if (gameBoard[clickedCellIndex] !== '' || !gameActive || currentPlayer !== HUMAN_PLAYER) {
        return;
    }

    // 1. Human makes a move
    handleCellPlayed(clickedCell, clickedCellIndex, HUMAN_PLAYER);
    if (handleResultValidation()) return;
    
    // 2. Switch to AI
    currentPlayer = AI_PLAYER;
    statusDisplay.innerHTML = `Player ${AI_PLAYER.toUpperCase()}'s turn`;

    // 3. AI makes a move (with a small delay for dramatic effect)
    setTimeout(makeAIMove, 500);
};

const makeAIMove = () => {
    if (!gameActive) return;

    const bestSpot = findBestMove();
    const cell = document.querySelector(`.cell[data-index="${bestSpot}"]`);

    handleCellPlayed(cell, bestSpot, AI_PLAYER);
    if (handleResultValidation()) return;

    // 4. Switch back to Human
    currentPlayer = HUMAN_PLAYER;
    statusDisplay.innerHTML = `Player ${HUMAN_PLAYER.toUpperCase()}'s turn`;
};

const handleRestartGame = () => {
    gameActive = true;
    currentPlayer = HUMAN_PLAYER;
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    statusDisplay.innerHTML = `Player ${currentPlayer.toUpperCase()}'s turn`;
    cells.forEach(cell => {
        cell.innerHTML = '';
        cell.classList.remove('x', 'o');
    });
};

// ------------------------------------------------------------------
// AI LOGIC: MINIMAX ALGORITHM (The Unbeatable Brain)
// ------------------------------------------------------------------

const getEmptySpots = (board) => {
    return board
        .map((val, index) => val === '' ? index : null)
        .filter(index => index !== null);
};

const evaluate = (board) => {
    const winner = checkWinner(board);

    if (winner === AI_PLAYER) return 10;
    if (winner === HUMAN_PLAYER) return -10;
    if (winner === 'tie') return 0;
    
    return null; // Game is ongoing
};

const minimax = (newBoard, player) => {
    const availableSpots = getEmptySpots(newBoard);
    const score = evaluate(newBoard);

    // Terminal state check: return the score if the game has ended
    if (score !== null) return score;

    // AI (Maximizing Player)
    if (player === AI_PLAYER) {
        let bestScore = -Infinity;
        for (let i = 0; i < availableSpots.length; i++) {
            const index = availableSpots[i];
            newBoard[index] = AI_PLAYER;
            let currentScore = minimax(newBoard, HUMAN_PLAYER);
            newBoard[index] = ''; // undo move
            bestScore = Math.max(bestScore, currentScore);
        }
        return bestScore;
    } 
    // Human (Minimizing Player)
    else {
        let bestScore = Infinity;
        for (let i = 0; i < availableSpots.length; i++) {
            const index = availableSpots[i];
            newBoard[index] = HUMAN_PLAYER;
            let currentScore = minimax(newBoard, AI_PLAYER);
            newBoard[index] = ''; // undo move
            bestScore = Math.min(bestScore, currentScore);
        }
        return bestScore;
    }
};

const findBestMove = () => {
    let bestScore = -Infinity;
    let bestMove = -1;
    const availableSpots = getEmptySpots(gameBoard);

    // Iterate through all available moves
    for (let i = 0; i < availableSpots.length; i++) {
        const index = availableSpots[i];
        
        // 1. Try the move
        gameBoard[index] = AI_PLAYER;
        
        // 2. Calculate the score using Minimax (assuming optimal play from Human)
        let score = minimax(gameBoard, HUMAN_PLAYER);
        
        // 3. Undo the move (reset the board for the next iteration)
        gameBoard[index] = '';

        // 4. Update the best score and best move
        if (score > bestScore) {
            bestScore = score;
            bestMove = index;
        }
    }

    return bestMove;
};


// Event Listeners (same as before)
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetButton.addEventListener('click', handleRestartGame);