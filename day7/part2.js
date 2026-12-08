var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\n');

var patternA = /(.+) is at (\d+),(\d+)/;
var patternB = /(.+) is ([\+\-]\d+),([\+\-]\d+) from (.+)/;
var patternC = /(.+) is between (.+) and (.+)/;

var knownValues = {};

var outputsByInputs = [];

var statements = {};

function addValue(name, v) {
    knownValues[name] = v;
}

function addStatement(name, f, inputs) {
    statements[name] = (statements[name] || []);
    statements[name].push(f);
    inputs.forEach(ip => {
        outputsByInputs.push({ in: ip, out: name});
    });
}

function evaluate(name) {
    if (knownValues[name] == null) {
        return null;
    }
    return knownValues[name];
}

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
        addStatement(parts[4], () => {
            var from = evaluate(parts[1]);
            if (from == null) {
                return null;
            }
            return [ from[0] - parseInt(parts[2]), from[1] - parseInt(parts[3]) ];
        }, [ parts[1] ]);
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
        // extends from
        addStatement(parts[2], () => {
            var mid = evaluate(parts[1]);
            var from = evaluate(parts[3]);
            if (mid == null || from == null) {
                return null;
            }
            var vec = [mid[0] - from[0], mid[1] - from[1]];
            //3->1->2
            return [ mid[0]+vec[0], mid[1]+vec[1] ];
        }, [ parts[1], parts[3] ]);
        // extends from
        addStatement(parts[3], () => {
            var mid = evaluate(parts[1]);
            var from = evaluate(parts[2]);
            if (mid == null || from == null) {
                return null;
            }
            var vec = [mid[0] - from[0], mid[1] - from[1]];
            //2->1->3
            return [ mid[0]+vec[0], mid[1]+vec[1] ];
        }, [ parts[1], parts[2] ]);
    }
});

while(outputsByInputs.length) {
    var top = outputsByInputs.shift();

    var out = top.out;
    var valid = false;
    statements[out].forEach(o => {
        var res = o();
        if (res != null) {
            if (res.some(r => r != Math.floor(r))) {
                console.log('eval', out, res);
                console.log(outputsByInputs.length);
                console.log("ERROR", out);
                throw 'float error';
            }
            knownValues[out] = res;
            valid = true;
        }
    });
    if (!valid) {
        outputsByInputs.push(top);
    }
}


console.log(knownValues['X']);