var fs = require('fs');
const { type } = require('os');

var input = fs.readFileSync('./input.txt', 'utf8').split('\r\n');

function chopRange(r, limit, less) {
    if (less) {
        if (r.n + r.l < limit) {
            return [
                {
                    n: r.n,
                    l: r.l
                },
                null
            ]
        } else {
            if (r.n >= limit) {
                return [
                    null,
                    {
                        n: r.n,
                        l: r.l
                    }
                ]
            } else {
                var valueCount = r.l+1;
                var meetsCount = (Math.min(r.n+r.l, limit-1) - r.n) + 1;
                var notMeetsCount = valueCount - meetsCount;
                return [
                    {
                        n: r.n,
                        l: meetsCount-1
                    },
                    {
                        n: limit,
                        l: notMeetsCount - 1
                    }
                ]
            }
        }
    } else {
        if (r.n > limit) {
            return [
                {
                    n: r.n,
                    l: r.l
                },
                null
            ]
        } else {
            if (r.n + r.l <= limit) {
                return [
                    null,
                    {
                        n: r.n,
                        l: r.l
                    }
                ]
            } else {
                var valueCount = r.l+1;
                var meetsCount = (r.n+r.l) - limit;
                var notMeetsCount = valueCount - meetsCount;
                return [
                    {
                        n: limit+1,
                        l: meetsCount-1
                    },
                    {
                        n: r.n,
                        l: notMeetsCount-1
                    }
                ]
            } 
        }
    }
}

console.log('6-10 less than 6', chopRange({ n: 6, l: 4 }, 6, true));
console.log('6-11 more than 6', chopRange({ n: 6, l: 5 }, 6, false));
console.log('6-10 less than 6', chopRange({ n: 6, l: 4 }, 6, true));
console.log('6-10 more than 6', chopRange({ n: 6, l: 4 }, 6, false));

function parseCond(cond) {
    var condA = /^if acc < ([\+\-]?\d+)$/;
    var condB = /^if acc > ([\+\-]?\d+)$/;

    // return part of range that conditional applies to
    // return [meets, not meets]
    if (condA.test(cond)) {
        var num = parseInt(condA.exec(cond)[1]);
        return (a) => {
            return chopRange(a, num, true);
            //return a < num;
        }
    }
    if (condB.test(cond)) {
        var num = parseInt(condB.exec(cond)[1]);
        return (a) => {
            return chopRange(a, num, false);
            //return a > num;
        }
    }

    return null;
}

function parseInstr(instr, n) {
    var typeA = /^acc = acc \+ ([\+\-]?\d+)(.*)$/;
    var typeB = /^acc = ([\+\-]?\d+) \- acc(.*)$/;
    
    if (typeA.test(instr)) {
        var parts = typeA.exec(instr);
        var num = parseInt(parts[1]);
        var cond = parseCond(parts[2].trim());

        return (a) => {
            var answers = [];

            if (cond) {
                var condParts = cond({ n: a.n - num, l: a.l });
                if (condParts[0]) {
                    console.log('f1', condParts);
                    answers.push(condParts[0]);
                }
                // if (cond(a - num)) {
                //     answers.push(a - num);
                // }
                var nCondParts = cond({ n: a.n, l: a.l });
                if (nCondParts[1]) {
                    console.log('f2', nCondParts);
                    answers.push(nCondParts[1]);
                }
                // if (!cond(a)) {
                //     answers.push(a);
                // }
            } else {
                answers.push({ n: a.n - num, l: a.l });
            }

            return answers;
        }
    }
    if (typeB.test(instr)) {
        var parts = typeB.exec(instr);
        var num = parseInt(parts[1]);
        var cond = parseCond(parts[2].trim());

        return (a) => {
            var answers = [];

            if (cond) {
                var condParts = cond({ n: num - a.n, l: a.l });
                if (condParts[0]) {
                    answers.push(condParts[0]);
                }
                // if (cond(num - a)) {
                //     answers.push(num - a);
                // }
                var nCondParts = cond({ n: a.n, l: a.l });
                if (nCondParts[1]) {
                    answers.push(nCondParts[1]);
                }
                // if (!cond(a)) {
                //     answers.push(a);
                // }
            } else {
                answers.push({ n: num - a.n, l: a.l });
            }

            return answers;
        }
    }
}

function rangesIntersect(r1, r2) {
    var r1min = r1.n;
    var r1max = r1.n + r1.l;

    var r2min = r2.n-1;
    var r2max = r2.n + r2.l+1;

    return Math.max(r1min, r2min) <= Math.min(r1max, r2max);
}

function combineRanges(r1, r2) {
    var min = Math.min(r1.n, r2.n);
    var max = Math.max(r1.n+r1.l, r2.n+r2.l);
    var l = (max - min);
    return {
        n: min,
        l: l
    };
}

function simplifyRanges(ranges) {
    var output = [];

    var toSimplify = ranges;

    var candidate = toSimplify[0];

    for(var i = 1; i < toSimplify.length; i++) {
        var compare = toSimplify[i];
        if(rangesIntersect(candidate, compare)) {
            candidate = combineRanges(candidate, compare);
        } else {
            output.push(candidate);
            candidate = compare;
        }
    }

    output.push(candidate);

    return output;
}

// console.log(simplifyRanges([
//     { n: 5, l: 5 },
//     { n: 7, l: 0 },
//     { n: 9, l: 0 },
//     { n: 12, l: 3 },
//     { n: 14, l: 5 },
// ]));

function runProc(start) {
    var instrs = input.map((i, ii) => parseInstr(i, ii)).reverse();

    var answers = [{ n: start, l: 0 }];

    instrs.forEach((i, ii) => {
        var newAnswers = [];
        answers.forEach(a => {
            newAnswers.push(...i(a));
        });
        newAnswers.sort((a, b) => a.n - b.n);
        answers = simplifyRanges(newAnswers);
        console.log(answers);
    });

    console.log(answers.reduce((a, c) => {
        return a + (c.l + 1)
    }, 0));
}

runProc(2026);
