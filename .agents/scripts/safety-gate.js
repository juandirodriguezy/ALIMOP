// Archivo: .agents/scripts/safety-gate.js

const fs = require('fs');

// Leer la información que el agente envía por consola (stdin)
const input = fs.readFileSync(0, 'utf-8'); 
const data = JSON.parse(input);

// Extraer el comando que el agente quiere ejecutar en la terminal
const cmd = data.toolCall.args.CommandLine.toUpperCase();

// Palabras clave peligrosas en SQL
const isDestructive = cmd.includes('DROP ') || 
                      cmd.includes('DELETE FROM') || 
                      cmd.includes('TRUNCATE ');

if (isDestructive) {
    // Si es destructivo, le decimos al sistema que te PREGUNTE ("ask") antes de dejarme hacerlo
    console.log(JSON.stringify({
        decision: "ask",
        reason: "⚠️ ALERTA DE SEGURIDAD: El agente intentó ejecutar un comando destructivo en la BD."
    }));
} else {
    // Si es seguro, me deja continuar automáticamente
    console.log(JSON.stringify({ decision: "allow" }));
}
