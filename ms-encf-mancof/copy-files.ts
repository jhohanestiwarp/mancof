import path from 'path';
import { globSync as glob } from 'glob';
import fs from 'fs';

// Array de extensiones de archivo a buscar y copiar
const searchExpression = ['*.json', '*.txt', '*.csv', '*.p12', "*.xml", "*.xsd", "*.hbs"];

// Función para copiar un archivo a la carpeta de destino
function copyFile(file, destination) {
  const destinationFolder = path.dirname(destination);
  if (!fs.existsSync(destinationFolder)) {
    fs.mkdirSync(destinationFolder, { recursive: true });
  }
  fs.copyFileSync(file, destination);
}

function copyFilesRecursively(directory, destination) {
  searchExpression.forEach(expression => {
    const files = glob(`${directory}/**/${expression}`);

    files.forEach(fl => {
      const src = path.resolve(__dirname, fl);
      const dest = path.resolve(__dirname, src.replace(`${directory}`, `${destination}/${directory}`));
      copyFile(src, dest);
    });
  });
}

// Copiar archivos en la estructura de carpetas de las aplicaciones
// Directorio de origen y destino
const rootDestinationDir = 'dist';

// proceso para la carpeta "libs"
//copyFilesRecursively('libs', rootDestinationDir);

// Repetir el proceso para la carpeta "shared"
copyFilesRecursively('shared', rootDestinationDir);

console.log("Los archivos han sido copiados en la carpeta destino:", rootDestinationDir);
