var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\n');

var neighbours = {};

function addNeighbours(from, to) {
    neighbours[from] = (neighbours[from] || {});
    neighbours[from][to] = to;
    neighbours[to] = (neighbours[to] || {});
    neighbours[to][from] = from;
}

input.forEach(i => {
    var parts = /(\d+)\-(.+)/.exec(i);
    var from = parseInt(parts[1]);
    var to = parts[2].split(',').map(n => parseInt(n));
    to.forEach(t => {
        addNeighbours(from, t);
    })
});

var allNodesCount = Object.keys(neighbours).length;

function explore(start) {
    var seen = {};
    var maxDepth = 0;
    var stack = [{n: parseInt(start), c: 0}];

    while(stack.length) {
        var top = stack.shift();
        if (seen[top.n]) {
            continue;
        }
        seen[top.n] = top;
        maxDepth = Math.max(top.c, maxDepth);
        var expand = Object.values(neighbours[top.n]);
        stack.push(...expand.map(n => { return { n: n, c: top.c + 1 }}));
    }

    return seen;
}

var knownPositions = {
    1: [ 11, 20 ], 
    2: [ 10,22 ],
    3: [ 12,20 ]
};
var targetId = 7;

if (input.length > 10) {
    knownPositions = {
        1: [ 47, 30 ],
        2: [ 29, 59 ],
        3: [ 56, 35 ]
    };
    targetId = 2026;
}

function findPositionFor(t) {
    var possibleCoords = [];

    var seenDistances = explore(t);

    Object.entries(knownPositions).forEach(e => {
        var i = e[0];
        var p = e[1];
        var seenDistance = seenDistances[i];
        var dist = seenDistance.c;
        seenDistance.xmid = p[0];
        seenDistance.ymid = p[1];
        seenDistance.xmin = p[0] - dist;
        seenDistance.xmax = p[0] + dist;
        seenDistance.ymin = p[1] - dist;
        seenDistance.ymax = p[1] + dist;
        possibleCoords.push(seenDistance);
    });

    var xmin = Math.max(...possibleCoords.map(c => c.xmin));
    var xmax = Math.min(...possibleCoords.map(c => c.xmax));
    var ymin = Math.max(...possibleCoords.map(c => c.ymin));
    var ymax = Math.min(...possibleCoords.map(c => c.ymax));

    var finalPositions = []

    for(var x = xmin; x <= xmax; x++) {
        for(var y = ymin; y <= ymax; y++) {
            var valid = true;
            possibleCoords.forEach(pc => {
                if (Math.abs(x - pc.xmid) + Math.abs(y - pc.ymid) != pc.c) {
                    valid = false;
                }
            });
            if (valid) {
                finalPositions.push([x, y]);
            }
        }
    }

    if (finalPositions.length > 1) {
        return null;
    }
    return finalPositions[0];
}

var unlocated = [
    ...Object.keys(neighbours[1]),
    ...Object.keys(neighbours[2]),
    ...Object.keys(neighbours[3]),
];

while(unlocated.length) {
    var top = unlocated.shift();
    if (knownPositions[top]) {
        continue;
    }
    var found = findPositionFor(top);
    if (found) {
        knownPositions[top] = found;
        unlocated.push(...Object.keys(neighbours[top]));
    } else {
        unlocated.push(top);
    }
}

console.log(knownPositions[2026]);

// Object.keys(neighbours).forEach(n => {
//     if (knownPositions[n]) {
//         return;
//     }
//     knownPositions[n] = findPositionFor(n);
// })

//console.log(possibleCoords);
//console.log(xmin, xmax, ymin, ymax);

