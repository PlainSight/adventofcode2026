var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split('\n').map(l => l.split(''));

var count = 0;

function setOrCheck(a1, a2, i) {
    var j = i % a1.length;
    if (a1[j] == null) {
        if (a2[i] != '?') {
            a1[j] = a2[i];
        }
        return true;
    } else {
        return (a1[j] == a2[i] || a2[i] == '?');
    }
}

function solve(arr) {
o:  for(var i = 1; i <= arr.length; i++) {
        var kernel = new Array(i);

        for(var j = 0; j < i; j++) {
            setOrCheck(kernel, arr, j);
        }
        for(var r = kernel.length; r < arr.length; r++) {
            if (!setOrCheck(kernel, arr, r)) {
                continue o;
            }
        }
        return i;
    }
}

input.forEach(i => {
    count += solve(i);
});

console.log(count);