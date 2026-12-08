var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\n');

var patternA = /(.+) is at (\d+),(\d+)/;
var patternB = /(.+) is ([\+\-]\d+),([\+\-]\d+) from (.+)/;
var patternC = /(.+) is between (.+) and (.+)/;

var find = 'X';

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

var equationsX = [];
var equationsY = [];

function buildEquation(parts, equations) {
    if (variables[parts[0].name] != null) {
        var equation = [];
        equation.length = Object.keys(variables).length+1;
        for(var i = 0; i < equation.length; i++) {
            equation[i] = 0;
        }
        parts.forEach(p => {
            if (p.name == '_') {
                equation[equation.length-1] = p.value;
            } else {
                equation[variables[p.name]] = p.value;
            }
        });
        equations.push(equation);
    }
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
    var stack = [find];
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

// assign indices
{
    var keys = Object.keys(variables);
    keys.forEach((k, ki) => {
        // each variable has 2 indices in the equations
        variables[k] = ki;
    });
}

// find equations
input.forEach(i => {
    if (patternA.test(i)) {
        var parts = patternA.exec(i);
        buildEquation([ { name: parts[1], value: 1}, { name: '_', value: parseInt(parts[2])} ], equationsX);
        buildEquation([ { name: parts[1], value: 1}, { name: '_', value: parseInt(parts[3])} ], equationsY);
    }
    if (patternB.test(i)) {
        var parts = patternB.exec(i);

        buildEquation([ { name: parts[1], value: 1 }, { name: parts[4], value: -1 }, { name: '_', value: parseInt(parts[2]) } ], equationsX);
        buildEquation([ { name: parts[1], value: 1 }, { name: parts[4], value: -1 }, { name: '_', value: parseInt(parts[3]) } ], equationsY);
    }
    if (patternC.test(i)) {
        var parts = patternC.exec(i);
        // between
        buildEquation([ { name: parts[1], value: 2 }, { name: parts[2], value: -1 }, { name: parts[3], value: -1 } ], equationsX);
        buildEquation([ { name: parts[1], value: 2 }, { name: parts[2], value: -1 }, { name: parts[3], value: -1 } ], equationsY);
    }
});

function subtractColumn(target, sub, columnIndex) {
    if (target[columnIndex] == 0) {
        return;
    }
    var multiplier = target[columnIndex] / sub[columnIndex];
    for(var i = 0; i < target.length; i++) {
        target[i] = target[i] - (sub[i] * multiplier);
        if (isNaN(target[i])) {
            throw target, sub, columnIndex;
        }
    }
}

function echelonForm(equation) {
    var goodRows = [];
    var badRows = [...equation];
    for(var column = 0; column < equation[0].length-1; column++) {
        var subjectRowIndex = badRows.findIndex(r => r[column] != 0);
        if (subjectRowIndex == -1) {
            continue;
        }
        var subjectRow = badRows.splice(subjectRowIndex, 1)[0];
        goodRows.forEach(gr => {
            subtractColumn(gr, subjectRow, column);
        });
        badRows.forEach(gr => {
            subtractColumn(gr, subjectRow, column);
        })
        goodRows.push(subjectRow);
    }
    console.log(goodRows[0].join(','));
    return goodRows;
}

function solveEquation(equation, forVariable) {
    var ef = echelonForm(equation);
    var row = ef.find(r => r[variables[forVariable]] != 0);
    return row[row.length-1] / row[variables[forVariable]];
}

var x = solveEquation(equationsX, 'X');
var y = solveEquation(equationsY, 'X');
console.log([x, y].join(','));