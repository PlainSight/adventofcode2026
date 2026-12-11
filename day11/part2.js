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
    var typeA = /^acc = acc \+ ([\+\-]?\d+)(.*)$/;
    var typeB = /^acc = ([\+\-]?\d+) \- acc(.*)$/;
    
    if (typeA.test(instr)) {
        var parts = typeA.exec(instr);
        var num = parseInt(parts[1]);
        var hasCond = parts[2].trim().length > 0;
        var cond = parseCond(parts[2].trim());

        return (a) => {
            var answers = [];

            if (hasCond) {
                if (cond(a - num)) {
                    answers.push(a - num);
                }
                if (!cond(a)) {
                    answers.push(a);
                }
            } else {
                answers.push(a - num);
            }

            return answers;
        }
    }
    if (typeB.test(instr)) {
        var parts = typeB.exec(instr);
        var num = parseInt(parts[1]);
        var hasCond = parts[2].trim().length > 0;
        var cond = parseCond(parts[2].trim());

        return (a) => {
            var answers = [];

            if (hasCond) {
                if (cond(num - a)) {
                    answers.push(num - a);
                }
                if (!cond(a)) {
                    answers.push(a);
                }
            } else {
                answers.push(num - a);
            }

            return answers;
        }
    }
}

function runProc(start) {
    var instrs = input.map((i, ii) => parseInstr(i, ii)).reverse();

    var answers = [start];

    instrs.forEach((i, ii) => {
        var newAnswers = [];
        answers.forEach(a => {
            newAnswers.push(...i(a));
        });
        answers = newAnswers;
        if (answers.length < 20) {
            console.log(answers);
        }
        console.log(ii, answers.length);
    });

    console.log(answers.length);
}

runProc(2026);
