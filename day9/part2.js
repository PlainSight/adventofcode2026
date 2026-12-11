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

function printBoard(board, xmin = null, xmax = null, ymin = null, ymax = null) {
    ymin = ymin || 0;
    xmin = xmin || 0;
    ymax = ymax || board.length;
    xmax = xmax || board[0].length;
    for(var y = ymin; y < ymax; y++) {
        var str = '';
        for(var x = xmin; x < xmax; x++) {
            str += board[y][x];
        }
        console.log(str);
    }
}

function connectedDirections(board, x, y) {
    var cds = [];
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
                    cds.push(d);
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

    if (cds.length != 2) {
        cds.push(...possibleDirections);
    }

    return cds;
}

function tilesForDirections(directions) {
    return Object.entries(connects).filter(e => {
        if (e[0] == '.') {
            return false;
        }
        var dirs = e[1];
        return dirs.every(d => directions.some(dd => directionsMatch(dd, d)));
    }).map(e => e[0]);
}

function decide(board, x, y) {
    var cn = connectedDirections(board, x, y);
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

var lastChanges = 0;
do {
    lastChanges = iterate(input);
} while(lastChanges != 0);

// now we have the board state from part 1

// find all remaining '.'s

var locationsOfDots = [];

input.forEach((y, yi) => {
    y.forEach((x, xi) => {
        if (x == '.') {
            locationsOfDots.push([xi, yi]);
        }
    })
});

function entryNeighbours(board, x, y) {
    var neighbours = [];

    [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0]
    ].forEach(d => {
        if (board[y+d[1]] && board[y+d[1]][x+d[0]] && board[y+d[1]][x+d[0]] != '.' && board[y+d[1]][x+d[0]] != '#') {
            if (connects[board[y+d[1]][x+d[0]]].some(dd => directionsOppose(dd, d))) {
                neighbours.push([x+d[0], y+d[1]]);
            }
        }
    });

    return neighbours;
}

function dotNeighbours(board, x, y) {
    var neighbours = [];

    [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0]
    ].forEach(d => {
        if (board[y+d[1]] && board[y+d[1]][x+d[0]] == '.') {
            neighbours.push([x+d[0], y+d[1]]);
        }
    });

    return neighbours;
}

var solutionsForGroups = {};

function addSolution(setId, idList, tilesValues) {
    solutionsForGroups[setId] = solutionsForGroups[setId] || [];
    solutionsForGroups[setId].push({
        coords: idList,
        tiles: tilesValues
    })
}

function checkForLoop(board, x, y, steps) {
    var startx = x;
    var starty = y;
    var tile = board[y][x];
    var conns = connects[tile];
    var dir = conns[0];

    for(var i = 0; i < steps; i++) {
        if (!dir) {
            return true;
        }
        x = x+dir[0];
        y = y+dir[1];
        if (x == startx && y == starty) {
            return true;
        }
        tile = board[y][x];
        if (tile == '.') {
            return false;
        }
        conns = connects[tile];
        var matchingDir = conns.findIndex(c => directionsOppose(dir, c));
        dir = conns[conns.length-matchingDir-1];
    }
    return false;
}

function solveStep(board, setId, list, n) {
    if (n >= list.length) {
        // loop check!
        // for each tile in the loop, follow it at least list.length steps if it finds itself

        addSolution(setId, list, list.map(l => {
            return board[l[1]][l[0]];
        }));
        return;
    }
    var dirs = connectedDirections(board, list[n][0], list[n][1]);
    if(dirs.length == 0) {
        return;
    }
    var possibleTiles = tilesForDirections(dirs);
    possibleTiles.forEach(pt => {
        board[list[n][1]][list[n][0]] = pt;
        if(!checkForLoop(board, list[n][0], list[n][1], n+1)) {
            solveStep(board, setId, list, n+1);
        }
        board[list[n][1]][list[n][0]] = '.';
    });
    return;
}

var setIdCount = 0;

var seenLod = {};

function floodAndSolve(board, x, y) {
    if (board[y][x] != '.') {
        return;
    }
    var seenDots = {};
    var stack = [[x, y]];
    var entries = [];

    var xmin = 10000;
    var xmax = 0;
    var ymin = 10000;
    var ymax = 0;

    while(stack.length) {
        var top = stack.shift();
        if (seenDots[top[0]+','+top[1]]) {
            continue;
        }

        xmin = Math.min(xmin, top[0]);
        xmax = Math.max(xmax, top[0]);
        ymin = Math.min(ymin, top[1]);
        ymax = Math.max(ymax, top[1]);


        seenDots[top[0]+','+top[1]] = top;
        seenLod[top[0]+','+top[1]] = true;

        var n = dotNeighbours(board, top[0], top[1]);
        var en = entryNeighbours(board, top[0], top[1]);

        stack.push(...n);
        entries.push(...en);
    }

    xmin = Math.max(xmin-1, 0);
    xmax = Math.min(xmax+2, board[0].length);
    ymin = Math.max(ymin-1, 0);
    ymax = Math.min(ymax+2, board.length);
    
    var toSolve = Object.values(seenDots);

    console.log('entries:', entries.length);
    console.log('toSolve set of ', toSolve.length, toSolve)

    console.log(xmin, xmax, ymin, ymax);
    printBoard(input, xmin, xmax, ymin, ymax);

    solveStep(board, setIdCount, toSolve, 0);
    setIdCount++;
}

printBoard(input);


locationsOfDots.forEach(lod => {
    if (seenLod[lod[0]+','+lod[1]]) {
        return;
    }
    floodAndSolve(input, lod[0], lod[1]);
});

function insertSolutions(board, solution) {
    solution.coords.forEach((c, i) => {
        var tile = solution.tiles[i];
        board[c[1]][c[0]] = tile;
    })
}

Object.values(solutionsForGroups).forEach(sg => {
    insertSolutions(input, sg[1]);
})

printBoard(input);

console.log(solutionsForGroups);

console.log(checkCost(input));