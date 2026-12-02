var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('').reduce((a, c) => {
    a[c] = (a[c] || 0) + 1;
    return a;
}, {});

var ord = 'roygbv'.split('');

var currentPos = 0;
var currentColor = 'r';

function bestColorDist(c) {
    for(var i = 0; i < ord.length; i++) {
        var co = ord[(ord.indexOf(c) + ord.length - i) % 6];
        if (input[co] > 0) {
            input[co]--;
            return { col: co, dist: ord.length - i };
        }
    }
    return null;
}

while(true) {
    var res = bestColorDist(currentColor);
    if (res == null) {
        console.log(currentPos);
        return;
    }
    currentPos += res.dist;
    currentColor = res.col;
}
