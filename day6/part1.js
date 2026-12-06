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
    var stack = [{n: start, c: 0}];

    while(stack.length) {
        var top = stack.shift();
        if (seen[top.n]) {
            continue;
        }
        seen[top.n] = true;
        maxDepth = Math.max(top.c, maxDepth);
        var expand = Object.values(neighbours[top.n]);
        stack.push(...expand.map(n => { return { n: n, c: top.c + 1 }}));
    }

    return maxDepth;
}

var ordered = Object.keys(neighbours).map(n => {
    return {
        n: n,
        c: explore(parseInt(n), 0)
    }
}).sort((a, b) => a.c - b.c);

console.log(ordered[0].n);