var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\n');

var patternA = /(.+) is at (\d+),(\d+)/;
var patternB = /(.+) is ([\+\-]\d+),([\+\-]\d+) from (.+)/;
var patternC = /(.+) is between (.+) and (.+)/;

var links = {};

function addLink(a, b) {
    links[a] = links[a] || [];
    if (!links[a].includes(b)) {
        links[a].push(b);
    }

    links[b] = links[b] || [];
    if (!links[b].includes(a)) {
        links[b].push(a);
    }
}

var variables = {};

function assignIndices() {
    var keys = Object.keys(variables);
    keys.forEach((k, ki) => {
        // each variable has 2 indices in the equations
        variables[k] = ki*2;
    });
}

var equations = [];

function buildEquation(parts) {


}

function addStatement(name, f, inputs) {
    statements[name] = (statements[name] || []);
    statements[name].push(f);
    inputs.forEach(ip => {
        outputsByInputs.push({ in: ip, out: name});
    });
}

// two passes -- find variables then build equations
input.forEach(i => {
    if (patternB.test(i)) {
        var parts = patternB.exec(i);
        addLink(parts[1], parts[4]);
    }
    if (patternC.test(i)) {
        var parts = patternC.exec(i);
        addLink(parts[1], parts[2]);
        addLink(parts[2], parts[3]);
        addLink(parts[3], parts[1]);
    }
});

//find all variables linked to 'X'

{
    var stack = ['X'];
    var seen = {};

    while(stack.length) {
        var top = stack.shift();
        if(seen[top]) {
            continue;
        }
        seen[top] = top;
        stack.push(...links[top]);
    }

    variables = seen;
}

console.log(Object.values(variables).length);

// find equations
input.forEach(i => {
    if (patternA.test(i)) {
        var parts = patternA.exec(i);
        addValue(parts[1], [ parseInt(parts[2]), parseInt(parts[3]) ]);
    }
    if (patternB.test(i)) {
        var parts = patternB.exec(i);
        addStatement(parts[1], () => {
            var from = evaluate(parts[4]);
            if (from == null) {
                return null;
            }
            return [ from[0] + parseInt(parts[2]), from[1] + parseInt(parts[3]) ];
        }, [ parts[4] ]);
    }
    if (patternC.test(i)) {
        var parts = patternC.exec(i);
        // between
        addStatement(parts[1], () => {
            var froma = evaluate(parts[2]);
            var fromb = evaluate(parts[3]);
            if (froma == null || fromb == null) {
                return null;
            }
            if (((froma[1] + fromb[1]) / 2) == 13292.5) {
                console.log("DUDE", froma, fromb);
            }
            return [ (froma[0] + fromb[0]) / 2, (froma[1] + fromb[1]) / 2 ];
        }, [ parts[2], parts[3] ]);
    }
});



console.log(knownValues['X']);