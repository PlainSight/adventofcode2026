var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\r\n').map(n => parseInt(n));

var groups = input.reduce((a, c) => {
    a[c] = (a[c] || 0) + 1;
    return a;
}, {});


var ord = Object.entries(groups).sort((a, b) => b[1] - a[1]);

var ans = parseInt(ord[0][0]) * parseInt(ord[1][0]) * parseInt(ord[2][0]);

console.log(ans);