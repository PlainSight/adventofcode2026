var fs = require('fs');

var mazes = fs.readFileSync('./input.txt', 'utf8').split('\r\n\r\n');
mazes = mazes.map(m => m.split('\r\n').map(l => l.split('')));

function ks(ars) {
    var key = ars.map(ar => ar.join(',')).join(':');
    return key;
}

function k(ar) {
    return ar.join(',');
}

function neighbours(maze, node) {
    var ns = [];
    [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0]
    ].forEach(d => {
        var yy = node[1]+d[1];
        var xx = node[0]+d[0];
        if (maze[yy] && maze[yy][xx] && maze[yy][xx] != '#') {
            ns.push([xx, yy]);
        }
    });
    return ns;
}

function fillCosts(maze, start, costs) {
    var seen = {};

    var stack = [{ l: start, d: 0}];

    while(stack.length) {
        var top = stack.shift();
        if (seen[k(top.l)]) {
            continue;
        }
        seen[k(top.l)] = true;

        costs[top.l[1]][top.l[0]] = top.d;

        var ns = neighbours(maze, top.l);

        stack.push(...ns.map(n => {
            return { l: n, d: top.d + 1 }
        }));
    }
}

function buildCostTree(maze) {
    var ends = [];
    maze.forEach((l, y) => {
        l.forEach((c, x) => {
            if (c == 'S') {
                ends.push([x, y]);
            }
        })
    });

    var costs = [];
    for(var i = 0; i < maze.length; i++) {
        var jj = [];
        for (var j = 0; j < maze[0].length; j++) {
            jj.push(0);
        }
        costs.push(jj);
    }

    ends.forEach(e => {
        fillCosts(maze, e, costs);
    })

    return costs;
}

function cost(costTree, nodes) {
    // sum of all the distances of all the nodes to their destination
    // flood fill from the end to every square
    var max = 0;
    nodes.forEach(n => {
        max = Math.max(max, costTree[n[1]][n[0]]);
    });
    return max;
}

function move(maze, pos, dir) {
    var res = [];

    pos.forEach(p => {
        var desx = p[0]+dir[0];
        var desy = p[1]+dir[1];

        if (maze[desy][desx] != '#') {
            res.push([desx, desy]);
        } else {
            res.push([p[0], p[1]]);
        }
    });

    return res;
}

function path(maze, starts) {
    var costTree = buildCostTree(maze);

    var seen = {};

    var stack = [{ l: starts, d: 0, h: cost(costTree, starts) }];

    while(stack.length) {
        stack.sort((a, b) => {
            return (a.h + a.d) - (b.h + b.d);
        })
        var top = stack.shift();
        var v = top.d + top.h;
        if (seen[ks(top.l)] && seen[ks(top.l)] <= v) {
            continue;
        }
        seen[ks(top.l)] = v;

        if (top.l.every(l => maze[l[1]][l[0]] == 'S')) {
            return top.d;
        }

        var ns = [
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0]
        ].map(dir => {
            return move(maze, top.l, dir);
        });

        stack.push(...ns.map(n => {
            return { l: n, d: top.d + 1, h: cost(costTree, n) }
        }));
    }

    return null;
}

function solveMaze(maze) {
    var starts = [];
    maze.forEach((l, y) => {
        l.forEach((c, x) => {
            if (c == '@') {
                starts.push([x, y]);
            }
        })
    })

    return path(maze, starts);
}

var distProduct = 1;

mazes.forEach(m => {
    var s = solveMaze(m);
    distProduct *= s;
})

console.log(distProduct);