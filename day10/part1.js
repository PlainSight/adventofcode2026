var fs = require('fs');

var mazes = fs.readFileSync('./input.txt', 'utf8').split('\r\n\r\n');
mazes = mazes.map(m => m.split('\r\n').map(l => l.split('')));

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

function path(maze, start) {
    var seen = {};

    var stack = [{ l: start, d: 0}];

    while(stack.length) {
        var top = stack.shift();
        if (seen[k(top.l)]) {
            continue;
        }
        seen[k(top.l)] = true;

        if (maze[top.l[1]][top.l[0]] == 'S') {
            return top.d;
        }

        var ns = neighbours(maze, top.l);

        stack.push(...ns.map(n => {
            return { l: n, d: top.d + 1 }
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

    var dist = 0;

    starts.forEach(s => {
        dist += path(maze, s);
    })

    return dist;
}

var distProduct = 1;

mazes.forEach(m => {
    distProduct *= solveMaze(m);
})

console.log(distProduct);