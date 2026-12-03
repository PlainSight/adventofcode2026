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

function allPoints(p, v) {
    var ps = [];
    var lastP = p;
    var vec = v;
    for(var i = 0; i < 3; i++) {
        lastP = addv(lastP, vec);
        ps.push(lastP);
        vec = rotv(vec);
    }
    return ps;
}

var count = 0;

corners.forEach((c, ci) => {
    corners.forEach((cc, cci) => {
        if (ci != cci) {
            var start = c;
            var vec = [cc[0]-c[0], cc[1]-c[1]];
            var otherPs = allPoints(start, vec);
            if(otherPs.filter(p => has(p[0], p[1])).length == 3) {
                count++;
            }
        }
    })
});

console.log(count/4);