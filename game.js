class Game1024 {
    constructor() {
        this.gridSize = 4;
        this.grid = [];
        this.score = 0;
        this.bestScore = parseInt(localStorage.getItem('bestScore')) || 0;
        this.gameWon = false;
        this.gameOver = false;

        this.tileContainer = document.getElementById('tile-container');
        this.scoreElement = document.getElementById('score');
        this.bestScoreElement = document.getElementById('best-score');
        this.gameMessage = document.getElementById('game-message');

        this.init();
        this.setupInputs();
    }

    init() {
        this.grid = [];
        this.score = 0;
        this.gameWon = false;
        this.gameOver = false;

        // 初始化网格
        for (let i = 0; i < this.gridSize; i++) {
            this.grid[i] = [];
            for (let j = 0; j < this.gridSize; j++) {
                this.grid[i][j] = null;
            }
        }

        // 添加两个初始方块
        this.addRandomTile();
        this.addRandomTile();

        this.updateScore(0);
        this.updateDisplay();
        this.hideMessage();
    }

    setupInputs() {
        // 键盘控制
        document.addEventListener('keydown', (e) => {
            if (this.gameOver || this.gameWon) return;

            const keyMap = {
                'ArrowUp': () => this.move('up'),
                'ArrowDown': () => this.move('down'),
                'ArrowLeft': () => this.move('left'),
                'ArrowRight': () => this.move('right')
            };

            if (keyMap[e.key]) {
                e.preventDefault();
                keyMap[e.key]();
            }
        });

        // 新游戏按钮
        document.getElementById('new-game').addEventListener('click', () => {
            this.init();
        });

        // 重试按钮
        document.querySelector('.retry-button').addEventListener('click', () => {
            this.init();
        });

        // 触摸控制
        let touchStartX = 0;
        let touchStartY = 0;

        this.tileContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });

        this.tileContainer.addEventListener('touchend', (e) => {
            if (this.gameOver || this.gameWon) return;

            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;

            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;

            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                if (deltaX > 30) this.move('right');
                else if (deltaX < -30) this.move('left');
            } else {
                if (deltaY > 30) this.move('down');
                else if (deltaY < -30) this.move('up');
            }
        });
    }

    addRandomTile() {
        const emptyCells = [];
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (!this.grid[i][j]) {
                    emptyCells.push({ row: i, col: j });
                }
            }
        }

        if (emptyCells.length > 0) {
            const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            const value = Math.random() < 0.9 ? 2 : 4;
            this.grid[row][col] = { value, isNew: true, merged: false };
        }
    }

    move(direction) {
        let moved = false;
        const oldGrid = JSON.parse(JSON.stringify(this.grid));

        // 清除所有合并和新建标记
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j]) {
                    this.grid[i][j].isNew = false;
                    this.grid[i][j].merged = false;
                }
            }
        }

        if (direction === 'left') {
            moved = this.moveLeft();
        } else if (direction === 'right') {
            moved = this.moveRight();
        } else if (direction === 'up') {
            moved = this.moveUp();
        } else if (direction === 'down') {
            moved = this.moveDown();
        }

        if (moved) {
            this.addRandomTile();
            this.updateDisplay();

            if (this.checkWin()) {
                this.showMessage('你赢了！');
                this.gameWon = true;
            } else if (this.checkGameOver()) {
                this.showMessage('游戏结束！');
                this.gameOver = true;
            }
        }
    }

    moveLeft() {
        let moved = false;
        for (let i = 0; i < this.gridSize; i++) {
            let row = this.grid[i].filter(cell => cell !== null);
            let newRow = [];

            for (let j = 0; j < row.length; j++) {
                if (j < row.length - 1 && row[j].value === row[j + 1].value) {
                    newRow.push({ value: row[j].value * 2, merged: true, isNew: false });
                    this.updateScore(this.score + row[j].value * 2);
                    j++;
                } else {
                    newRow.push(row[j]);
                }
            }

            while (newRow.length < this.gridSize) {
                newRow.push(null);
            }

            for (let j = 0; j < this.gridSize; j++) {
                if (JSON.stringify(this.grid[i][j]) !== JSON.stringify(newRow[j])) {
                    moved = true;
                }
                this.grid[i][j] = newRow[j];
            }
        }
        return moved;
    }

    moveRight() {
        let moved = false;
        for (let i = 0; i < this.gridSize; i++) {
            let row = this.grid[i].filter(cell => cell !== null);
            let newRow = [];

            for (let j = row.length - 1; j >= 0; j--) {
                if (j > 0 && row[j].value === row[j - 1].value) {
                    newRow.unshift({ value: row[j].value * 2, merged: true, isNew: false });
                    this.updateScore(this.score + row[j].value * 2);
                    j--;
                } else {
                    newRow.unshift(row[j]);
                }
            }

            while (newRow.length < this.gridSize) {
                newRow.unshift(null);
            }

            for (let j = 0; j < this.gridSize; j++) {
                if (JSON.stringify(this.grid[i][j]) !== JSON.stringify(newRow[j])) {
                    moved = true;
                }
                this.grid[i][j] = newRow[j];
            }
        }
        return moved;
    }

    moveUp() {
        let moved = false;
        for (let j = 0; j < this.gridSize; j++) {
            let col = [];
            for (let i = 0; i < this.gridSize; i++) {
                if (this.grid[i][j]) {
                    col.push(this.grid[i][j]);
                }
            }

            let newCol = [];
            for (let i = 0; i < col.length; i++) {
                if (i < col.length - 1 && col[i].value === col[i + 1].value) {
                    newCol.push({ value: col[i].value * 2, merged: true, isNew: false });
                    this.updateScore(this.score + col[i].value * 2);
                    i++;
                } else {
                    newCol.push(col[i]);
                }
            }

            while (newCol.length < this.gridSize) {
                newCol.push(null);
            }

            for (let i = 0; i < this.gridSize; i++) {
                if (JSON.stringify(this.grid[i][j]) !== JSON.stringify(newCol[i])) {
                    moved = true;
                }
                this.grid[i][j] = newCol[i];
            }
        }
        return moved;
    }

    moveDown() {
        let moved = false;
        for (let j = 0; j < this.gridSize; j++) {
            let col = [];
            for (let i = 0; i < this.gridSize; i++) {
                if (this.grid[i][j]) {
                    col.push(this.grid[i][j]);
                }
            }

            let newCol = [];
            for (let i = col.length - 1; i >= 0; i--) {
                if (i > 0 && col[i].value === col[i - 1].value) {
                    newCol.unshift({ value: col[i].value * 2, merged: true, isNew: false });
                    this.updateScore(this.score + col[i].value * 2);
                    i--;
                } else {
                    newCol.unshift(col[i]);
                }
            }

            while (newCol.length < this.gridSize) {
                newCol.unshift(null);
            }

            for (let i = 0; i < this.gridSize; i++) {
                if (JSON.stringify(this.grid[i][j]) !== JSON.stringify(newCol[i])) {
                    moved = true;
                }
                this.grid[i][j] = newCol[i];
            }
        }
        return moved;
    }

    checkWin() {
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] && this.grid[i][j].value === 1024) {
                    return true;
                }
            }
        }
        return false;
    }

    checkGameOver() {
        // 检查是否有空格
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (!this.grid[i][j]) {
                    return false;
                }
            }
        }

        // 检查是否有可合并的方块
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                const current = this.grid[i][j].value;
                if (
                    (i < this.gridSize - 1 && this.grid[i + 1][j].value === current) ||
                    (j < this.gridSize - 1 && this.grid[i][j + 1].value === current)
                ) {
                    return false;
                }
            }
        }

        return true;
    }

    updateScore(newScore) {
        this.score = newScore;
        this.scoreElement.textContent = this.score;

        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            this.bestScoreElement.textContent = this.bestScore;
            localStorage.setItem('bestScore', this.bestScore);
        } else {
            this.bestScoreElement.textContent = this.bestScore;
        }
    }

    updateDisplay() {
        this.tileContainer.innerHTML = '';

        const containerRect = this.tileContainer.getBoundingClientRect();
        const cellSize = (containerRect.width - 45) / 4;

        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j]) {
                    const tile = document.createElement('div');
                    tile.className = `tile tile-${this.grid[i][j].value}`;

                    if (this.grid[i][j].isNew) {
                        tile.classList.add('tile-new');
                    }
                    if (this.grid[i][j].merged) {
                        tile.classList.add('tile-merged');
                    }

                    tile.textContent = this.grid[i][j].value;

                    const x = j * (cellSize + 15);
                    const y = i * (cellSize + 15);

                    tile.style.left = x + 'px';
                    tile.style.top = y + 'px';

                    this.tileContainer.appendChild(tile);
                }
            }
        }
    }

    showMessage(text) {
        this.gameMessage.querySelector('p').textContent = text;
        this.gameMessage.classList.add('show');
    }

    hideMessage() {
        this.gameMessage.classList.remove('show');
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new Game1024();
});
