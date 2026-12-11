var fs = require('fs');
const { type } = require('os');

var input = fs.readFileSync('./input.txt', 'utf8').split('\r\n');

function parseCond(cond) {
    var condA = /^if acc < ([\+\-]?\d+)$/;
    var condB = /^if acc > ([\+\-]?\d+)$/;

    if (condA.test(cond)) {
        var num = parseInt(condA.exec(cond)[1]);
        return (a) => {
            return a < num;
        }
    }
    if (condB.test(cond)) {
        var num = parseInt(condB.exec(cond)[1]);
        return (a) => {
            return a > num;
        }
    }

    return (a) => {
        return true;
    }
}

function parseInstr(instr, n) {
    console.log('-');
    var typeA = /^acc = acc \+ ([\+\-]?\d+)(.*)$/;
    var typeB = /^acc = ([\+\-]?\d+) \- acc(.*)$/;
    
    if (typeA.test(instr)) {
        var parts = typeA.exec(instr);
        var num = parseInt(parts[1]);
        var cond = parseCond(parts[2].trim());

        return (a) => {
            if (cond(a)) {
                return a + num;
            } else {
                return a;
            }
        }
    }
    if (typeB.test(instr)) {
        var parts = typeB.exec(instr);
        var num = parseInt(parts[1]);
        var cond = parseCond(parts[2].trim());

        return (a) => {
            if (cond(a)) {
                return num - a;
            } else {
                return a;
            }
        }
    }
}

var acc = 2026;

var instrs = input.map((i, ii) => parseInstr(i, ii));

instrs.forEach(i => {
    console.log(i, acc);
    acc = i(acc);
});

console.log(acc);