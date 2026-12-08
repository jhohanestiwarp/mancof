import * as fs from 'fs';
import { DataType, newDb } from 'pg-mem';

import * as entityTypes from "../../libs/business/src/lib/domain/entities/index";
import { CustomNamingStrategy } from '../../libs/business/src/lib/infra';
import { globSync as glob } from 'glob';
import { min, padStart, range, round } from 'lodash';
import { DateTime } from 'luxon';

export async function configDb(params?) {
  const db = newDb({
    noErrorDiagnostic: false,
    noAstCoverageCheck: true
  });

  db.public.registerOperator({
    operator: "-",
    left: DataType.date,
    right: DataType.date,
    implementation: (x, y) => {
      return x-y;
    },
    returns: DataType.integer
  });

  db.public.registerOperator({
    operator: "-",
    left: DataType.date,
    right: DataType.timestamptz,
    implementation: (x, y) => {
      return x-y;
    },
    returns: DataType.integer
  });

  db.public.registerFunction({
    name: 'exists',
    args: [DataType.integer],
    returns: DataType.bool,
    implementation: (x) => {
      return x
    },
    // implementation: (x) => `${x}`,
  });

  db.public.registerFunction({
    name: 'current_database',
    args: [],
    returns: DataType.text,
    implementation: (x) => `current_database ${x}`,
  });

  db.public.registerFunction({
    name: 'version',
    args: [],
    returns: DataType.text,
    implementation: (x) => `version ${x}`,
  });

  db.public.registerFunction({
    name: "to_char",
    args: [DataType.timestamptz, DataType.text],
    returns: DataType.text,
    implementation: (x) => `${x}`,
  });

  db.public.registerFunction({
    name: "date_part",
    args: [DataType.text, DataType.integer],
    returns: DataType.integer,
    implementation: (timestamp) => {
      const dateTime = DateTime.fromMillis(timestamp);
      const currentDate = DateTime.local()
      const result = dateTime.diff(currentDate, 'days').as('days');
      return result;
    },
  });

  db.public.registerFunction({
    name: "round",
    allowNullArguments: true,
    args: [DataType.float],
    returns: DataType.float,
    implementation: (x) => round(x, 0),
  });

  db.public.registerFunction({
    name: "round",
    allowNullArguments: true,
    args: [DataType.float, DataType.integer],
    returns: DataType.float,
    implementation: (x, precision) => round(x, precision),
  });

  db.public.registerFunction({
    name: "trunc",
    allowNullArguments: true,
    args: [DataType.bigint, DataType.integer],
    returns: DataType.float,
    implementation: (x: number, precision) => +x.toFixed(precision),
  });

  db.public.registerFunction({
    name: "least",
    args: [DataType.integer, DataType.integer],
    returns: DataType.integer,
    implementation: (init, end) => min(range(init, end)),
  });

  db.public.registerFunction({
    name: "lpad",
    allowNullArguments: true,
    args: [DataType.text, DataType.integer, DataType.text],
    returns: DataType.text,
    implementation: (x, length, chars) => padStart(x, length, chars),
  });

  // db.getSchema().registerFunction({
  //   name: 'now',
  //   returns: DataType.timestamp,
  //   implementation: () => DateTime.now().toISO()
  // });

  let curr = 0;
  db.public.interceptQueries(sql => {
    if (sql.includes(`ON  (param.name::text = 'SEQUENTIAL_THRESHOLD'::text) AND`)) {
       const data = [{
        id: 1,
        notice: null,
        typeTaxReceiptId: 1,
        type: 31,
        name: 'Factura de Crédito Fiscal Electrónica',
        threshold: 70,
        min: 1,
        max: 100000,
        range: 17,
        curr: 2 + curr,
        remaining: 17,
        remainingPercent: '40.00',
        consumedPercent: '60.00',
        auth: '2023-09-27',
        exp: '2050-12-31',
        rangeDays: 96,
        remainingDays: 92,
        notifiedDate: '2023-09-28T23:32:19.074Z',
        assgmntDate: '2023-09-28T23:31:04.943Z',
        processedBy: 'system',
        exists: true,
        status: 'currentAndNormal'
      }]
      curr++;

      return data;
    }
  });

  // Get PG in memory DB connection
  const connection = await db.adapters.createTypeormDataSource({
    type: 'postgres',
    entities: entityTypes,
    // logging: ["query"],
    namingStrategy: new CustomNamingStrategy(),
  });

  await connection.initialize();
  await connection.synchronize();

  const sqlFilesPath = glob("./**/mock/scripts/*.sql");
  sqlFilesPath.sort(); // Order by ASC
  for (let index = 0; index < sqlFilesPath.length; index++) {
    const sqlfilePath = sqlFilesPath[index];
    db.public.none(fs.readFileSync(sqlfilePath, { encoding: 'utf-8' }));
  }

  // create a restore point & mess with data
  const backup = db.backup();

  return {
    db,
    connection,
    backup,
  };
}
