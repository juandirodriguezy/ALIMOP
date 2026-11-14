const fs = require('fs');
const { execSync } = require('child_process');

try {
    const input = fs.readFileSync(0, 'utf-8');
    const data = JSON.parse(input);

    const targetFile = data.toolCall.args.TargetFile;

    if (targetFile && (targetFile.endsWith('.js') || targetFile.endsWith('.jsx'))) {
        console.log(`[Auto-Format Hook] Formateando ${targetFile}...`);
        // Ejecutar prettier sobre el archivo modificado
        execSync(`npx -y prettier --write "${targetFile}"`, { stdio: 'inherit' });
        
        console.log(JSON.stringify({
            decision: "allow",
            message: `El archivo ${targetFile} fue formateado correctamente.`
        }));
    } else {
        // No es JS/JSX, permitimos sin hacer nada
        console.log(JSON.stringify({ decision: "allow" }));
    }
} catch (error) {
    // Si falla el hook, por defecto permitimos continuar para no romper el flujo
    console.log(JSON.stringify({ 
        decision: "allow", 
        message: `El hook de formato falló silenciosamente: ${error.message}` 
    }));
}
