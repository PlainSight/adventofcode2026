var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\r\n').map(l => l.split(''));

var costs = {
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13
};

var directions = {
    'U': [0, -1],
    'R': [1, 0],
    'D': [0, 1],
    'L': [-1, 0]
};

// up right down left

var connects = {
    '.': ['U', 'D', 'R', 'L'].map(d => directions[d]),
    '|': ['U', 'D'].map(d => directions[d]),
    '-': ['L', 'R'].map(d => directions[d]),
    'F': ['D', 'R'].map(d => directions[d]),
    '7': ['L', 'D'].map(d => directions[d]),
    'L': ['R', 'U'].map(d => directions[d]),
    'J': ['L', 'U'].map(d => directions[d])
};

function directionsOppose(d1, d2) {
    return (d1[0] == -d2[0] && d1[1] == -d2[1]);
}

function directionsMatch(d1, d2) {
    return (d1[0] == d2[0] && d1[1] == d2[1]);
}

function printBoard(board) {
    for(var y = 0; y < board.length; y++) {
        console.log(board[y].join(''));
    }
}

function connectedNeighbours(board, x, y) {
    var connectedDirections = [];
    [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0]
    ].forEach(d => {
        var yy = y+d[1];
        var xx = x+d[0];
        if (board[yy] && board[yy][xx]) {
            var neighbour = board[yy][xx];
            if (neighbour != '#' && neighbour != '.') {
                if (connects[neighbour].some(c => directionsOppose(c, d))) {
                    connectedDirections.push(d);
                }
            }
            
        }
    });

    var possibleDirections = [];
    [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0]
    ].forEach(d => {
        var yy = y+d[1];
        var xx = x+d[0];
        if (board[yy] && board[yy][xx]) {
            var neighbour = board[yy][xx];
            if (neighbour == '.') {
                if (connects[neighbour].some(c => directionsOppose(c, d))) {
                    possibleDirections.push(d);
                }
            }
            
        }
    });

    if (connectedDirections.length != 2) {
        connectedDirections.push(...possibleDirections);
    }

    return connectedDirections;
}

// function countNeighbours(board, x, y) {
//     var count = 0;
//     [
//         [0, 1],
//         [0, -1],
//         [1, 0],
//         [-1, 0]
//     ].forEach(d => {
//         var yy = y+d[1];
//         var xx = x+d[0];
//         if (board[yy] && board[yy][xx]) {
//             count++;
//         }
//     });
//     return count;
// }

function decide(board, x, y) {
    var cn = connectedNeighbours(board, x, y);
    if (cn.length == 2) {
        var type = Object.entries(connects).find(e => {
            if (e[0] == '.') {
                return false;
            }
            var dirs = e[1];
            return cn.every(cn => dirs.some(d => directionsMatch(d, cn)));
        })[0];
        return type;
    }
    return null;
}

function iterate(board) {
    var changed = 0;
    for(var x = 0; x < board[0].length; x++) {
        for (var y = 0; y < board.length; y++) {
            if (board[y][x] == '.') {
                var type = decide(board, x, y);
                if (type != null) {
                    changed++;
                    board[y][x] = type;
                }
                
            }
        }
    }
    return changed;
}

function checkCost(board) {
    var cost = 0;
    for(var x = 0; x < board[0].length; x++) {
        for (var y = 0; y < board.length; y++) {
            if (costs[board[y][x]]) {
                cost += (costs[board[y][x]] * ((x * 1000) + y + 1));
            }
        }
    }
    return cost;
}

var lastCost = 0;

do {
    lastCost = iterate(input);
    console.log('iter', lastCost);
} while(lastCost != 0);

printBoard(input);

console.log(checkCost(input));