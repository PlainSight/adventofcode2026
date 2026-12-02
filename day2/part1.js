var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('');

var ord = 'roygbv'.split('');

var currentPos = 0;

function posInRun() {
    return currentPos % ord.length;
}

function distNextColor(c) {
    var target = ord.indexOf(c);

    if ((target - posInRun()) == 0) {
        return ord.length;
    }

    return (ord.length + target - posInRun()) % 6;
}

input.forEach(i => {
    currentPos += distNextColor(i);
});

console.log(currentPos);