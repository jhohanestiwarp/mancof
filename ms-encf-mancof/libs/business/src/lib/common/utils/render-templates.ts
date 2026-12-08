import { DirUtils } from "./dir-utils";
import fs from "fs";
import handlebars from "handlebars";

// Función genérica para renderizar una plantilla con Handlebars
export function renderTemplate(folder: DirUtils, templateName, data) {
  data ?? (data = {})
  try {
    // Cargar el contenido de la plantilla desde el archivo
    const source = fs.readFileSync(folder.getShared(`template_email/${templateName}.hbs`), { encoding: "utf8" });

    // Compilar la plantilla de Handlebars
    const template = handlebars.compile(source);

    // Renderizar la plantilla con los datos
    const emailBody = template(data);

    return emailBody;
  } catch (error) {
    throw new Error('Error al renderizar la plantilla: ' + error.message);
  }
}
