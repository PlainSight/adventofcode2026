var fs = require('fs');

var input = fs.readFileSync('./input.txt', 'utf8').split(' ').map(n => n.replaceAll(/[\[\]]/g, ''));

function parseToFunc(comm) {
    if (/^\d+$/.test(comm)) {
        var num = parseInt(comm);
        return (a) => {
            return a*10 + num;
        }
    }
    if (/^\*\d+$/.test(comm)) {
        var num = parseInt(/(\d+)/.exec(comm)[1]);
        return (a) => {
            return a * num;
        }
    }
    if (/^\/\d+$/.test(comm)) {
        var num = parseInt(/(\d+)/.exec(comm)[1]);
        return (a) => {
            return Math.floor(a / num);
        }
    }
    if (/^\d+->\d+$/.test(comm)) {
        var nums = /(\d+)->(\d+)/.exec(comm);
        var n1 = nums[1];
        var n2 = nums[2];
        return (a) => {
            var str = a+'';
            str = str.replaceAll(n1+'', n2+'');
            return parseInt(str);
        }
    }
    if (comm == 'oct') {
        return (a) => {
            var rem = a;
            var parts = [];
            while (rem > 0) {
                parts.unshift(rem % 8);
                rem = Math.floor(rem / 8);
            }
            return parts.length > 0 ? parseInt(parts.join('')) : 0;
        }
        
    }
    if (comm == 'bksp') {
        return (a) => {
            return Math.floor(a / 10);
        }
    }
}

var funcs = input.map(i => parseToFunc(i));

var values = {};

var explore = function(current, depth) {
    if (values[current] != null) {
        return;
    } else {
        values[current] = current;
    }
    for(var i = 0; i < funcs.length; i++) {
        var val = funcs[i](current);
        if (val > 9999) {
            continue;
        }
        explore(val, depth+1);
    }
}

explore(0, 0);

console.log(Object.values(values).reduce((a, c) => { return a + c; }, 0));