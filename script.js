// CursorのAIエージェントとして選択可能なモデルリスト
const models = [
    'GPT-4',
    'GPT-4 Turbo',
    'GPT-3.5 Turbo',
    'Claude 3 Opus',
    'Claude 3 Sonnet',
    'Claude 3 Haiku',
    'Gemini Pro',
    'Gemini Ultra'
];

let currentAngle = 0;
const modelCount = models.length;
const rotationStep = 360 / modelCount; // モデル数に応じた回転角度

const circle = document.getElementById('circle');
const angleDisplay = document.getElementById('angle');
const selectedModelLabel = document.getElementById('selected-model-label');
const leftButton = document.getElementById('left-button');
const rightButton = document.getElementById('right-button');
const squares = [];

// 円の半径（中心から四角形までの距離）
const circleRadius = 220;

// 四角形を動的に生成
function createSquares() {
    models.forEach((modelName, index) => {
        const square = document.createElement('div');
        square.className = 'square';
        square.textContent = modelName;
        square.id = `square-${index}`;
        
        // 初期位置を計算（円周上に均等配置）
        const angle = (index * 360 / modelCount) * Math.PI / 180;
        const x = circleRadius * Math.cos(angle);
        const y = circleRadius * Math.sin(angle);
        
        // 四角形を円の中心から相対的に配置
        square.style.left = '50%';
        square.style.top = '50%';
        square.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
        
        circle.appendChild(square);
        squares.push(square);
    });
}

// ボタンのクリックイベントリスナー
leftButton.addEventListener('click', () => {
    rotateCircle(-rotationStep);
});

rightButton.addEventListener('click', () => {
    rotateCircle(rotationStep);
});

let animationFrameId = null;

function rotateCircle(angle) {
    currentAngle += angle;
    
    // 円を回転（累積角度をそのまま使用）
    circle.style.transform = `rotate(${currentAngle}deg)`;
    
    // 四角形の位置を更新（円の回転に逆方向に回転させて位置を維持）
    updateSquarePositions();
    
    // 選択モデルを即座に更新（アニメーション中も追従）
    updateSelectedModelLabelImmediate();
    
    // 角度表示を更新（0-360の範囲で表示）
    const displayAngle = ((currentAngle % 360) + 360) % 360;
    angleDisplay.textContent = Math.round(displayAngle);
}

// 選択モデルラベルの位置を更新（即座に実行、アニメーション中も追従）
function updateSelectedModelLabelImmediate() {
    // 既存のアニメーションフレームをキャンセル
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }
    
    // アニメーション中も定期的にチェック
    let checkCount = 0;
    const maxChecks = 30; // 約0.5秒間チェック（60fps想定）
    
    const checkSelection = () => {
        const roundedRect = document.querySelector('.rounded-rectangle').getBoundingClientRect();
        const containerRect = document.querySelector('.container').getBoundingClientRect();
        
        // 白い四角の範囲を計算（コンテナ座標系）
        const rectLeft = roundedRect.left - containerRect.left;
        const rectRight = roundedRect.right - containerRect.left;
        const rectTop = roundedRect.top - containerRect.top;
        const rectBottom = roundedRect.bottom - containerRect.top;
        
        // 各モデルの四角形が白い四角の中に入っているかチェック
        let selectedIndex = -1;
        let maxOverlap = 0;
        
        squares.forEach((square, index) => {
            const squareRect = square.getBoundingClientRect();
            const squareLeft = squareRect.left - containerRect.left;
            const squareRight = squareRect.right - containerRect.left;
            const squareTop = squareRect.top - containerRect.top;
            const squareBottom = squareRect.bottom - containerRect.top;
            
            // 重なっている部分を計算
            const overlapLeft = Math.max(rectLeft, squareLeft);
            const overlapRight = Math.min(rectRight, squareRight);
            const overlapTop = Math.max(rectTop, squareTop);
            const overlapBottom = Math.min(rectBottom, squareBottom);
            
            if (overlapLeft < overlapRight && overlapTop < overlapBottom) {
                // 重なっている面積を計算
                const overlapArea = (overlapRight - overlapLeft) * (overlapBottom - overlapTop);
                const squareArea = (squareRight - squareLeft) * (squareBottom - squareTop);
                const overlapRatio = overlapArea / squareArea;
                
                // 最も多く重なっているモデルを選択
                if (overlapRatio > maxOverlap) {
                    maxOverlap = overlapRatio;
                    selectedIndex = index;
                }
            }
        });
        
        // すべての四角形からselectedクラスを削除
        squares.forEach(square => {
            square.classList.remove('selected');
        });
        
        // 選択されている四角形にselectedクラスを追加
        if (selectedIndex >= 0) {
            const selectedSquare = squares[selectedIndex];
            if (selectedSquare) {
                selectedSquare.classList.add('selected');
            }
        }
        
        // アニメーション中は継続してチェック
        checkCount++;
        if (checkCount < maxChecks) {
            animationFrameId = requestAnimationFrame(checkSelection);
        } else {
            animationFrameId = null;
        }
    };
    
    // 即座に最初のチェックを実行
    checkSelection();
}

function updateSquarePositions() {
    // 円の回転に応じて、四角形を逆方向に回転させて位置を維持
    const reverseAngle = -currentAngle;
    
    squares.forEach((square, index) => {
        const angle = (index * 360 / modelCount) * Math.PI / 180;
        const x = circleRadius * Math.cos(angle);
        const y = circleRadius * Math.sin(angle);
        
        square.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${reverseAngle}deg)`;
    });
}

// 初期化
createSquares();
updateSquarePositions();
// 初期選択モデルを設定
setTimeout(() => {
    updateSelectedModelLabelImmediate();
}, 100);

