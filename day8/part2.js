var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\r\n');

var seed = /^Seed: (.+)$/.exec(input[0])[1];
var start = parseInt(/^Password start: (.+)$/.exec(input[1])[1]);
var length = parseInt(/^Password length: (.+)$/.exec(input[2])[1]);
var seedLength = seed.length;

// bascailly we want to see how the large numbers map back into the seed.
// we can figure this out by determining the number of times the map operation occurs.

// 100000000000000+PasswordStart
// We iterate M times, from 1 to M rows added each time.
// So the rows added by M iterations = ((1 + M) * M) / 2;
// lets set this to our big number to determine M.

var passStartIndex = 100000000000000+start;
//var passStartIndex = start;

// for each index of the array
// we figure out where in the prior iterators it originated.
// we may only have to do this iters times LOL

//abc
//start 6
// len 4

//0 abc
//1 abca
//2 abcacb
//3 abcacbcac
//  012345678    
//       ^

//bcac

function findIterForIndex(index) {
    var pastStartIndex = index - seedLength; // 0 is first element past the start index

    var iters = Math.floor(Math.sqrt(pastStartIndex*2));
    iters--;
    iters--;

    var lower = 0;
    var upper = 0;

    do {
        iters++;
        lower = (iters*(iters+1)/2);
        upper = lower + iters;
    } while(upper < pastStartIndex)

    //console.log(index, pastStartIndex, 'its', lower, iters, upper, 'res', iters, index - (lower+1));
    
    return [iters+1, upper - pastStartIndex];
}

// for(var i = 0; i < 25; i++) {
//     var [iters, fromTop] = findIterForIndex(i);

//     var dtop = seedLength + (iters*(iters+1)/2) - 1;
//     var dbottom = seedLength + (iters*(iters-1)/2);

//     var stop = ((iters-1)*2);
//     var sbottom = (iters-1);

//     console.log(i, iters, fromTop, 'source', sbottom, stop, 'dest', [dbottom, dtop]);
// }

// source = N
// dest = seedlen + N
// source = N * (N + 1) / 2
// dest = seedlen + N * (N + 1) / 2 FOR TOP OF RANGE

function findPreviousPosition(index) {
    var [iters, fromTop] = findIterForIndex(index);

    fromTop = (iters-1) - fromTop;

    var sourceTop = (iters-1)*2;

    var lastPos = sourceTop - fromTop;

    return lastPos;
}

var password = '';

for(var i = passStartIndex-1; i < passStartIndex+length-1; i++) {
    var currIndex = i;
    while(currIndex >= seed.length) {
        currIndex = findPreviousPosition(currIndex);
    }

    password += seed[currIndex];
}

console.log(password);
