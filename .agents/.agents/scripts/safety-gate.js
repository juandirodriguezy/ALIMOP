const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8'); 
const data = JSON.parse(input);
const cmd = data.toolCall.args.CommandLine.toUpperCase();
const isDestructive = cmd.includes('DROP ') || cmd.includes('DELETE FROM') || cmd.includes('TRUNCATE ');
if (isDestructive) {
    console.log(JSON.stringify({ decision: "ask", reason: "ALERTA" }));
} else {
    console.log(JSON.stringify({ decision: "allow" }));
}
