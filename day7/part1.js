var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\n');

var patternA = /(.+) is at (\d+),(\d+)/;
var patternB = /(.+) is ([\+\-]\d+),([\+\-]\d+) from (.+)/;
var patternC = /(.+) is between (.+) and (.+)/;

var statementsByName = {};

function evaluate(name) {
    return statementsByName[name]();
}

input.forEach(i => {
    if (patternA.test(i)) {
        var parts = patternA.exec(i);
        statementsByName[parts[1]] = () => {
            return [ parseInt(parts[2]), parseInt(parts[3]) ];
        };
    }
    if (patternB.test(i)) {
        var parts = patternB.exec(i);
        statementsByName[parts[1]] = () => {
            var from = evaluate(parts[4]);
            return [ from[0] + parseInt(parts[2]), from[1] + parseInt(parts[3]) ];
        };
    }
    if (patternC.test(i)) {
        var parts = patternC.exec(i);
        statementsByName[parts[1]] = () => {
            var froma = evaluate(parts[2]);
            var fromb = evaluate(parts[3]);
            return [ (froma[0] + fromb[0]) / 2, (froma[1] + fromb[1]) / 2 ];
        };
    }
});

var result = evaluate('SHOVEL');

console.log(result.join(','));