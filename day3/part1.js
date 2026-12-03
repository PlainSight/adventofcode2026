var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\n').map(l => l.split(''));

var flatInputs = input.map(y => {
    return y.reduce((a, c, ci) => {
        if (c == '#') {
            a.push(ci);
        }
        return a;
    }, []);
})

var hasPoint = {};

input.forEach((y, yi) => {
    y.forEach((x, xi) => {
        if (x == '#' ) { hasPoint[xi+','+yi] = true; }
    });
});

function has(x, y) {
    return hasPoint[x+','+y];
}

var count = 0;

flatInputs.forEach((y, yi) => {
    for (var xi = 0; xi < y.length - 1; xi++) {
        for(var xi2 = xi+1; xi2 < y.length; xi2++) {
            var dist = y[xi2] - y[xi];
            var x1 = y[xi];
            var x2 = y[xi2];
            var y1 = yi;
            var y2 = yi + dist;
            if (has(x1, y2) && has(x2, y2)) {
                count++;
            }
        }
    }
})

console.log(count);