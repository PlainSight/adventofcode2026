var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\r\n');

var seed = /^Seed: (.+)$/.exec(input[0])[1];
var start = parseInt(/^Password start: (.+)$/.exec(input[1])[1]);
var length = parseInt(/^Password length: (.+)$/.exec(input[2])[1]);

var current = seed;

for (var n = 1; ; n++) {
    var addition = current.slice(n-1, n+n-1);
    var reverse = '';
    for(var c = addition.length-1; c >= 0; c--) {
        reverse += addition[c];
    }
    current += reverse;

    if (current.length >= start + length) {
        break;
    }
}

console.log(current.slice(start-1, start+length-1));