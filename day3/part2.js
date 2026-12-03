var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\n').map(l => l.split(''));

var corners = [];

input.forEach((y, yi) => {
    y.forEach((c, ci) => {
        if (c == '#') {
            corners.push([ci, yi]);
        }
    });
})

var hasPoint = {};

input.forEach((y, yi) => {
    y.forEach((x, xi) => {
        if (x == '#' ) { 
            hasPoint[xi+','+yi] = true; 
        }
    });
});

function has(x, y) {
    return hasPoint[x+','+y];
}


function rotv(v) {
    return [-v[1], v[0]];
}

function addv(p, v) {
    return [p[0]+v[0], p[1]+v[1]];
}

function otherPoints(p, v) {
    var ps = [];
    var lastP = p;
    var vec = v;
    for(var i = 0; i < 2; i++) {
        lastP = addv(lastP, vec);
        ps.push(lastP);
        vec = rotv(vec);
    }
    return ps;
}

var count = 0;

// we only look down and right to find the first neighbour
for(var ci = 0; ci < corners.length-1; ci++) {
    for(var cci = ci+1; cci < corners.length; cci++) {
        var c = corners[ci];
        var cc = corners[cci];
        var vec = [cc[0]-c[0], cc[1]-c[1]];
        if (vec[0] >= 0 && vec[1] > 0) { // only persue 1/4 of vectors to avoid duplication. must have > and a >=
            var otherPs = otherPoints(cc, rotv(vec));
            if(otherPs.filter(p => has(p[0], p[1])).length == 2) {
                count++;
            }
        }
    }
}

console.log(count);