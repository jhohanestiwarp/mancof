import * as fs from 'fs';
import { TypeOrmModule, TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';
import { DataSource, DefaultNamingStrategy } from 'typeorm';
import { config } from 'dotenv';
import { globSync as glob } from 'glob';
import { exit } from 'process';
import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';
import { snakeCase } from 'lodash';
import * as entityTypes from '../domain';

config();

export class CustomNamingStrategy extends DefaultNamingStrategy {
  tableName(className: string, customName: string): string {
    const tableName = super.tableName(className, customName);
    return this.conventioningName(tableName);
  }

  columnName(propertyName: string, customName: string, embeddedPrefixes: string[]): string {
    const propName = super.columnName(propertyName, customName, embeddedPrefixes);
    return this.conventioningName(propName);
  }

  relationName(propertyName: string): string {
    const relName = super.relationName(propertyName);
    return this.conventioningName(relName);
  }

  private conventioningName(objName: string) {
    const name = snakeCase(objName);
    return name;
  }
}

const mdparam = process.argv.find(f => f.startsWith('migrationDir'));
const [, migrationsDir = process.env.MIGRATIONS_DIR] = mdparam?.split('=') ?? [];

const sqlDir = `${migrationsDir}/sql`; // Ruta del archivo donde se guardarán las queries

function generateMigrationFile(method: "up" | "down") {
  const migrationsPath = `${migrationsDir}/*.ts`; // Ruta de la carpeta que contiene las migraciones

  const migrationFiles = glob(migrationsPath);

  // Filtrar los archivos de migración que contienen palabras claves
  const manuallyMigrationFiles = migrationFiles.filter(file => file.includes("manually")).sort();
  const seedMigrationFiles = migrationFiles.filter(file => file.includes("seed")).sort();
  const prepareDbMigrationFiles = migrationFiles.filter(file => file.includes("prepareDb")).sort();
  // Ordenar los archivos de migración excluyendo aquellos que contengan palabras claves
  const sortedMigrationFiles = migrationFiles.filter(file => !file.includes("manually") && !file.includes("seed") && !file.includes("prepareDb")).sort();

  // Combinar los archivos de migración ordenados
  let orderedMigrationFiles = [...sortedMigrationFiles, ...manuallyMigrationFiles, ...seedMigrationFiles];
  if (method == "up") {
    orderedMigrationFiles = [...prepareDbMigrationFiles, ...orderedMigrationFiles]
  }
  if (method == "down") {
    orderedMigrationFiles = [...orderedMigrationFiles, ...prepareDbMigrationFiles]
  }

  if (!fs.existsSync(sqlDir)) {
    fs.mkdirSync(sqlDir, { recursive: true });
  }

  const outputFile = `${sqlDir}/${method}.sql`; // Ruta del archivo donde se guardarán las queries

  fs.writeFileSync(outputFile, '\n\n', 'utf-8'); // Inicia la transacción

  for (const file of orderedMigrationFiles) {
    const content = fs.readFileSync(file, 'utf-8'); // Lee el contenido del archivo

    let methodMatches: RegExpMatchArray;

    if (method == 'up')
      methodMatches = content.match(/public async up\(queryRunner\: QueryRunner\)\: Promise\<void\> \{\s+([\s\S]+?)\s+\}/); // Busca el método y captura su contenido

    if (method == 'down')
      methodMatches = content.match(/public async down\(queryRunner\: QueryRunner\)\: Promise\<void\> \{\s+([\s\S]+?)\s+\}/); // Busca el método y captura su contenido

    if (methodMatches) {
      const methodContent = methodMatches[1];
      const methodQueries = methodContent.match(/queryRunner.query\(`([\s\S]+?)`\);/g); // Busca todas las llamadas al método queryRunner.query dentro del método y captura su contenido
      if (methodQueries) {
        fs.appendFileSync(outputFile, `-- ${file}\n`, 'utf-8'); // Agrega un comentario con el nombre del archivo antes de cada conjunto de queries
        for (const query of methodQueries) {
          const queryContent = query.replace(/queryRunner.query\(`([\s\S]+?)`\);/, '$1').trim(); // Extrae el contenido del query y elimina los espacios en blanco al inicio y al final
          const queryContentWithSemicolon = queryContent.trim().endsWith(';') ? queryContent.trim() : `${queryContent.trim()};`; // Agrega un punto y coma al final del query si no existe
          fs.appendFileSync(outputFile, `${queryContentWithSemicolon}\n\n`, 'utf-8'); // Agrega el contenido del query al archivo y agrega un salto de línea
        }
      }
    }
  }

}

if (process.argv[2] == '-g' && process.argv[3] == 'sql') {

  generateMigrationFile("up");
  generateMigrationFile("down");

  console.log('Sql scripts generados en: ', sqlDir);
  exit();
}

const dataSourceConfig = {
  type: 'postgres' as 'postgres',
  host: process.env.DATABASE_HOST,
  port: +process.env.DATABASE_PORT,
  username: process.env.DATABASE_USERNAME,
  password: `${process.env.DATABASE_PASSWORD}`,
  database: process.env.DATABASE_NAME,
  synchronize: false,
  namingStrategy: new CustomNamingStrategy(),
  entities: entityTypes,
  ssl: process.env.DATABASE_SSL == "false" ? undefined : { rejectUnauthorized: false },
  retryAttempts: 60, // Número de intentos de conexión
  retryDelay: 5000, // Retardo entre intentos en milisegundos
  logging: (process.env.PRODUCTION != "true" && process.env.QUERY_NO_LOG != "true") ? ["error", "query"] : undefined,
  maxQueryExecutionTime: process.env.PRODUCTION != "true" ? 60000 * 3 : undefined,
};

const datasource = new DataSource(dataSourceConfig as any);

export default datasource;

export const TypeOrmConfig = (): { typeOrm: TypeOrmOptionsFactory } => {

  const typeOrm: TypeOrmOptionsFactory = {
    createTypeOrmOptions(): TypeOrmModuleOptions {
      return dataSourceConfig as any;
    }
  };

  return { typeOrm };
}

@Injectable()
export class DatabaseConnectionFactory implements TypeOrmOptionsFactory {
  constructor(
    private readonly cs: ConfigService
  ) { }

  createTypeOrmOptions(): TypeOrmModuleOptions {
    const opts = this.cs.get("typeOrm").createTypeOrmOptions();
    return opts as TypeOrmModuleOptions;
  }
}

export const DataSourceProviders = [
  TypeOrmModule.forRootAsync({
    useClass: DatabaseConnectionFactory,
  })
]
